import { create } from 'zustand'

interface Transcription {
    id: string
    filename: string
    fileUrl: string
    transcriptionText?: string
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
    creditsUsed: number
    createdAt: Date
}

interface TranscriptionState {
    transcriptions: Transcription[]
    currentTranscription: Transcription | null
    uploadProgress: number
    loading: boolean
    setTranscriptions: (transcriptions: Transcription[]) => void
    setCurrentTranscription: (transcription: Transcription | null) => void
    setUploadProgress: (progress: number) => void
    setLoading: (loading: boolean) => void
    addTranscription: (transcription: Transcription) => void
    updateTranscription: (id: string, updates: Partial<Transcription>) => void
}

export const useTranscriptionStore = create<TranscriptionState>((set) => ({
    transcriptions: [],
    currentTranscription: null,
    uploadProgress: 0,
    loading: false,
    setTranscriptions: (transcriptions) => set({ transcriptions }),
    setCurrentTranscription: (transcription) => set({ currentTranscription: transcription }),
    setUploadProgress: (progress) => set({ uploadProgress: progress }),
    setLoading: (loading) => set({ loading }),
    addTranscription: (transcription) =>
        set((state) => ({
            transcriptions: [transcription, ...state.transcriptions],
        })),
    updateTranscription: (id, updates) =>
        set((state) => ({
            transcriptions: state.transcriptions.map((t) =>
                t.id === id ? { ...t, ...updates } : t
            ),
            currentTranscription:
                state.currentTranscription?.id === id
                    ? { ...state.currentTranscription, ...updates }
                    : state.currentTranscription,
        })),
}))