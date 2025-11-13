"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, Youtube } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface VideoUrlInputProps {
    onProcessingStart: () => void
    onVideoProcessed: (data: any) => void
}

export function VideoUrlInput({ onProcessingStart, onVideoProcessed }: VideoUrlInputProps) {
    const [url, setUrl] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const validateYouTubeUrl = (url: string): boolean => {
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
            /^([a-zA-Z0-9_-]{11})$/
        ]
        return patterns.some(pattern => pattern.test(url))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!url.trim()) {
            toast.error("Please enter a YouTube URL")
            return
        }

        if (!validateYouTubeUrl(url)) {
            toast.error("Please enter a valid YouTube URL")
            return
        }

        setIsLoading(true)
        onProcessingStart()

        try {
            const response = await fetch("/api/video/process", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ url: url.trim() }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to process video")
            }

            toast.success("Video processed successfully!")
            onVideoProcessed(data)
            setUrl("")

        } catch (error) {
            console.error("Error processing video:", error)
            toast.error(error instanceof Error ? error.message : "Failed to process video")
            setIsLoading(false)
        }
    }

    return (
        <div className="flex-1 flex items-center justify-center p-8">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center space-y-2">
                    <Youtube className="h-12 w-12 text-red-500 mx-auto" />
                    <h1 className="text-2xl font-bold">Chat with YouTube Video</h1>
                    <p className="text-muted-foreground">
                        Paste a YouTube URL to start chatting with the video content
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Input
                            type="url"
                            placeholder="https://youtube.com/watch?v=..."
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            disabled={isLoading}
                            className="w-full"
                        />
                        <p className="text-xs text-muted-foreground">
                            Supports youtube.com, youtu.be, and direct video IDs
                        </p>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading || !url.trim()}
                        className="w-full"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing Video...
                            </>
                        ) : (
                            "Process Video"
                        )}
                    </Button>
                </form>

                <div className="text-xs text-muted-foreground space-y-1">
                    <p>• We'll extract captions or transcribe the audio</p>
                    <p>• You can then ask questions about the content</p>
                    <p>• Get summaries, timestamps, and key insights</p>
                </div>
            </div>
        </div>
    )
}