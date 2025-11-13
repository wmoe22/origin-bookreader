"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pause, Play, Square } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "../ui/button"

interface AudioPlayerProps {
    text: string
    isReading: boolean
    onReadingChange: (reading: boolean) => void
    currentPage?: number
}

export function AudioPlayer({ text, isReading, onReadingChange, currentPage = 1 }: AudioPlayerProps) {
    const [selectedVoice, setSelectedVoice] = useState("aura-asteria-en")
    const [isGenerating, setIsGenerating] = useState(false)
    const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null)
    const [progress, setProgress] = useState(0)
    const [duration, setDuration] = useState(0)
    const [audioCache, setAudioCache] = useState<Map<string, string>>(new Map())
    const [playbackSpeed, setPlaybackSpeed] = useState(1)
    const [voices, setVoices] = useState<any[]>([])
    const [voicesLoading, setVoicesLoading] = useState(true)

    const audioRef = useRef<HTMLAudioElement | null>(null)

    // Available voices with fallback data
    const defaultVoices = [
        {
            canonical_name: 'aura-asteria-en',
            name: 'asteria',
            metadata: {
                display_name: 'Asteria',
                image: '/voices/asteria.jpg'
            }
        },
        {
            canonical_name: 'aura-luna-en',
            name: 'luna',
            metadata: {
                display_name: 'Luna',
                image: '/voices/luna.jpg'
            }
        },
        {
            canonical_name: 'aura-stella-en',
            name: 'stella',
            metadata: {
                display_name: 'Stella',
                image: '/voices/stella.jpg'
            }
        },
        {
            canonical_name: 'aura-zeus-en',
            name: 'zeus',
            metadata: {
                display_name: 'Zeus',
                image: '/voices/zeus.jpg'
            }
        },
        {
            canonical_name: 'aura-hera-en',
            name: 'hera',
            metadata: {
                display_name: 'Hera',
                image: '/voices/hera.jpg'
            }
        }
    ]

    // Load voices on component mount
    useEffect(() => {
        const fetchVoices = async () => {
            try {
                const response = await fetch('/api/text-to-speech/models')
                if (response.ok) {
                    const data = await response.json()
                    setVoices(data?.tts || defaultVoices)
                } else {
                    setVoices(defaultVoices)
                }
            } catch (error) {
                console.error('Error fetching voices:', error)
                setVoices(defaultVoices)
            } finally {
                setVoicesLoading(false)
            }
        }

        fetchVoices()
    }, [])

    useEffect(() => {
        if (currentAudio) {
            const updateProgress = () => {
                if (currentAudio.duration) {
                    setProgress((currentAudio.currentTime / currentAudio.duration) * 100)
                }
            }

            const updateDuration = () => {
                setDuration(currentAudio.duration)
            }

            const handleEnded = () => {
                onReadingChange(false)
                setProgress(0)
            }

            currentAudio.addEventListener("timeupdate", updateProgress)
            currentAudio.addEventListener("loadedmetadata", updateDuration)
            currentAudio.addEventListener("ended", handleEnded)

            return () => {
                currentAudio.removeEventListener("timeupdate", updateProgress)
                currentAudio.removeEventListener("loadedmetadata", updateDuration)
                currentAudio.removeEventListener("ended", handleEnded)
            }
        }
    }, [currentAudio, onReadingChange])

    // Effect to handle voice changes
    useEffect(() => {
        // When voice changes, handle the transition
        const wasReading = currentAudio && isReading

        if (currentAudio) {
            currentAudio.pause()
            onReadingChange(false)
            setProgress(0)
            setCurrentAudio(null)
        }

        // Clear cache when voice changes to force regeneration with new voice
        setAudioCache(new Map())

        // If audio was playing, automatically regenerate with new voice
        if (wasReading) {
            // Small delay to ensure state is updated
            setTimeout(() => {
                generateAndPlayAudio()
            }, 100)
        }
    }, [selectedVoice])

    // Cleanup effect for audio cache
    useEffect(() => {
        return () => {
            // Clean up blob URLs to prevent memory leaks
            audioCache.forEach(url => {
                URL.revokeObjectURL(url)
            })
        }
    }, [])

    const generateAndPlayAudio = async () => {
        if (isGenerating) return

        setIsGenerating(true)

        try {
            // Get current page text more efficiently
            let textToSpeak = ""

            // If we have a very long text, extract a reasonable chunk for the current page
            if (text.length > 10000) {
                // For very long texts, use a simple approach: divide by estimated pages
                const estimatedWordsPerPage = 500
                const words = text.split(/\s+/)
                const startIndex = (currentPage - 1) * estimatedWordsPerPage
                const endIndex = startIndex + estimatedWordsPerPage
                const pageWords = words.slice(startIndex, endIndex)
                textToSpeak = pageWords.join(" ")
            } else {
                // For shorter texts, use the entire text
                textToSpeak = text
            }

            // Limit to optimal chunk size for faster processing
            const maxChunkLength = 800 // Further reduced for faster voice switching
            if (textToSpeak.length > maxChunkLength) {
                // Find a good breaking point (end of sentence)
                const truncated = textToSpeak.substring(0, maxChunkLength)
                const lastSentenceEnd = Math.max(
                    truncated.lastIndexOf('.'),
                    truncated.lastIndexOf('!'),
                    truncated.lastIndexOf('?')
                )

                if (lastSentenceEnd > maxChunkLength * 0.7) {
                    textToSpeak = truncated.substring(0, lastSentenceEnd + 1)
                } else {
                    textToSpeak = truncated + "..."
                }
            }

            // Clean up the text for better speech
            textToSpeak = textToSpeak
                .replace(/\s+/g, ' ') // Normalize whitespace
                .replace(/[^\w\s.,!?;:'"()-]/g, '') // Remove special characters
                .trim()

            if (!textToSpeak) {
                throw new Error("No text to convert")
            }

            // Check cache first
            const cacheKey = `${selectedVoice}-${currentPage}-${textToSpeak.substring(0, 100)}`
            let audioUrl: string | undefined = audioCache.get(cacheKey)

            if (!audioUrl) {
                // Generate new audio
                const response = await fetch("/api/text-to-speech", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        text: textToSpeak,
                        voice: selectedVoice,
                    }),
                })

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}))
                    throw new Error(errorData.error || "Failed to generate audio")
                }

                const audioBlob = await response.blob()
                audioUrl = URL.createObjectURL(audioBlob)

                // Cache the audio URL
                setAudioCache(prev => {
                    const newCache = new Map(prev)
                    newCache.set(cacheKey, audioUrl!)
                    return newCache
                })
            }

            if (!audioUrl) {
                throw new Error("Failed to generate audio URL")
            }

            const audio = new Audio(audioUrl)
            setCurrentAudio(audio)
            audioRef.current = audio

            // Preload the audio for faster playback
            audio.preload = 'auto'

            await new Promise((resolve, reject) => {
                audio.oncanplaythrough = resolve
                audio.onerror = reject
                audio.load()
            })

            // Set playback speed
            audio.playbackRate = playbackSpeed

            await audio.play()
            onReadingChange(true)

            toast.success("Started reading aloud!")
        } catch (error) {
            console.error("Error generating audio:", error)
            toast.error("Failed to generate audio. Please try again.")
            onReadingChange(false)
        } finally {
            setIsGenerating(false)
        }
    }

    const togglePlayPause = () => {
        if (!currentAudio) {
            generateAndPlayAudio()
            return
        }

        if (isReading) {
            currentAudio.pause()
            onReadingChange(false)
        } else {
            currentAudio.playbackRate = playbackSpeed
            currentAudio.play()
            onReadingChange(true)
        }
    }

    const stopAudio = () => {
        if (currentAudio) {
            currentAudio.pause()
            currentAudio.currentTime = 0
            onReadingChange(false)
            setProgress(0)
        }
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, "0")}`
    }

    const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2]

    const changeSpeed = () => {
        const currentIndex = speedOptions.indexOf(playbackSpeed)
        const nextIndex = (currentIndex + 1) % speedOptions.length
        const newSpeed = speedOptions[nextIndex]
        setPlaybackSpeed(newSpeed)

        if (currentAudio) {
            currentAudio.playbackRate = newSpeed
        }
    }

    // Get selected voice details
    const selectedVoiceDetails = voices.find(voice => voice.canonical_name === selectedVoice)

    return (
        <div className="flex items-center gap-4 relative">
            {/* Voice Selection */}
            <div className="flex items-center gap-1">
                <Select
                    value={selectedVoice}
                    onValueChange={setSelectedVoice}
                    disabled={voicesLoading || isGenerating}
                >
                    <SelectTrigger className="w-32 h-10 text-sm">
                        <SelectValue placeholder="Voice" />
                    </SelectTrigger>
                    <SelectContent>
                        {voices.map((voice) => (
                            <SelectItem key={voice.canonical_name} value={voice.canonical_name}>
                                <div className="flex items-center gap-2">
                                    {voice.metadata?.image && (
                                        <img
                                            src={voice.metadata.image}
                                            alt={voice.metadata?.display_name || voice.name}
                                            className="w-4 h-4 rounded-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none'
                                            }}
                                        />
                                    )}
                                    <span className="font-medium text-xs">
                                        {voice.metadata?.display_name || voice.name}
                                    </span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Audio Controls */}
            <div className="flex items-center gap-2">
                <Button
                    variant={"outline"}
                    size={"icon"}
                    onClick={togglePlayPause}
                    disabled={isGenerating}
                >
                    {isGenerating ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : isReading ? (
                        <Pause className="h-4 w-4 " />
                    ) : (
                        <Play className="h-4 w-4 " />
                    )}
                </Button>

                <Button
                    variant={"destructive"}
                    size={"icon"}
                    onClick={stopAudio}

                    disabled={!currentAudio}
                >
                    <Square className="h-4 w-4 " />
                </Button>

                <Button
                    variant={"outline"}
                    size={"icon"}
                    onClick={changeSpeed}
                    title="Playback Speed"
                    className="min-w-12 text-xs font-mono"
                >
                    {playbackSpeed}x
                </Button>
            </div>

            {/* Progress Bar */}
            {currentAudio && (
                <div className="flex items-center gap-2 min-w-32">
                    <span className="text-xs text-muted-foreground">
                        {formatTime(currentAudio.currentTime || 0)}
                    </span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-300 rounded-full"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <span className="text-xs text-muted-foreground">
                        {formatTime(duration || 0)}
                    </span>
                </div>
            )}

            {/* Generation Status */}
            {isGenerating && (
                <div className="text-xs text-muted-foreground animate-pulse">
                    Generating audio...
                </div>
            )}
        </div>
    )
}