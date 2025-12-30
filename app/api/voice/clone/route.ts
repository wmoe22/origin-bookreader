/* import { ElevenLabs } from '@elevenlabs/client';
import { NextRequest, NextResponse } from 'next/server';

if (!process.env.ELEVEN_LABS_API_KEY) {
    throw new Error('ELEVEN_LABS_API_KEY is not set');
}

const client = new ElevenLabs({
    apiKey: process.env.ELEVEN_LABS_API_KEY,
});

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();

        const name = formData.get('name') as string;
        const description = formData.get('description') as string;
        const files = formData.getAll('files') as File[];

        if (!name || files.length === 0) {
            return NextResponse.json(
                { error: 'Name and at least one audio file are required' },
                { status: 400 }
            );
        }

        // Convert File objects to the format expected by ElevenLabs
        const audioFiles = await Promise.all(
            files.map(async (file) => {
                const buffer = await file.arrayBuffer();
                return new Uint8Array(buffer);
            })
        );

        // Clone the voice using ElevenLabs API
        const voiceClone = await client.voices.clone({
            name,
            description: description || undefined,
            files: audioFiles,
        });

        return NextResponse.json({
            success: true,
            voice_id: voiceClone.voice_id,
            name: voiceClone.name,
            message: 'Voice cloned successfully',
        });

    } catch (error) {
        console.error('Error cloning voice:', error);

        return NextResponse.json(
            {
                error: 'Failed to clone voice',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
} */