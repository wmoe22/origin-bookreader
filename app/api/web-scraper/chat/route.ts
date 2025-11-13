import { getWebRelevantContext } from '@/lib/web-rag-namespace';
import { google } from '@ai-sdk/google';
import { streamText } from 'ai';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ChatRequest = z.object({
    message: z.string(),
    sessionId: z.string(),
    docId: z.string().optional(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { message, sessionId, docId } = ChatRequest.parse(body);

        // Get relevant context from the website content
        console.log(`Chat request - sessionId: ${sessionId}, docId: ${docId}, message: "${message.substring(0, 100)}..."`);

        const context = await getWebRelevantContext(message, {
            sessionId,
            docId,
            maxTokens: 2000,
            limit: 3,
        });

        if (!context) {
            console.log(`No context found for sessionId: ${sessionId}, docId: ${docId}`);
            return NextResponse.json(
                { error: 'No relevant content found. Please make sure the website has been processed.' },
                { status: 400 }
            );
        }

        console.log(`Found context (${context.length} chars) for docId: ${docId}`);

        // Create the system prompt
        const systemPrompt = `You are a helpful AI assistant that answers questions based on website content. 
Use the provided context to answer the user's question accurately and helpfully.

Context from website:
${context}

Instructions:
- Answer based only on the provided context
- If the context doesn't contain relevant information, say so
- Be concise but thorough
- Cite specific parts of the content when relevant
- If asked about something not in the context, politely explain the limitation`;

        // Generate the response
        const result = await streamText({
            model: google('gemini-2.5-flash'),
            system: systemPrompt,
            messages: [
                {
                    role: 'user',
                    content: message,
                },
            ],
            temperature: 0.7,
        });

        // Get the full text response
        const fullText = await result.text;

        return NextResponse.json({
            success: true,
            response: fullText,
        });

    } catch (error) {
        console.error('Web chat error:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Invalid request format', details: error.issues },
                { status: 400 }
            );
        }

        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to process chat request',
                success: false
            },
            { status: 500 }
        );
    }
}