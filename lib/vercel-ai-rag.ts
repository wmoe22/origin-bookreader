import { google } from '@ai-sdk/google'
import { Pinecone } from '@pinecone-database/pinecone'
import { embed, embedMany } from 'ai'
import { cache } from './cache'

const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY!,
})

const index = pinecone.index(process.env.PINECONE_INDEX_NAME!)

// Queue for batch processing
const processingQueue: Array<{
    text: string
    title: string
    resolve: () => void
    reject: (error: any) => void
}> = []

let isProcessing = false

export interface DocumentChunk {
    id?: string
    content: string
    title: string
    chunkIndex: number
    createdAt?: Date
    docId?: string
    userId?: string
    source?: string
}

export interface DocumentMetadata {
    docId: string
    userId?: string
    title: string
    source: string
    createdAt: string
    chunkIndex: number
    content: string
}

export function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
    const chunks: string[] = []
    let start = 0

    while (start < text.length) {
        let end = Math.min(start + chunkSize, text.length)
        let chunk = text.slice(start, end)
        let advance = chunkSize

        if (end < text.length) {
            const lastSentenceEnd = chunk.lastIndexOf(". ")

            if (lastSentenceEnd !== -1 && lastSentenceEnd > chunkSize * 0.7) {
                const sentenceBreakIndex = lastSentenceEnd + 1

                chunk = chunk.slice(0, sentenceBreakIndex)

                advance = Math.max(1, sentenceBreakIndex - overlap)
            } else {
                advance = Math.max(1, chunkSize - overlap)
            }
        }

        chunks.push(chunk)
        start += advance

        if (advance === 0) break;
    }

    return chunks
}

// Fast async storage - returns immediately, processes in background
export async function storeDocumentAsync(
    text: string,
    title: string
): Promise<void> {
    return new Promise((resolve, reject) => {
        processingQueue.push({ text, title, resolve, reject })
        processQueue()
        resolve() // Return immediately
    })
}

// Batch processor for better performance
async function processQueue() {
    if (isProcessing || processingQueue.length === 0) return

    isProcessing = true

    try {
        // Process in batches of 3 for optimal performance
        while (processingQueue.length > 0) {
            const batch = processingQueue.splice(0, 3)
            await Promise.all(batch.map(item =>
                storeDocumentWithVercelAI(item.text, item.title)
                    .then(item.resolve)
                    .catch(item.reject)
            ))
        }
    } finally {
        isProcessing = false
    }
}

export async function storeDocumentWithVercelAI(
    text: string,
    title: string,
    options: {
        docId?: string
        userId?: string
        source?: string
    } = {}
): Promise<string> {
    try {
        // Generate unique document ID if not provided
        const docId = options.docId || `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const userId = options.userId || 'anonymous'
        const source = options.source || title

        console.log(`Storing document "${title}" with docId: ${docId}, userId: ${userId}`)

        const chunks = chunkText(text, 800, 150) // Smaller chunks for faster processing
        console.log(`Split document into ${chunks.length} chunks`)

        // Process chunks in batches for better performance
        const batchSize = 10
        const vectors: any[] = []

        for (let i = 0; i < chunks.length; i += batchSize) {
            const batchChunks = chunks.slice(i, i + batchSize)

            console.log(`Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(chunks.length / batchSize)}...`)

            const { embeddings } = await embedMany({
                model: google.textEmbedding('gemini-embedding-001'),
                values: batchChunks,
                providerOptions: {
                    google: {
                        outputDimensionality: 3072,
                    }
                },
            })

            const batchVectors = batchChunks.map((chunk, chunkIndex) => ({
                id: `${docId}-chunk-${i + chunkIndex}`,
                values: embeddings[chunkIndex],
                metadata: {
                    docId,
                    userId,
                    title,
                    source,
                    content: chunk,
                    chunkIndex: i + chunkIndex,
                    createdAt: new Date().toISOString(),
                } as DocumentMetadata
            }))

            vectors.push(...batchVectors)

            // Store batch immediately for faster feedback
            if (vectors.length >= 20 || i + batchSize >= chunks.length) {
                console.log(`Storing ${vectors.length} vectors in Pinecone...`)
                await index.upsert(vectors)
                vectors.length = 0 // Clear array
            }
        }

        console.log(`Successfully stored document chunks for "${title}" with docId: ${docId}`)
        return docId
    } catch (error) {
        console.error("Error storing document with Vercel AI:", error)
        throw error
    }
}

export async function searchSimilarDocuments(
    query: string,
    options: {
        limit?: number
        docId?: string
        userId?: string
        filter?: Record<string, any>
    } = {}
): Promise<DocumentChunk[]> {
    try {
        const { limit = 5, docId, userId, filter } = options

        // Build filter for document isolation
        const searchFilter: Record<string, any> = { ...filter }
        if (docId) searchFilter.docId = docId
        if (userId) searchFilter.userId = userId

        const filterKey = JSON.stringify(searchFilter)
        console.log(`Searching with filter: ${filterKey}, query: "${query.substring(0, 100)}..."`)

        // Check cache for complete results first (include filter in cache key)
        const resultsCacheKey = `search:${query}:${limit}:${filterKey}`
        const cachedResults = await cache.get<DocumentChunk[]>(resultsCacheKey)
        if (cachedResults) {
            console.log("⚡ Using cached search results")
            return cachedResults
        }

        // Check cache for embedding
        const embeddingCacheKey = `embedding:${query}`
        let embedding = await cache.get<number[]>(embeddingCacheKey)

        if (!embedding) {
            const result = await embed({
                model: google.textEmbedding('gemini-embedding-001'),
                value: query,
                providerOptions: {
                    google: {
                        outputDimensionality: 3072,
                    }
                },
            })
            embedding = result.embedding

            // Cache the embedding for 1 hour
            await cache.set(embeddingCacheKey, embedding, { ttl: 3600 })
        }

        console.log("Generated query embedding")

        // Query with metadata filter for document isolation
        const queryOptions: any = {
            vector: embedding,
            topK: limit,
            includeMetadata: true
        }

        // Add filter if we have isolation criteria
        if (Object.keys(searchFilter).length > 0) {
            queryOptions.filter = searchFilter
            console.log(`🔒 Filtering by: ${JSON.stringify(searchFilter)}`)
        }

        const results = await index.query(queryOptions)

        console.log(`Found ${results.matches?.length || 0} similar documents`)

        const documents = (results.matches || []).map(result => {
            const metadata = result.metadata as any // Pinecone metadata type
            return {
                id: String(result.id),
                content: metadata?.content || "",
                title: metadata?.title || "",
                chunkIndex: metadata?.chunkIndex || 0,
                docId: metadata?.docId,
                userId: metadata?.userId,
                source: metadata?.source,
                createdAt: metadata?.createdAt ? new Date(metadata.createdAt) : new Date()
            }
        })

        // Cache the complete results for 30 minutes
        await cache.set(resultsCacheKey, documents, { ttl: 1800 })

        return documents
    } catch (error) {
        console.error("Error searching similar documents:", error)
        return []
    }
}

export async function searchSimilarDocumentsWithScore(
    query: string,
    limit: number = 5,
    scoreThreshold: number = 0.7
): Promise<Array<{ chunk: DocumentChunk; score: number }>> {
    try {
        console.log(`Searching with score threshold ${scoreThreshold}...`)

        const { embedding } = await embed({
            model: google.textEmbedding('gemini-embedding-001'),
            value: query,
        })

        const results = await index.query({
            vector: embedding,
            topK: limit,
            includeMetadata: true
        })

        const filteredResults = (results.matches || [])
            .filter(result => (result.score || 0) >= scoreThreshold)
            .map(result => ({
                chunk: {
                    id: String(result.id),
                    content: result.metadata?.content as string || "",
                    title: result.metadata?.title as string || "",
                    chunkIndex: result.metadata?.chunkIndex as number || 0,
                    createdAt: result.metadata?.createdAt ? new Date(result.metadata.createdAt as string) : new Date()
                },
                score: result.score || 0
            }))

        console.log(`Found ${filteredResults.length} documents above score threshold`)
        return filteredResults
    } catch (error) {
        console.error("Error searching with scores:", error)
        return []
    }
}

export async function getRelevantContext(
    query: string,
    options: {
        maxTokens?: number
        docId?: string
        userId?: string
        limit?: number
    } = {}
): Promise<string> {
    try {
        const { maxTokens = 2000, docId, userId, limit = 3 } = options

        // Use cached search for faster results with document isolation
        const similarDocs = await searchSimilarDocuments(query, {
            limit,
            docId,
            userId
        })

        if (similarDocs.length === 0) {
            console.log(`No relevant context found for docId: ${docId}, userId: ${userId}`)
            return ""
        }

        console.log(`Found ${similarDocs.length} relevant chunks from document: ${docId}`)

        let context = ""
        let tokenCount = 0

        for (const doc of similarDocs) {
            // Simplified format for faster processing
            const docContent = `${doc.content}\n\n`
            const estimatedTokens = docContent.length / 4

            if (tokenCount + estimatedTokens > maxTokens) {
                break
            }

            context += docContent
            tokenCount += estimatedTokens
        }

        return context.trim()
    } catch (error) {
        console.error("Error getting relevant context:", error)
        return ""
    }
}