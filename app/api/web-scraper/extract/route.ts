import { WebContentProcessor } from '@/lib/web-content-processor';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ExtractRequest = z.object({
    url: z.string().url(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { url } = ExtractRequest.parse(body);

        // Validate URL
        if (!WebContentProcessor.validateUrl(url)) {
            return NextResponse.json(
                { error: 'Invalid URL format' },
                { status: 400 }
            );
        }

        // Extract content
        const metadata = await WebContentProcessor.extractContent(url);

        // Check if content is substantial enough
        if (metadata.wordCount < 50) {
            return NextResponse.json(
                { error: 'Website content is too short to process' },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            data: metadata,
        });

    } catch (error) {
        console.error('Web extraction error:', error);

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Invalid request format', details: error.issues },
                { status: 400 }
            );
        }

        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to extract website content',
                success: false
            },
            { status: 500 }
        );
    }
}