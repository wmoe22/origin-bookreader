"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Clock, ExternalLink, User } from "lucide-react"

interface VideoDisplayProps {
    videoData: {
        videoId: string
        metadata: {
            title: string
            channelTitle: string
            description?: string
            thumbnail: string
            duration: string
            publishedAt: string
            viewCount?: string
            likeCount?: string
            tags?: string[]
        }
        transcript: {
            source: 'rapidapi-transcriptor' | 'youtube-api' | 'deepgram'
            language: string
            duration: number
            segmentCount: number
        }
    }
    onReset: () => void
}

export function VideoDisplay({ videoData, onReset }: VideoDisplayProps) {
    const { videoId, metadata, transcript } = videoData

    const formatDuration = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600)
        const minutes = Math.floor((seconds % 3600) / 60)
        const secs = Math.floor(seconds % 60)

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`
    }

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    const formatNumber = (num: string | undefined): string => {
        if (!num) return '0'
        const number = parseInt(num)
        if (number >= 1000000) {
            return `${(number / 1000000).toFixed(1)}M`
        } else if (number >= 1000) {
            return `${(number / 1000).toFixed(1)}K`
        }
        return number.toLocaleString()
    }

    return (
        <div className="border-b bg-muted/30 p-4">
            <div className="flex items-start gap-4">
                <img
                    src={metadata.thumbnail}
                    alt={metadata.title}
                    className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                        <h2 className="font-semibold text-lg leading-tight line-clamp-2">
                            {metadata.title}
                        </h2>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onReset}
                            className="flex-shrink-0"
                        >
                            <ArrowLeft className="h-4 w-4 mr-1" />
                            New Video
                        </Button>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {metadata.channelTitle}
                        </div>
                        <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(transcript.duration)}
                        </div>
                        <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(metadata.publishedAt)}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                            variant={transcript.source === 'youtube-api' ? 'default' : 'secondary'}
                            className="text-xs"
                        >
                            {transcript.source === 'youtube-api' ? 'YouTube Captions' : 'AI Transcribed'}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                            {transcript.segmentCount} segments
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                            {transcript.language.toUpperCase()}
                        </Badge>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => window.open(`https://youtube.com/watch?v=${videoId}`, '_blank')}
                        >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Watch on YouTube
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}