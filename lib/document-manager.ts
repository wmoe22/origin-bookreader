import { cache } from './cache'

export interface DocumentInfo {
    docId: string
    title: string
    userId: string
    source: string
    createdAt: Date
    chunkCount?: number
    status: 'processing' | 'ready' | 'failed'
    fileSize?: number
    mimeType?: string
}

export class DocumentManager {
    private static instance: DocumentManager

    static getInstance(): DocumentManager {
        if (!DocumentManager.instance) {
            DocumentManager.instance = new DocumentManager()
        }
        return DocumentManager.instance
    }

    async saveDocumentInfo(info: DocumentInfo): Promise<void> {
        try {
            // Save to database (server-side only)
            if (typeof window === 'undefined') {
                const { DocumentService } = await import('./database')
                await DocumentService.createDocument({
                    docId: info.docId,
                    userId: info.userId,
                    title: info.title,
                    filename: info.source,
                    fileSize: info.fileSize || 0,
                    mimeType: info.mimeType || 'application/octet-stream',
                    status: info.status.toUpperCase() as 'PROCESSING' | 'READY' | 'FAILED',
                    chunkCount: info.chunkCount
                })
            }
        } catch (error) {
            console.error('Error saving to database:', error)
        }

        // Also cache for fast access
        const key = `doc:${info.docId}`
        await cache.set(key, info, { ttl: 86400 }) // 24 hours

        // Also maintain a user index in cache
        const userDocsKey = `user:${info.userId}:docs`
        const userDocs = await cache.get<string[]>(userDocsKey) || []

        if (!userDocs.includes(info.docId)) {
            userDocs.push(info.docId)
            await cache.set(userDocsKey, userDocs, { ttl: 86400 })
        }
    }

    async getDocumentInfo(docId: string): Promise<DocumentInfo | null> {
        // Try cache first
        const key = `doc:${docId}`
        let doc = await cache.get<DocumentInfo>(key)

        if (!doc && typeof window === 'undefined') {
            // Fallback to database
            try {
                const { DocumentService } = await import('./database')
                const dbDoc = await DocumentService.getDocument(docId)

                if (dbDoc) {
                    doc = {
                        docId: dbDoc.docId,
                        title: dbDoc.title,
                        userId: dbDoc.userId,
                        source: dbDoc.filename,
                        createdAt: dbDoc.createdAt,
                        chunkCount: dbDoc.chunkCount || undefined,
                        status: dbDoc.status.toLowerCase() as 'processing' | 'ready' | 'failed',
                        fileSize: dbDoc.fileSize,
                        mimeType: dbDoc.mimeType
                    }

                    // Cache it for next time
                    await cache.set(key, doc, { ttl: 86400 })
                }
            } catch (error) {
                console.error('Error fetching from database:', error)
            }
        }

        return doc
    }

    async getUserDocuments(userId: string): Promise<DocumentInfo[]> {
        // Try database first (server-side)
        if (typeof window === 'undefined') {
            try {
                const { DocumentService } = await import('./database')
                const dbDocs = await DocumentService.getUserDocuments(userId)

                const documents: DocumentInfo[] = dbDocs.map(doc => ({
                    docId: doc.docId,
                    title: doc.title,
                    userId: doc.userId,
                    source: doc.filename,
                    createdAt: doc.createdAt,
                    chunkCount: doc.chunkCount || undefined,
                    status: doc.status.toLowerCase() as 'processing' | 'ready' | 'failed',
                    fileSize: doc.fileSize,
                    mimeType: doc.mimeType
                }))

                return documents
            } catch (error) {
                console.error('Error fetching user documents from database:', error)
            }
        }

        // Fallback to cache
        const userDocsKey = `user:${userId}:docs`
        const docIds = await cache.get<string[]>(userDocsKey) || []

        const documents: DocumentInfo[] = []
        for (const docId of docIds) {
            const doc = await this.getDocumentInfo(docId)
            if (doc) {
                documents.push(doc)
            }
        }

        return documents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    }

    async deleteDocument(docId: string, userId: string): Promise<void> {
        // Delete from database (server-side)
        if (typeof window === 'undefined') {
            try {
                const { DocumentService } = await import('./database')
                await DocumentService.deleteDocument(docId, userId)
            } catch (error) {
                console.error('Error deleting from database:', error)
            }
        }

        // Remove from cache
        const docKey = `doc:${docId}`
        await cache.delete(docKey)

        // Remove from user index
        const userDocsKey = `user:${userId}:docs`
        const userDocs = await cache.get<string[]>(userDocsKey) || []
        const filteredDocs = userDocs.filter(id => id !== docId)
        await cache.set(userDocsKey, filteredDocs, { ttl: 86400 })

        // TODO: Also delete from vector database
        console.log(`Document ${docId} deleted from database and cache`)
    }

    async updateDocumentStatus(docId: string, status: DocumentInfo['status'], chunkCount?: number): Promise<void> {
        // Update in database (server-side)
        if (typeof window === 'undefined') {
            try {
                const { DocumentService } = await import('./database')
                await DocumentService.updateDocument(docId, {
                    status: status.toUpperCase() as 'PROCESSING' | 'READY' | 'FAILED',
                    chunkCount
                })
            } catch (error) {
                console.error('Error updating document in database:', error)
            }
        }

        // Update in cache
        const doc = await this.getDocumentInfo(docId)
        if (doc) {
            doc.status = status
            if (chunkCount !== undefined) {
                doc.chunkCount = chunkCount
            }

            const key = `doc:${docId}`
            await cache.set(key, doc, { ttl: 86400 })
        }
    }

    // Helper to check if user has access to document
    async hasAccess(docId: string, userId: string): Promise<boolean> {
        // Check database first (server-side)
        if (typeof window === 'undefined') {
            try {
                const { DocumentService } = await import('./database')
                return await DocumentService.hasAccess(docId, userId)
            } catch (error) {
                console.error('Error checking access in database:', error)
            }
        }

        // Fallback to cache
        const doc = await this.getDocumentInfo(docId)
        return doc?.userId === userId
    }
}

export const documentManager = DocumentManager.getInstance()