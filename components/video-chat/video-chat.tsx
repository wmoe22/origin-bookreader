"use client"

import { useState } from "react"
import { VideoUrlInput } from "./video-url-input"
import { VideoDisplay } from "./video-display"
import { VideoChatInterface } from "./video-chat-interface"

interface VideoData {
    videoId: string
    docId: string
    metadata: {
        title: string
        channelTitle: string
        thumbnail: string
        duration: string
        publishedAt: string
    }
    transcript: {
        source: 'youtube-api' | 'deepgram'
        language: string
        duration: number
        segmentCount: number
    }
}

export function VideoChat() {
    const [videoData, setVideoData] = useState<VideoData | null>(null)
    const [isProcessing, setIsProcessing] = useState(false)

    const handleVideoProcessed = (data: VideoData) => {
        setVideoData(data)
        setIsProcessing(false)
    }

    const handleProcessingStart = () => {
        setIsProcessing(true)
        setVideoData(null)
    }

    const handleReset = () => {
        setVideoData(null)
        setIsProcessing(false)
    }

    return (
        <div className="h-full flex flex-col">
            {!videoData && !isProcessing && (
                <VideoUrlInput
                    onProcessingStart={handleProcessingStart}
                    onVideoProcessed={handleVideoProcessed}
                />
            )}

            {isProcessing && (
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center space-y-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                        <div className="space-y-2">
                            <p className="font-medium">Processing video...</p>
                            <p className="text-sm text-muted-foreground">
                                Extracting transcript and preparing for chat
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {videoData && (
                <div className="h-full flex flex-col">
                    <VideoDisplay
                        videoData={videoData}
                        onReset={handleReset}
                    />
                    <div className="flex-1 min-h-0">
                        <VideoChatInterface
                            docId={videoData.docId}
                            videoTitle={videoData.metadata.title}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}