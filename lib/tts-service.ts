/**
 * TTS Service using Deepgram and ElevenLabs with Redis caching
 */

import { createClient } from '@deepgram/sdk';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { cache } from './cache';

const deepgram = createClient(process.env.DEEPGRAM_API_KEY || '');
const elevenlabs = new ElevenLabsClient({
    apiKey: process.env.ELEVEN_LABS_API_KEY,
});

export interface TTSResult {
    audioBuffer: Buffer;
    duration: number;
    cached: boolean;
}

export interface VoiceConfig {
    id: string;
    provider: 'elevenlabs' | 'deepgram';
}

export async function generateTTSAudio(
    bookId: string,
    chunkIndex: number,
    text: string,
    voice?: VoiceConfig
): Promise<TTSResult> {
    // Include voice in cache key for voice-specific caching
    const voiceKey = voice ? `${voice.provider}:${voice.id}` : 'deepgram:aura-asteria-en';
    const cacheKey = `tts:${bookId}:chunk:${chunkIndex}:${voiceKey}`;

    // Check cache first
    const cached = await cache.get<{ audio: number[]; duration: number }>(cacheKey);
    if (cached) {
        return {
            audioBuffer: Buffer.from(cached.audio),
            duration: cached.duration,
            cached: true
        };
    }

    try {
        let audioBuffer: Buffer;

        if (voice?.provider === 'elevenlabs' && elevenlabs) {
            // Generate audio using ElevenLabs
            const audio = await elevenlabs.textToSpeech.convert(voice.id, {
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

            const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
            const audioArray = new Uint8Array(totalLength);
            let offset = 0;
            for (const chunk of chunks) {
                audioArray.set(chunk, offset);
                offset += chunk.length;
            }

            audioBuffer = Buffer.from(audioArray);
        } else {
            // Generate audio using Deepgram (default)
            const model = voice?.provider === 'deepgram' ? voice.id : 'aura-asteria-en';

            const response = await deepgram.speak.request(
                { text },
                {
                    model,
                    encoding: 'mp3',
                }
            );

            const stream = await response.getStream();
            if (!stream) {
                throw new Error('No audio stream received');
            }

            // Collect audio data
            const chunks: Buffer[] = [];
            const reader = stream.getReader();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(Buffer.from(value));
            }

            audioBuffer = Buffer.concat(chunks);
        }

        // Estimate duration based on text length (~150 WPM)
        const wordCount = text.split(/\s+/).length;
        const duration = (wordCount / 150) * 60;

        // Cache permanently (no TTL)
        await cache.set(cacheKey, {
            audio: Array.from(audioBuffer),
            duration
        }, { ttl: 60 * 60 * 24 * 365 }); // 1 year (effectively permanent)

        return {
            audioBuffer,
            duration,
            cached: false
        };
    } catch (error) {
        console.error('TTS generation error:', error);
        throw new Error('Failed to generate audio');
    }
}

export async function getReadingPosition(
    bookId: string,
    userId: string
): Promise<{ chunkIndex: number; secondsInChunk: number } | null> {
    const cacheKey = `reading:${userId}:${bookId}`;
    return cache.get(cacheKey);
}

export async function saveReadingPosition(
    bookId: string,
    userId: string,
    chunkIndex: number,
    secondsInChunk: number
): Promise<void> {
    const cacheKey = `reading:${userId}:${bookId}`;
    await cache.set(cacheKey, { chunkIndex, secondsInChunk }, { ttl: 60 * 60 * 24 * 365 });
}

// Streaming TTS for continuous playback
export async function* streamTTSAudio(
    bookId: string,
    startChunkIndex: number,
    chunks: Array<{ index: number; text: string }>,
    voice?: VoiceConfig
): AsyncGenerator<{ chunkIndex: number; audioChunk: Buffer; cached: boolean }> {
    // Include voice in cache key for voice-specific caching
    const voiceKey = voice ? `${voice.provider}:${voice.id}` : 'deepgram:aura-asteria-en';

    for (let i = startChunkIndex; i < chunks.length; i++) {
        const chunk = chunks[i];
        const cacheKey = `tts:${bookId}:chunk:${chunk.index}:${voiceKey}`;

        // Check cache first
        const cached = await cache.get<{ audio: number[] }>(cacheKey);
        if (cached) {
            yield {
                chunkIndex: chunk.index,
                audioChunk: Buffer.from(cached.audio),
                cached: true
            };
            continue;
        }

        try {
            let audioBuffer: Buffer;

            if (voice?.provider === 'elevenlabs' && elevenlabs) {
                // Generate audio using ElevenLabs
                const audio = await elevenlabs.textToSpeech.convert(voice.id, {
                    text: chunk.text,
                    modelId: 'eleven_monolingual_v1',
                });

                // Convert the audio stream to buffer
                const audioChunks: Uint8Array[] = [];
                const reader = audio.getReader();

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    audioChunks.push(value);
                }

                const totalLength = audioChunks.reduce((acc, chunk) => acc + chunk.length, 0);
                const audioArray = new Uint8Array(totalLength);
                let offset = 0;
                for (const audioChunk of audioChunks) {
                    audioArray.set(audioChunk, offset);
                    offset += audioChunk.length;
                }

                audioBuffer = Buffer.from(audioArray);
            } else {
                // Generate audio using Deepgram (default)
                const model = voice?.provider === 'deepgram' ? voice.id : 'aura-asteria-en';

                const response = await deepgram.speak.request(
                    { text: chunk.text },
                    {
                        model,
                        encoding: 'mp3',
                    }
                );

                const stream = await response.getStream();
                if (!stream) {
                    throw new Error('No audio stream received');
                }

                // Collect audio data
                const audioChunks: Buffer[] = [];
                const reader = stream.getReader();

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    audioChunks.push(Buffer.from(value));
                }

                audioBuffer = Buffer.concat(audioChunks);
            }

            // Cache permanently
            await cache.set(cacheKey, {
                audio: Array.from(audioBuffer)
            }, { ttl: 60 * 60 * 24 * 365 });

            yield {
                chunkIndex: chunk.index,
                audioChunk: audioBuffer,
                cached: false
            };
        } catch (error) {
            console.error(`TTS generation error for chunk ${chunk.index}:`, error);
            // Continue to next chunk on error
            continue;
        }
    }
}
