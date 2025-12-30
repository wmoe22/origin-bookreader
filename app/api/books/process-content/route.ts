import { normalizeContent } from "@/lib/content-normalizer"
import { calculateSpeechDuration } from "@/lib/speech-duration"
import { cleanText, getWordCount } from "@/lib/text-cleaner"
import { extractText } from "@/lib/text-extraction"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { fileBuffer, fileType } = body

        if (!fileBuffer || !fileType) {
            return NextResponse.json({ error: "Missing file data or type" }, { status: 400 })
        }

        // Convert array back to buffer
        const buffer = Buffer.from(fileBuffer)

        // Extract text
        const rawText = await extractText(buffer, fileType)

        // Basic cleaning
        const basicCleanedText = cleanText(rawText)

        // AI-powered normalization
        console.log('Starting AI normalization...')
        const cleanedText = await normalizeContent(basicCleanedText)
        console.log('AI normalization complete')

        // Calculate word count
        const wordCount = getWordCount(cleanedText)

        // Calculate speech duration
        const totalMinutes = await calculateSpeechDuration(cleanedText)

        return NextResponse.json({
            content: cleanedText,
            wordCount,
            totalMinutes
        })
    } catch (error) {
        console.error("Content processing error:", error)
        return NextResponse.json({
            error: "Failed to process content",
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}