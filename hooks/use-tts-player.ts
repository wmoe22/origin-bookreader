'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface ChunkMetadata {
    index: number;
    wordCount: number;
    estimatedDuration: number;
    startIndex: number;
    endIndex: number;
}

interface UseTTSPlayerProps {
    bookId: string;
    chunks: ChunkMetadata[];
    onChunkChange?: (chunkIndex: number) => void;
    onPositionChange?: (chunkIndex: number, seconds: number) => void;
}

export function useTTSPlayer({ bookId, chunks, onChunkChange, onPositionChange }: UseTTSPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentChunk, setCurrentChunk] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [error, setError] = useState<string | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const nextAudioRef = useRef<HTMLAudioElement | null>(null);
    const prefetchedChunk = useRef<number | null>(null);

    const handleTimeUpdate = useCallback(() => {
        if (!audioRef.current) return;

        const time = audioRef.current.currentTime;
        setCurrentTime(time);

        // Pre-fetch next chunk at 15 seconds (or 75% of chunk)
        const prefetchThreshold = Math.min(15, audioRef.current.duration * 0.75);
        if (time >= prefetchThreshold && prefetchedChunk.current !== currentChunk + 1) {
            prefetchNextChunk();
        }

        // Save position periodically
        onPositionChange?.(currentChunk, time);
    }, [currentChunk, onPositionChange]);

    const playChunk = useCallback(async (chunkIndex: number, autoPlay: boolean = true) => {
        if (!audioRef.current || chunkIndex >= chunks.length) return;

        setIsLoading(true);
        setError(null);
        setCurrentChunk(chunkIndex);
        onChunkChange?.(chunkIndex);

        try {
            // Pause current audio first to prevent abort errors
            if (audioRef.current.src) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }

            // Use prefetched audio if available
            if (nextAudioRef.current && prefetchedChunk.current === chunkIndex) {
                const tempSrc = nextAudioRef.current.src;
                audioRef.current.src = tempSrc;
                nextAudioRef.current = null;
            } else {
                audioRef.current.src = `/api/books/${bookId}/tts?chunkIndex=${chunkIndex}`;
            }

            audioRef.current.playbackRate = playbackRate;

            // Wait for audio to be ready
            await new Promise<void>((resolve, reject) => {
                if (!audioRef.current) return reject();

                const onCanPlay = () => {
                    audioRef.current?.removeEventListener('canplay', onCanPlay);
                    audioRef.current?.removeEventListener('error', onError);
                    resolve();
                };

                const onError = (e: Event) => {
                    audioRef.current?.removeEventListener('canplay', onCanPlay);
                    audioRef.current?.removeEventListener('error', onError);
                    reject(e);
                };

                audioRef.current.addEventListener('canplay', onCanPlay);
                audioRef.current.addEventListener('error', onError);
                audioRef.current.load();
            });

            if (autoPlay) {
                await audioRef.current.play();
                setIsPlaying(true);
            }

            setIsLoading(false);
            prefetchedChunk.current = null;
        } catch (error: any) {
            // Ignore abort errors
            if (error?.name !== 'AbortError') {
                console.error('Play error:', error);
                setError('Failed to play audio');
            }
            setIsLoading(false);
        }
    }, [bookId, chunks.length, playbackRate, onChunkChange]);

    const handleEnded = useCallback(() => {
        // Play next chunk if available
        if (currentChunk < chunks.length - 1) {
            playChunk(currentChunk + 1, true);
        } else {
            setIsPlaying(false);
        }
    }, [currentChunk, chunks.length, playChunk]);

    const handleLoadedMetadata = useCallback(() => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
        }
    }, []);

    const handleError = useCallback((e: Event) => {
        console.error('Audio error:', e);
        setError('Failed to load audio');
        setIsLoading(false);
    }, []);

    // Initialize audio element
    useEffect(() => {
        audioRef.current = new Audio();
        audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.addEventListener('ended', handleEnded);
        audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current.addEventListener('error', handleError);

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
                audioRef.current.removeEventListener('ended', handleEnded);
                audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
                audioRef.current.removeEventListener('error', handleError);
            }
        };
    }, [handleTimeUpdate, handleEnded, handleLoadedMetadata, handleError]);

    // Update playback rate when changed
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate]);

    const prefetchNextChunk = useCallback(async () => {
        const nextIndex = currentChunk + 1;
        if (nextIndex >= chunks.length || prefetchedChunk.current === nextIndex) return;

        prefetchedChunk.current = nextIndex;

        try {
            nextAudioRef.current = new Audio();
            nextAudioRef.current.src = `/api/books/${bookId}/tts?chunkIndex=${nextIndex}`;
            nextAudioRef.current.load();
        } catch (error) {
            console.error('Prefetch error:', error);
        }
    }, [bookId, currentChunk, chunks.length]);

    const play = useCallback(() => {
        if (audioRef.current && audioRef.current.src) {
            audioRef.current.play().catch(err => {
                console.error('Play error:', err);
                // If play fails, try loading the chunk again
                playChunk(currentChunk, true);
            });
            setIsPlaying(true);
        } else {
            playChunk(currentChunk, true);
        }
    }, [currentChunk, playChunk]);

    const pause = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.pause();
            setIsPlaying(false);
        }
    }, []);

    const togglePlay = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }, [isPlaying, play, pause]);

    const seekToChunk = useCallback((chunkIndex: number, autoPlay: boolean = true) => {
        playChunk(chunkIndex, autoPlay);
    }, [playChunk]);

    const seekToTime = useCallback((time: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime = time;
        }
    }, []);

    const changePlaybackRate = useCallback((rate: number) => {
        setPlaybackRate(rate);
    }, []);

    return {
        isPlaying,
        isLoading,
        currentChunk,
        currentTime,
        duration,
        playbackRate,
        error,
        play,
        pause,
        togglePlay,
        seekToChunk,
        seekToTime,
        changePlaybackRate,
        playChunk
    };
}
