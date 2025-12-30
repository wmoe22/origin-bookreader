import { prisma } from "@/lib/prisma"
import { splitTextIntoChunks } from "@/lib/text-chunker"
import { generateTTSAudio } from "@/lib/tts-service"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params
        const { searchParams } = new URL(request.url)
        const chunkIndex = parseInt(searchParams.get('chunkIndex') || '0')

        // Get book
        const book = await prisma.book.findFirst({
            where: { id, userId: user.id }
        })

        if (!book || !book.content) {
            return NextResponse.json({ error: "Book not found or no content" }, { status: 404 })
        }

        // Split content into chunks
        const chunks = splitTextIntoChunks(book.content)

        if (chunkIndex >= chunks.length) {
            return NextResponse.json({ error: "Chunk index out of range" }, { status: 400 })
        }

        const chunk = chunks[chunkIndex]

        // Generate or get cached audio
        const result = await generateTTSAudio(id, chunkIndex, chunk.text)

        // Return audio with metadata
        return new NextResponse(result.audioBuffer, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Content-Length': result.audioBuffer.length.toString(),
                'X-Chunk-Index': chunkIndex.toString(),
                'X-Total-Chunks': chunks.length.toString(),
                'X-Duration': result.duration.toString(),
                'X-Cached': result.cached.toString(),
                'X-Word-Count': chunk.wordCount.toString()
            }
        })
    } catch (error) {
        console.error("TTS error:", error)
        return NextResponse.json({
            error: "Failed to generate audio",
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}

// Get chunk metadata without generating audio
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params

        // Get book
        const book = await prisma.book.findFirst({
            where: { id, userId: user.id }
        })

        if (!book || !book.content) {
            return NextResponse.json({ error: "Book not found or no content" }, { status: 404 })
        }

        // Split content into chunks
        const chunks = splitTextIntoChunks(book.content)

        return NextResponse.json({
            totalChunks: chunks.length,
            chunks: chunks.map(c => ({
                index: c.index,
                wordCount: c.wordCount,
                estimatedDuration: c.estimatedDuration,
                startIndex: c.startIndex,
                endIndex: c.endIndex,
                preview: c.text.substring(0, 100) + '...'
            }))
        })
    } catch (error) {
        console.error("Chunks metadata error:", error)
        return NextResponse.json({ error: "Failed to get chunks" }, { status: 500 })
    }
}
