'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface ChunkMetadata {
    index: number;
    wordCount: number;
    estimatedDuration: number;
    startIndex: number;
    endIndex: number;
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

interface UseTTSStreamingProps {
    bookId: string;
    chunks: ChunkMetadata[];
    selectedVoice?: Voice | null;
    playbackRate?: number;
    onChunkChange?: (chunkIndex: number) => void;
    onPositionChange?: (chunkIndex: number, seconds: number) => void;
}

export function useTTSStreaming({ bookId, chunks, selectedVoice, playbackRate: initialPlaybackRate = 1.0, onChunkChange, onPositionChange }: UseTTSStreamingProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentChunk, setCurrentChunk] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(initialPlaybackRate);
    const [error, setError] = useState<string | null>(null);

    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const audioQueueRef = useRef<{ chunkIndex: number; buffer: AudioBuffer }[]>([]);
    const currentBufferRef = useRef<AudioBuffer | null>(null);
    const isStreamingRef = useRef(false);
    const startTimeRef = useRef(0);
    const pausedAtRef = useRef(0);

    // Initialize audio context
    useEffect(() => {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();

        return () => {
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    // Sync playback rate from props
    useEffect(() => {
        if (initialPlaybackRate !== playbackRate) {
            setPlaybackRate(initialPlaybackRate);
        }
    }, [initialPlaybackRate]);

    // Update playback rate
    useEffect(() => {
        if (sourceNodeRef.current) {
            sourceNodeRef.current.playbackRate.value = playbackRate;
        }
    }, [playbackRate]);

    const decodeAudioData = useCallback(async (base64Audio: string): Promise<AudioBuffer> => {
        if (!audioContextRef.current) throw new Error('Audio context not initialized');

        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        return await audioContextRef.current.decodeAudioData(bytes.buffer);
    }, []);

    const playNextInQueue = useCallback(() => {
        if (audioQueueRef.current.length === 0 || !audioContextRef.current) return;

        const { chunkIndex, buffer } = audioQueueRef.current.shift()!;

        setCurrentChunk(chunkIndex);
        onChunkChange?.(chunkIndex);
        setDuration(buffer.duration);
        currentBufferRef.current = buffer;

        const source = audioContextRef.current.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = playbackRate;
        source.connect(audioContextRef.current.destination);

        source.onended = () => {
            sourceNodeRef.current = null;
            currentBufferRef.current = null;
            pausedAtRef.current = 0;
            playNextInQueue();
        };

        startTimeRef.current = audioContextRef.current.currentTime;
        source.start(0, pausedAtRef.current);

        sourceNodeRef.current = source;
        setIsPlaying(true);
    }, [playbackRate, onChunkChange]);

    const startStreaming = useCallback(async (startChunkIndex: number) => {
        if (isStreamingRef.current) return;

        isStreamingRef.current = true;
        setIsLoading(true);
        setError(null);
        audioQueueRef.current = [];

        try {
            const voiceParams = selectedVoice ?
                `&voiceId=${encodeURIComponent(selectedVoice.id)}&provider=${selectedVoice.provider}` : '';

            const response = await fetch(`/api/books/${bookId}/tts-stream?startChunk=${startChunkIndex}${voiceParams}`);

            if (!response.ok) throw new Error('Failed to start streaming');
            if (!response.body) throw new Error('No response body');

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        if (data === '[DONE]') {
                            isStreamingRef.current = false;
                            setIsLoading(false);
                            return;
                        }

                        try {
                            const metadata = JSON.parse(data);
                            console.log('Chunk metadata:', metadata);
                        } catch (e) {
                            // Not JSON, skip
                        }
                    } else if (line.startsWith('audio: ')) {
                        const base64Audio = line.slice(7);

                        try {
                            const audioBuffer = await decodeAudioData(base64Audio);
                            audioQueueRef.current.push({
                                chunkIndex: currentChunk + audioQueueRef.current.length,
                                buffer: audioBuffer
                            });

                            // Start playing if this is the first chunk
                            if (audioQueueRef.current.length === 1 && !sourceNodeRef.current) {
                                setIsLoading(false);
                                playNextInQueue();
                            }
                        } catch (error) {
                            console.error('Audio decode error:', error);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Streaming error:', error);
            setError('Failed to stream audio');
            setIsLoading(false);
            isStreamingRef.current = false;
        }
    }, [bookId, currentChunk, decodeAudioData, playNextInQueue]);

    const play = useCallback(() => {
        if (!audioContextRef.current) return;

        // If we have a paused buffer, resume from where we left off
        if (currentBufferRef.current && pausedAtRef.current > 0) {
            const source = audioContextRef.current.createBufferSource();
            source.buffer = currentBufferRef.current;
            source.playbackRate.value = playbackRate;
            source.connect(audioContextRef.current.destination);

            source.onended = () => {
                sourceNodeRef.current = null;
                currentBufferRef.current = null;
                pausedAtRef.current = 0;
                playNextInQueue();
            };

            startTimeRef.current = audioContextRef.current.currentTime - pausedAtRef.current;
            source.start(0, pausedAtRef.current);
            sourceNodeRef.current = source;
            setIsPlaying(true);
        } else if (audioQueueRef.current.length > 0) {
            // Play from queue
            playNextInQueue();
        } else {
            // Start streaming from current chunk
            startStreaming(currentChunk);
        }
    }, [currentChunk, playbackRate, playNextInQueue, startStreaming]);

    const pause = useCallback(() => {
        if (sourceNodeRef.current && audioContextRef.current) {
            const elapsed = (audioContextRef.current.currentTime - startTimeRef.current) * playbackRate;
            pausedAtRef.current += elapsed;

            // Disconnect and stop the source
            sourceNodeRef.current.onended = null;
            sourceNodeRef.current.stop();
            sourceNodeRef.current.disconnect();
            sourceNodeRef.current = null;

            setIsPlaying(false);
        }
    }, [playbackRate]);

    const togglePlay = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }, [isPlaying, play, pause]);

    const seekToChunk = useCallback((chunkIndex: number) => {
        // Stop current playback
        if (sourceNodeRef.current) {
            sourceNodeRef.current.onended = null;
            sourceNodeRef.current.stop();
            sourceNodeRef.current.disconnect();
            sourceNodeRef.current = null;
        }

        // Clear queue and state
        audioQueueRef.current = [];
        currentBufferRef.current = null;
        isStreamingRef.current = false;
        pausedAtRef.current = 0;

        setCurrentChunk(chunkIndex);
        setIsPlaying(false);

        // Start streaming from new position
        startStreaming(chunkIndex);
    }, [startStreaming]);

    const changePlaybackRate = useCallback((rate: number) => {
        setPlaybackRate(rate);
    }, []);

    // Track time
    useEffect(() => {
        if (!isPlaying || !audioContextRef.current) return;

        const interval = setInterval(() => {
            if (audioContextRef.current && sourceNodeRef.current) {
                const elapsed = audioContextRef.current.currentTime - startTimeRef.current + pausedAtRef.current;
                setCurrentTime(elapsed);
                onPositionChange?.(currentChunk, elapsed);
            }
        }, 100);

        return () => clearInterval(interval);
    }, [isPlaying, currentChunk, onPositionChange]);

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
        changePlaybackRate
    };
}
