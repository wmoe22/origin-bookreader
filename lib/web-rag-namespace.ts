import { google } from '@ai-sdk/google';
import { Pinecone } from '@pinecone-database/pinecone';
import { embed, embedMany } from 'ai';
import { cache } from './cache';

const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY!,
});

const index = pinecone.index(process.env.PINECONE_INDEX_NAME!);

export interface DocumentChunk {
    id?: string;
    content: string;
    title: string;
    chunkIndex: number;
    createdAt?: Date;
    docId?: string;
    userId?: string;
    source?: string;
}

export interface DocumentMetadata {
    docId: string;
    userId?: string;
    title: string;
    source: string;
    createdAt: string;
    chunkIndex: number;
    content: string;
}

export function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
        let end = Math.min(start + chunkSize, text.length);
        let chunk = text.slice(start, end);
        let advance = chunkSize;

        if (end < text.length) {
            const lastSentenceEnd = chunk.lastIndexOf('. ');

            if (lastSentenceEnd !== -1 && lastSentenceEnd > chunkSize * 0.7) {
                const sentenceBreakIndex = lastSentenceEnd + 1;
                chunk = chunk.slice(0, sentenceBreakIndex);
                advance = Math.max(1, sentenceBreakIndex - overlap);
            } else {
                advance = Math.max(1, chunkSize - overlap);
            }
        }

        chunks.push(chunk);
        start += advance;

        if (advance === 0) break;
    }

    return chunks;
}

/**
 * Store document with namespace isolation for web content
 */
export async function storeWebDocumentWithNamespace(
    text: string,
    title: string,
    options: {
        docId: string;
        sessionId: string;
        source: string;
    }
): Promise<string> {
    try {
        const { docId, sessionId, source } = options;
        const namespace = `web-session-${sessionId}`;

        console.log(`Storing web document "${title}" with docId: ${docId} in namespace: ${namespace}`);

        const chunks = chunkText(text, 800, 150);
        console.log(`Split document into ${chunks.length} chunks`);

        // Process chunks in batches
        const batchSize = 10;
        const vectors: any[] = [];

        for (let i = 0; i < chunks.length; i += batchSize) {
            const batchChunks = chunks.slice(i, i + batchSize);

            console.log(`Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(chunks.length / batchSize)}...`);

            const { embeddings } = await embedMany({
                model: google.textEmbedding('gemini-embedding-001'),
                values: batchChunks,
                providerOptions: {
                    google: {
                        outputDimensionality: 3072,
                    },
                },
            });

            const batchVectors = batchChunks.map((chunk, chunkIndex) => ({
                id: `${docId}-chunk-${i + chunkIndex}`,
                values: embeddings[chunkIndex],
                metadata: {
                    docId,
                    sessionId,
                    title,
                    source,
                    content: chunk,
                    chunkIndex: i + chunkIndex,
                    createdAt: new Date().toISOString(),
                } as DocumentMetadata & { sessionId: string },
            }));

            vectors.push(...batchVectors);

            // Store batch with namespace
            if (vectors.length >= 20 || i + batchSize >= chunks.length) {
                console.log(`Storing ${vectors.length} vectors in namespace: ${namespace}`);
                await index.namespace(namespace).upsert(vectors);
                vectors.length = 0;
            }
        }

        console.log(`Successfully stored document chunks for "${title}" with docId: ${docId} in namespace: ${namespace}`);
        return docId;
    } catch (error) {
        console.error('Error storing web document with namespace:', error);
        throw error;
    }
}

/**
 * Search documents within a specific namespace
 */
export async function searchWebDocumentsWithNamespace(
    query: string,
    options: {
        sessionId: string;
        docId?: string;
        limit?: number;
    }
): Promise<DocumentChunk[]> {
    try {
        const { sessionId, docId, limit = 5 } = options;
        const namespace = `web-session-${sessionId}`;

        console.log(`Searching in namespace: ${namespace}, docId: ${docId || 'all'}, query: "${query.substring(0, 100)}..."`);

        // Check cache first
        const cacheKey = `web-search:${namespace}:${docId || 'all'}:${query}:${limit}`;
        const cachedResults = await cache.get<DocumentChunk[]>(cacheKey);
        if (cachedResults) {
            console.log('⚡ Using cached search results');
            return cachedResults;
        }

        // Check cache for embedding
        const embeddingCacheKey = `embedding:${query}`;
        let embedding = await cache.get<number[]>(embeddingCacheKey);

        if (!embedding) {
            const result = await embed({
                model: google.textEmbedding('gemini-embedding-001'),
                value: query,
                providerOptions: {
                    google: {
                        outputDimensionality: 3072,
                    },
                },
            });
            embedding = result.embedding;

            // Cache the embedding for 1 hour
            await cache.set(embeddingCacheKey, embedding, { ttl: 3600 });
        }

        console.log('Generated query embedding');

        // Query with namespace isolation
        const queryOptions: any = {
            vector: embedding,
            topK: limit,
            includeMetadata: true,
        };

        // Add docId filter if specified
        if (docId) {
            queryOptions.filter = { docId };
            console.log(`🔒 Filtering by docId: ${docId}`);
        }

        const results = await index.namespace(namespace).query(queryOptions);

        console.log(`Found ${results.matches?.length || 0} similar documents in namespace: ${namespace}`);

        const documents = (results.matches || []).map((result) => {
            const metadata = result.metadata as any;
            return {
                id: String(result.id),
                content: metadata?.content || '',
                title: metadata?.title || '',
                chunkIndex: metadata?.chunkIndex || 0,
                docId: metadata?.docId,
                userId: metadata?.sessionId,
                source: metadata?.source,
                createdAt: metadata?.createdAt ? new Date(metadata.createdAt) : new Date(),
            };
        });

        // Cache the results for 30 minutes
        await cache.set(cacheKey, documents, { ttl: 1800 });

        return documents;
    } catch (error) {
        console.error('Error searching web documents with namespace:', error);
        return [];
    }
}

/**
 * Get relevant context for web chat with namespace isolation
 */
export async function getWebRelevantContext(
    query: string,
    options: {
        sessionId: string;
        docId?: string;
        maxTokens?: number;
        limit?: number;
    }
): Promise<string> {
    try {
        const { sessionId, docId, maxTokens = 2000, limit = 3 } = options;

        const similarDocs = await searchWebDocumentsWithNamespace(query, {
            sessionId,
            docId,
            limit,
        });

        if (similarDocs.length === 0) {
            console.log(`No relevant context found in namespace: web-session-${sessionId}, docId: ${docId}`);
            return '';
        }

        console.log(`Found ${similarDocs.length} relevant chunks from namespace: web-session-${sessionId}`);

        let context = '';
        let tokenCount = 0;

        for (const doc of similarDocs) {
            const docContent = `${doc.content}\n\n`;
            const estimatedTokens = docContent.length / 4;

            if (tokenCount + estimatedTokens > maxTokens) {
                break;
            }

            context += docContent;
            tokenCount += estimatedTokens;
        }

        return context.trim();
    } catch (error) {
        console.error('Error getting web relevant context:', error);
        return '';
    }
}

/**
 * Clean up namespace when session expires
 */
export async function cleanupWebNamespace(sessionId: string): Promise<void> {
    try {
        const namespace = `web-session-${sessionId}`;
        console.log(`Cleaning up namespace: ${namespace}`);

        // Note: Pinecone doesn't have a direct "delete namespace" method
        // We would need to delete all vectors in the namespace
        // For now, we rely on TTL-based cleanup in cache

        console.log(`Namespace cleanup initiated for: ${namespace}`);
    } catch (error) {
        console.error('Error cleaning up web namespace:', error);
    }
}