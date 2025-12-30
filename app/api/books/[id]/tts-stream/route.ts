import { prisma } from "@/lib/prisma"
import { splitTextIntoChunks } from "@/lib/text-chunker"
import { streamTTSAudio } from "@/lib/tts-service"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        let user = null;

        try {
            const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
            if (authError) {
                console.error("Supabase auth error:", authError)
            }
            user = authUser;
        } catch (networkError) {
            console.error("Network error connecting to Supabase:", networkError)
            // For development, you might want to continue without auth
            // In production, you should handle this more strictly
        }

        if (!user) {
            return NextResponse.json({
                error: "Authentication failed",
                details: "Unable to verify user authentication"
            }, { status: 401 })
        }

        const { id } = await params
        const { searchParams } = new URL(request.url)
        const startChunkIndex = parseInt(searchParams.get('startChunk') || '0')
        const voiceId = searchParams.get('voiceId')
        const provider = searchParams.get('provider') as 'elevenlabs' | 'deepgram' | null

        // Get book
        let book;
        try {
            book = await prisma.book.findFirst({
                where: { id, userId: user.id }
            })
        } catch (dbError) {
            console.error("Database error:", dbError)
            return NextResponse.json({
                error: "Database connection failed",
                details: "Unable to retrieve book data"
            }, { status: 500 })
        }

        if (!book || !book.content) {
            return NextResponse.json({ error: "Book not found or no content" }, { status: 404 })
        }

        // Split content into chunks
        const textChunks = splitTextIntoChunks(book.content)
        const chunksToStream = textChunks.slice(startChunkIndex).map(c => ({
            index: c.index,
            text: c.text
        }))

        // Prepare voice configuration
        const voice = voiceId && provider ? { id: voiceId, provider } : undefined

        // Create a readable stream
        const encoder = new TextEncoder()
        const stream = new ReadableStream({
            async start(controller) {
                try {
                    for await (const audioChunk of streamTTSAudio(id, startChunkIndex, chunksToStream, voice)) {
                        // Send metadata + audio as chunks
                        const metadata = {
                            chunkIndex: audioChunk.chunkIndex,
                            cached: audioChunk.cached,
                            size: audioChunk.audioChunk.length
                        }

                        // Send metadata line
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify(metadata)}\n\n`))

                        // Send audio data as base64
                        const base64Audio = audioChunk.audioChunk.toString('base64')
                        controller.enqueue(encoder.encode(`audio: ${base64Audio}\n\n`))
                    }

                    controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                    controller.close()
                } catch (error) {
                    console.error('Streaming error:', error)
                    controller.error(error)
                }
            }
        })

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            }
        })
    } catch (error) {
        console.error("TTS stream error:", error)
        return NextResponse.json({
            error: "Failed to stream audio",
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}
