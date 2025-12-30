import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Voice {
    id: string;
    name: string;
    provider: 'elevenlabs' | 'deepgram';
    category?: string;
    description?: string;
    preview_url?: string;
    language?: string;
}

interface VoiceStore {
    selectedVoice: Voice | null;
    setSelectedVoice: (voice: Voice | null) => void;
    playbackRate: number;
    setPlaybackRate: (rate: number) => void;
    volume: number;
    setVolume: (volume: number) => void;
}

export const useVoiceStore = create<VoiceStore>()(
    persist(
        (set) => ({
            selectedVoice: null,
            setSelectedVoice: (voice) => set({ selectedVoice: voice }),
            playbackRate: 1.0,
            setPlaybackRate: (rate) => set({ playbackRate: rate }),
            volume: 1.0,
            setVolume: (volume) => set({ volume }),
        }),
        {
            name: 'voice-settings',
        }
    )
);