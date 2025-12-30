import axios from 'axios';
import { NextResponse } from 'next/server';

interface ElevenLabsVoice {
    voice_id: string;
    name: string;
    category: string;
    description?: string;
    preview_url?: string;
}

interface DeepgramModel {
    name: string;
    canonical_name: string;
    architecture: string;
    language?: string;
    version: string;
    uuid: string;
    batch: boolean;
    streaming: boolean;
}

interface Voice {
    id: string;
    name: string;
    provider: 'elevenlabs' | 'deepgram';
    category?: string;
    description?: string;
    preview_url?: string;
    language?: string;
}

export async function GET() {
    try {
        const voices: Voice[] = [];

        // Fetch ElevenLabs voices
        if (process.env.ELEVEN_LABS_API_KEY) {
            try {
                const elevenLabsResponse = await axios.get('https://api.elevenlabs.io/v1/voices', {
                    headers: {
                        'xi-api-key': process.env.ELEVEN_LABS_API_KEY,
                    },
                });

                const elevenLabsVoices = elevenLabsResponse.data.voices || [];
                elevenLabsVoices.forEach((voice: ElevenLabsVoice) => {
                    voices.push({
                        id: voice.voice_id,
                        name: voice.name,
                        provider: 'elevenlabs',
                        category: voice.category,
                        description: voice.description,
                        preview_url: voice.preview_url,
                    });
                });
            } catch (error) {
                console.error('Failed to fetch ElevenLabs voices:', error);
            }
        }

        // Fetch Deepgram models
        if (process.env.DEEPGRAM_API_KEY) {
            try {
                const deepgramResponse = await axios.get('https://api.deepgram.com/v1/models', {
                    headers: {
                        'Authorization': `Token ${process.env.DEEPGRAM_API_KEY}`,
                    },
                });

                console.log('Deepgram API response:', deepgramResponse.data);

                // Handle different possible response structures
                let deepgramModels: DeepgramModel[] = [];
                if (Array.isArray(deepgramResponse.data)) {
                    deepgramModels = deepgramResponse.data;
                } else if (deepgramResponse.data.models && Array.isArray(deepgramResponse.data.models)) {
                    deepgramModels = deepgramResponse.data.models;
                } else if (deepgramResponse.data.data && Array.isArray(deepgramResponse.data.data)) {
                    deepgramModels = deepgramResponse.data.data;
                }

                // Filter for TTS models (Aura models)
                const ttsModels = deepgramModels.filter((model: DeepgramModel) =>
                    model.name?.toLowerCase().includes('aura') ||
                    model.canonical_name?.toLowerCase().includes('aura')
                );

                ttsModels.forEach((model: DeepgramModel) => {
                    voices.push({
                        id: model.canonical_name || model.name,
                        name: model.name,
                        provider: 'deepgram',
                        description: `${model.architecture || 'TTS'} - Version ${model.version || '1.0'}`,
                        language: model.language || 'en',
                    });
                });
            } catch (error) {
                console.error('Failed to fetch Deepgram models:', error);
            }
        }

        // Add some default Deepgram Aura voices if API call fails
        if (!voices.some(v => v.provider === 'deepgram')) {
            const defaultDeepgramVoices = [
                { id: 'aura-asteria-en', name: 'Asteria', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-luna-en', name: 'Luna', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-stella-en', name: 'Stella', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-athena-en', name: 'Athena', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-hera-en', name: 'Hera', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-orion-en', name: 'Orion', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-arcas-en', name: 'Arcas', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-perseus-en', name: 'Perseus', provider: 'deepgram' as const, language: 'en' },
                { id: 'aura-angus-en', name: 'Angus', provider: 'deepgram' as const, language: 'en' },
            ];
            voices.push(...defaultDeepgramVoices);
        }

        return NextResponse.json({ voices });
    } catch (error) {
        console.error('Error fetching voices:', error);
        return NextResponse.json(
            { error: 'Failed to fetch voices' },
            { status: 500 }
        );
    }
}