import { getRelevantContext } from '@/lib/vercel-ai-rag'
import { createClient } from '@/utils/supabase/server'
import { google } from '@ai-sdk/google'
import { streamText } from 'ai'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { message, docId, chatHistory = [] } = await request.json()

        if (!message || !docId) {
            return new Response(
                JSON.stringify({ error: 'Message and docId are required' }),
                { status: 400 }
            )
        }

        // Check authentication
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return new Response(
                JSON.stringify({ error: 'Authentication required' }),
                { status: 401 }
            )
        }

        // Get relevant context from the video transcript
        const context = await getRelevantContext(message, {
            docId,
            userId: user.id,
            maxTokens: 3000,
            limit: 5
        })

        if (!context) {
            return new Response(
                JSON.stringify({ error: 'No video content found. Please process the video first.' }),
                { status: 404 }
            )
        }

        // Build chat history for context
        const recentHistory = chatHistory.slice(-6).map((msg: any) =>
            `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
        ).join('\n')

        const systemPrompt = `You are a helpful AI assistant that helps users understand and discuss YouTube videos based on their transcripts.

CONTEXT FROM VIDEO:
${context}

INSTRUCTIONS:
- Answer questions about the video content, themes, key points, and specific moments
- Provide timestamps when referencing specific parts (format: MM:SS or HH:MM:SS)
- If asked about chapters or highlights, identify key sections with timestamps
- Be conversational and helpful
- If the question isn't related to the video content, politely redirect to video-related topics
- Use the transcript timestamps to provide precise references

RECENT CONVERSATION:
${recentHistory}

Current question: ${message}`

        const result = await streamText({
            model: google('gemini-1.5-flash'),
            prompt: systemPrompt,
            temperature: 0.7,
            maxTokens: 1000,
        })

        return result.toDataStreamResponse()

    } catch (error) {
        console.error('Error in video chat:', error)
        return new Response(
            JSON.stringify({ error: 'Internal server error' }),
            { status: 500 }
        )
    }
}