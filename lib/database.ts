import { PrismaClient } from '@prisma/client'

// Ensure this only runs on server-side
if (typeof window !== 'undefined') {
    throw new Error('database.ts should only be imported on server-side!')
}

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export interface DocumentData {
    docId: string
    userId: string
    title: string
    filename: string
    fileSize: number
    mimeType: string
    content?: string
    status: 'PROCESSING' | 'READY' | 'FAILED'
    chunkCount?: number
    creditsUsed?: number
    metadata?: any
}

export class DocumentService {
    static async createDocument(data: DocumentData) {
        return await prisma.document.create({
            data: {
                docId: data.docId,
                userId: data.userId,
                title: data.title,
                filename: data.filename,
                fileSize: data.fileSize,
                mimeType: data.mimeType,
                content: data.content,
                status: data.status,
                chunkCount: data.chunkCount,
                creditsUsed: data.creditsUsed || 1,
                metadata: data.metadata
            }
        })
    }

    static async updateDocument(docId: string, updates: Partial<DocumentData>) {
        return await prisma.document.update({
            where: { docId },
            data: updates
        })
    }

    static async getDocument(docId: string) {
        return await prisma.document.findUnique({
            where: { docId }
        })
    }

    static async getUserDocuments(userId: string) {
        return await prisma.document.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        })
    }

    static async deleteDocument(docId: string, userId: string) {
        return await prisma.document.delete({
            where: {
                docId,
                userId // Ensure user can only delete their own documents
            }
        })
    }

    static async hasAccess(docId: string, userId: string): Promise<boolean> {
        const doc = await prisma.document.findFirst({
            where: { docId, userId }
        })
        return !!doc
    }

    // Credit management
    static async deductCredits(userId: string, amount: number, description: string, metadata?: any) {
        return await prisma.$transaction(async (tx) => {
            // Update user credits
            await tx.user.update({
                where: { id: userId },
                data: { credits: { decrement: amount } }
            })

            // Record transaction
            await tx.creditTransaction.create({
                data: {
                    userId,
                    type: 'BOOK_UPLOAD',
                    amount: -amount,
                    description,
                    metadata
                }
            })
        })
    }

    static async getUserCredits(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { credits: true }
        })
        return user?.credits || 0
    }
}

export default DocumentService