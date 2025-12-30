import { createClient } from '@deepgram/sdk';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { voiceId, provider, text } = await request.json();

        if (!voiceId || !provider || !text) {
            return NextResponse.json(
                { error: 'Missing required parameters' },
                { status: 400 }
            );
        }

        if (provider === 'elevenlabs') {
            if (!process.env.ELEVEN_LABS_API_KEY) {
                return NextResponse.json(
                    { error: 'ElevenLabs API key not configured' },
                    { status: 500 }
                );
            }

            const client = new ElevenLabsClient({
                apiKey: process.env.ELEVEN_LABS_API_KEY,
            });

            const audio = await client.textToSpeech.convert(voiceId, {
                text,
                modelId: 'eleven_monolingual_v1',
            });

            // Convert the audio stream to buffer
            const chunks: Uint8Array[] = [];
            const reader = audio.getReader();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value);
            }

            const audioBuffer = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
            let offset = 0;
            for (const chunk of chunks) {
                audioBuffer.set(chunk, offset);
                offset += chunk.length;
            }

            return new NextResponse(audioBuffer, {
                headers: {
                    'Content-Type': 'audio/mpeg',
                    'Content-Length': audioBuffer.length.toString(),
                },
            });

        } else if (provider === 'deepgram') {
            if (!process.env.DEEPGRAM_API_KEY) {
                return NextResponse.json(
                    { error: 'Deepgram API key not configured' },
                    { status: 500 }
                );
            }

            const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

            const response = await deepgram.speak.request(
                { text },
                {
                    model: voiceId,
                    encoding: 'mp3',
                    container: 'mp3',
                }
            );

            const stream = await response.getStream();
            if (!stream) {
                throw new Error('Failed to get audio stream from Deepgram');
            }

            const chunks: Uint8Array[] = [];
            const reader = stream.getReader();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value);
            }

            const audioBuffer = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
            let offset = 0;
            for (const chunk of chunks) {
                audioBuffer.set(chunk, offset);
                offset += chunk.length;
            }

            return new NextResponse(audioBuffer, {
                headers: {
                    'Content-Type': 'audio/mpeg',
                    'Content-Length': audioBuffer.length.toString(),
                },
            });
        }

        return NextResponse.json(
            { error: 'Unsupported provider' },
            { status: 400 }
        );

    } catch (error) {
        console.error('Error generating voice preview:', error);
        return NextResponse.json(
            {
                error: 'Failed to generate preview',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}