'use client'

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, Download, Loader2, Play } from "lucide-react"
import { useState } from "react"

interface TranscriptionResult {
    transcript: string
    confidence: number
    words: any[]
    paragraphs: any[]
    fileName: string
    duration: number
    transcribedAt: string
}

interface TranscriptionPanelProps {
    file: any
    onTranscriptionComplete?: (result: TranscriptionResult) => void
}

export function TranscriptionPanel({ file, onTranscriptionComplete }: TranscriptionPanelProps) {
    const [isTranscribing, setIsTranscribing] = useState(false)
    const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    const startTranscription = async () => {
        setIsTranscribing(true)
        setError(null)

        try {
            const response = await fetch('/api/transcribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fileUrl: file.url,
                    fileName: file.name,
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Transcription failed')
            }

            const result = await response.json()
            setTranscriptionResult(result)
            onTranscriptionComplete?.(result)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setIsTranscribing(false)
        }
    }

    const copyToClipboard = async () => {
        if (transcriptionResult?.transcript) {
            await navigator.clipboard.writeText(transcriptionResult.transcript)
        }
    }

    const downloadTranscript = () => {
        if (!transcriptionResult) return

        const content = `Transcription of: ${transcriptionResult.fileName}
Transcribed on: ${new Date(transcriptionResult.transcribedAt).toLocaleString()}
Duration: ${Math.round(transcriptionResult.duration)}s
Confidence: ${Math.round(transcriptionResult.confidence * 100)}%

---

${transcriptionResult.transcript}`

        const blob = new Blob([content], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${transcriptionResult.fileName}-transcript.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    return (
        <div className="space-y-4">
            {/* File Info Card */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Selected File</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Play className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                            <p className="font-medium text-sm">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                        <Button
                            onClick={startTranscription}
                            disabled={isTranscribing}
                            className="shrink-0"
                        >
                            {isTranscribing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Transcribing...
                                </>
                            ) : (
                                'Start Transcription'
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Error Display */}
            {error && (
                <Card className="border-destructive">
                    <CardContent className="pt-6">
                        <p className="text-sm text-destructive">{error}</p>
                    </CardContent>
                </Card>
            )}

            {/* Transcription Result */}
            {transcriptionResult && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Transcription Result</CardTitle>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary">
                                    {Math.round(transcriptionResult.confidence * 100)}% confidence
                                </Badge>
                                <Badge variant="outline">
                                    {formatDuration(transcriptionResult.duration)}
                                </Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={copyToClipboard}
                            >
                                <Copy className="w-4 h-4 mr-2" />
                                Copy
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={downloadTranscript}
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Download
                            </Button>
                        </div>

                        <div className="border rounded-lg p-4 bg-muted/20 max-h-96 overflow-y-auto">
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                {transcriptionResult.transcript}
                            </p>
                        </div>

                        <div className="text-xs text-muted-foreground">
                            Transcribed on {new Date(transcriptionResult.transcribedAt).toLocaleString()}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}