import { createClient } from '@deepgram/sdk'
import { NextRequest, NextResponse } from 'next/server'

const deepgram = createClient(process.env.DEEPGRAM_API_KEY!)

export async function POST(request: NextRequest) {
    try {
        const { fileUrl, fileName } = await request.json()

        if (!fileUrl) {
            return NextResponse.json(
                { error: 'File URL is required' },
                { status: 400 }
            )
        }

        // Transcribe the audio file using Deepgram
        const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
            {
                url: fileUrl,
            },
            {
                model: 'nova-2',
                language: 'en-US',
                smart_format: true,
                punctuate: true,
                paragraphs: true,
                utterances: true,
                diarize: true,
            }
        )

        if (error) {
            console.error('Deepgram error:', error)
            return NextResponse.json(
                { error: 'Transcription failed' },
                { status: 500 }
            )
        }

        const transcript = result.results?.channels[0]?.alternatives[0]?.transcript || ''
        const confidence = result.results?.channels[0]?.alternatives[0]?.confidence || 0
        const words = result.results?.channels[0]?.alternatives[0]?.words || []
        const paragraphs = result.results?.channels[0]?.alternatives[0]?.paragraphs?.paragraphs || []

        return NextResponse.json({
            transcript,
            confidence,
            words,
            paragraphs,
            fileName,
            duration: result.metadata?.duration || 0,
            transcribedAt: new Date().toISOString(),
        })
    } catch (error) {
        console.error('Transcription error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}