import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextRequest } from "next/server"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!)

export async function POST(request: NextRequest) {
    try {
        const { message, bookContent, chatHistory, docId, userId } = await request.json()

        if (!message || !bookContent) {
            return new Response(
                JSON.stringify({ error: "Message and book content are required" }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            )
        }

        let actualDocId = docId

        // If no docId provided, try to find the most recent document for this user
        if (!actualDocId) {
            console.warn("No docId provided - attempting to find most recent document")
            try {
                const { documentManager } = await import("@/lib/document-manager")
                const userDocs = await documentManager.getUserDocuments(userId || 'anonymous')

                if (userDocs.length > 0) {
                    actualDocId = userDocs[0].docId // Most recent document
                    console.log(`🔍 Auto-selected most recent document: ${actualDocId}`)
                } else {
                    console.warn("No documents found for user - will use fallback search only")
                }
            } catch (error) {
                console.error("Error finding user documents:", error)
            }
        }

        // Get relevant context using optimized RAG with parallel fallback
        let relevantContext = ""
        let contextSource = "none"

        try {
            const { getRelevantContext } = await import("@/lib/vercel-ai-rag")

            // Run both RAG and fallback search in parallel for speed
            const [ragContext, fallbackContext] = await Promise.allSettled([
                getRelevantContext(message, {
                    maxTokens: 1200,
                    docId: actualDocId,
                    userId: userId || 'anonymous'
                }), // Document-isolated RAG search
                Promise.resolve(findRelevantContext(message, bookContent, 1200))
            ])

            if (ragContext.status === 'fulfilled' && ragContext.value.trim()) {
                relevantContext = ragContext.value
                contextSource = "vector"
                console.log(`🔒 Using isolated RAG context for docId: ${actualDocId}`)
            } else if (fallbackContext.status === 'fulfilled') {
                relevantContext = fallbackContext.value
                contextSource = "fallback"
                console.log("Using fallback text search")
            }
        } catch (error) {
            console.error("Error with context search:", error)
            relevantContext = findRelevantContext(message, bookContent, 1200)
            contextSource = "fallback"
        }

        // Prepare the conversation context (keep it minimal for speed)
        const conversationHistory = chatHistory
            .slice(-3) // Only last 3 messages for speed
            .map((msg: any) => `${msg.role}: ${msg.content}`)
            .join("\n")

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

        const prompt = `You are a helpful AI assistant for book discussions. 

Context: ${relevantContext}

Recent chat: ${conversationHistory}

User: ${message}

Provide a helpful, concise response based on the book content.`

        // Create streaming response
        const stream = new ReadableStream({
            async start(controller) {
                try {
                    const result = await model.generateContentStream(prompt)

                    for await (const chunk of result.stream) {
                        const text = chunk.text()
                        if (text) {
                            controller.enqueue(
                                new TextEncoder().encode(`data: ${JSON.stringify({
                                    text,
                                    contextUsed: contextSource,
                                    docId: actualDocId,
                                    done: false
                                })}\n\n`)
                            )
                        }
                    }

                    // Send final message with metadata
                    controller.enqueue(
                        new TextEncoder().encode(`data: ${JSON.stringify({
                            text: "",
                            contextUsed: contextSource,
                            docId: actualDocId,
                            autoSelected: !docId && actualDocId,
                            done: true
                        })}\n\n`)
                    )

                    controller.close()
                } catch (error) {
                    console.error("Streaming error:", error)
                    controller.enqueue(
                        new TextEncoder().encode(`data: ${JSON.stringify({
                            error: "Failed to generate response",
                            done: true
                        })}\n\n`)
                    )
                    controller.close()
                }
            }
        })

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        })
    } catch (error) {
        console.error("Error in streaming chat:", error)
        return new Response(
            JSON.stringify({ error: "Failed to process chat message" }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        )
    }
}

function findRelevantContext(query: string, bookContent: string, maxLength: number = 1200): string {
    // Optimized keyword-based context extraction
    const queryWords = query.toLowerCase().split(/\s+/).filter(word => word.length > 2)
    const sentences = bookContent.split(/[.!?]+/).filter(s => s.trim().length > 15)

    // Quick scoring and selection
    const scoredSentences = sentences
        .map(sentence => {
            const lowerSentence = sentence.toLowerCase()
            const score = queryWords.reduce((acc, word) =>
                acc + (lowerSentence.includes(word) ? 1 : 0), 0
            )
            return { sentence: sentence.trim(), score }
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6) // Reduced for speed
        .map(item => item.sentence)

    let context = scoredSentences.join(". ")

    if (context.length > maxLength) {
        context = context.substring(0, maxLength) + "..."
    }

    // Fallback to beginning if no relevant context
    if (!context.trim()) {
        context = bookContent.substring(0, maxLength) + "..."
    }

    return context
}