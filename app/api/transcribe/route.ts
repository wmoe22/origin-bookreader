import { CreditService } from '@/lib/credit-service'
import { createClient as createSupabaseClient } from '@/utils/supabase/server'
import { createClient } from '@deepgram/sdk'
import { NextRequest, NextResponse } from 'next/server'

const deepgram = createClient(process.env.DEEPGRAM_API_KEY!)

export async function POST(request: NextRequest) {
    try {
        const {
            fileUrl,
            fileName,
            options = {}
        } = await request.json()

        if (!fileUrl) {
            return NextResponse.json(
                { error: 'File URL is required' },
                { status: 400 }
            )
        }

        // Check authentication
        const supabase = createSupabaseClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({
                success: false,
                error: 'Authentication required',
                message: 'Please sign in to use transcription services.',
                code: 'UNAUTHORIZED'
            }, { status: 401 });
        }

        // Check if user has enough credits (1 credit per transcription)
        const requiredCredits = 1
        const hasCredits = await CreditService.hasEnoughCredits(user.id, requiredCredits)

        if (!hasCredits) {
            const currentCredits = await CreditService.getUserCredits(user.id)

            return NextResponse.json({
                success: false,
                error: 'Not enough credits',
                message: `You need ${requiredCredits} credit to transcribe this audio file, but you only have ${currentCredits} credits remaining.`,
                code: 'INSUFFICIENT_CREDITS',
                details: {
                    required: requiredCredits,
                    available: currentCredits,
                    shortfall: requiredCredits - currentCredits
                },
                suggestions: [
                    'Purchase more credits from your account dashboard',
                    'Try a shorter audio file to reduce processing time',
                    'Check if you have any free daily credits available'
                ]
            }, { status: 200 });
        }

        // Default essential options (always enabled)
        const essentialOptions = {
            smart_format: true,
            punctuate: true,
            paragraphs: false,
            utterances: false,
            diarize: false,
            filler_words: false,
        }

        // Merge with user options
        const transcriptionOptions = {
            model: options.model || 'nova-2',
            language: options.language || 'en-US',
            ...essentialOptions,
            // Optional features (only if requested)
            ...(options.summarize && { summarize: options.summarize }),
            ...(options.topics && { topics: options.topics }),
            ...(options.intents && { intents: options.intents }),
            ...(options.detect_entities && { detect_entities: options.detect_entities }),
            ...(options.sentiment && { sentiment: options.sentiment }),
            // Override essentials if specifically requested
            ...(options.paragraphs !== undefined && { paragraphs: options.paragraphs }),
            ...(options.utterances !== undefined && { utterances: options.utterances }),
            ...(options.diarize !== undefined && { diarize: options.diarize }),
            ...(options.filler_words !== undefined && { filler_words: options.filler_words }),
        }

        // Transcribe the audio file using Deepgram
        const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
            {
                url: fileUrl,
            },
            transcriptionOptions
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

        // Extract additional features if requested
        const response: any = {
            transcript,
            confidence,
            words,
            paragraphs,
            fileName,
            duration: result.metadata?.duration || 0,
            transcribedAt: new Date().toISOString(),
            options: transcriptionOptions,
        }

        // Add optional features to response
        if (result.results?.summary) {
            response.summary = result.results.summary
        }
        if (result.results?.topics) {
            response.topics = result.results.topics
        }
        if (result.results?.intents) {
            response.intents = result.results.intents
        }
        if ((result.results as any)?.entities) {
            response.entities = (result.results as any).entities
        }
        if (result.results?.sentiments) {
            response.sentiment = result.results.sentiments
        }

        // Deduct credit after successful transcription
        await CreditService.deductCredits({
            userId: user.id,
            type: 'SPEECH_TO_TEXT',
            amount: -requiredCredits,
            description: 'Audio transcription',
            metadata: {
                fileName,
                duration: response.duration,
                transcriptLength: transcript.length,
                model: transcriptionOptions.model,
                timestamp: new Date().toISOString()
            }
        });

        // Add credit info to response
        response.creditsUsed = requiredCredits
        response.success = true

        return NextResponse.json(response)
    } catch (error) {
        console.error('Transcription error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}