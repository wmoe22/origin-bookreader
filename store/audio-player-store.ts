import { create } from 'zustand';

interface AudioPlayerState {
    isOpen: boolean;
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    playbackSpeed: number;
    bookTitle: string;
    bookCover?: string;
    bookCoverColor?: string;
    narrator: string;
    narratorImage?: string;
    bookId?: string;

    // Actions
    openPlayer: (book: {
        bookId: string;
        bookTitle: string;
        bookCover?: string;
        bookCoverColor?: string;
        narrator: string;
        narratorImage?: string;
        duration?: number;
    }) => void;
    closePlayer: () => void;
    togglePlayPause: () => void;
    setCurrentTime: (time: number) => void;
    setDuration: (duration: number) => void;
    changeSpeed: () => void;
    rewind: () => void;
    forward: () => void;
}

export const useAudioPlayerStore = create<AudioPlayerState>((set, get) => ({
    isOpen: false,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playbackSpeed: 1,
    bookTitle: '',
    narrator: '',

    openPlayer: (book) =>
        set({
            isOpen: true,
            bookId: book.bookId,
            bookTitle: book.bookTitle,
            bookCover: book.bookCover,
            bookCoverColor: book.bookCoverColor,
            narrator: book.narrator,
            narratorImage: book.narratorImage,
            duration: book.duration || 0,
            currentTime: 0,
            isPlaying: true,
        }),

    closePlayer: () =>
        set({
            isOpen: false,
            isPlaying: false,
        }),

    togglePlayPause: () =>
        set((state) => ({
            isPlaying: !state.isPlaying,
        })),

    setCurrentTime: (time) =>
        set({
            currentTime: time,
        }),

    setDuration: (duration) =>
        set({
            duration,
        }),

    changeSpeed: () =>
        set((state) => {
            const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
            const currentIndex = speeds.indexOf(state.playbackSpeed);
            const nextIndex = (currentIndex + 1) % speeds.length;
            return { playbackSpeed: speeds[nextIndex] };
        }),

    rewind: () =>
        set((state) => ({
            currentTime: Math.max(0, state.currentTime - 15),
        })),

    forward: () =>
        set((state) => ({
            currentTime: Math.min(state.duration, state.currentTime + 15),
        })),
}));
