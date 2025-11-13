'use client'

import { TranscriptionOptions } from "@/components/transcription-options"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Copy, Download, Play } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface TranscriptionResult {
    transcript: string
    confidence: number
    words: any[]
    paragraphs: any[]
    fileName: string
    duration: number
    transcribedAt: string
    summary?: any
    topics?: any[]
    intents?: any[]
    entities?: any[]
    sentiment?: any
    options?: any
}

interface TranscriptionPanelProps {
    file: any
    onTranscriptionComplete?: (result: TranscriptionResult) => void
}

export function TranscriptionPanel({ file, onTranscriptionComplete }: TranscriptionPanelProps) {
    const [isTranscribing, setIsTranscribing] = useState(false)
    const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResult | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [options, setOptions] = useState({
        model: 'nova-3',
        language: 'en-US',
        smart_format: true,
        punctuate: true,
        paragraphs: false,
        utterances: false,
        diarize: false,
        filler_words: false,
        summarize: false,
        topics: false,
        intents: false,
        detect_entities: false,
        sentiment: false,
    })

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
                    options: options,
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
        if (!transcriptionResult?.transcript) {
            toast.error('No transcript to copy')
            return
        }

        try {
            await navigator.clipboard.writeText(transcriptionResult.transcript)
            toast.success('Transcript copied to clipboard!')
        } catch (err) {
            console.error('Failed to copy text: ', err)
            // Fallback for older browsers
            try {
                const textArea = document.createElement('textarea')
                textArea.value = transcriptionResult.transcript
                textArea.style.position = 'fixed'
                textArea.style.opacity = '0'
                document.body.appendChild(textArea)
                textArea.select()
                const successful = document.execCommand('copy')
                document.body.removeChild(textArea)

                if (successful) {
                    toast.success('Transcript copied to clipboard!')
                } else {
                    toast.error('Failed to copy transcript')
                }
            } catch (fallbackErr) {
                toast.error('Copy not supported in this browser')
            }
        }
    }

    const downloadTranscript = () => {
        if (!transcriptionResult) return

        try {
            const content = `Transcription of: ${transcriptionResult.fileName}
Transcribed on: ${new Date(transcriptionResult.transcribedAt).toLocaleString()}
Duration: ${Math.round(transcriptionResult.duration)}s
Confidence: ${Math.round(transcriptionResult.confidence * 100)}%

---

${transcriptionResult.transcript}`

            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `${transcriptionResult.fileName.replace(/\.[^/.]+$/, "")}-transcript.txt`
            a.style.display = 'none'
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
            toast.success('Transcript downloaded successfully!')
        } catch (err) {
            console.error('Failed to download transcript: ', err)
            toast.error('Failed to download transcript')
        }
    }

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const hasAnalysisFeatures = () => {
        return transcriptionResult?.summary ||
            (transcriptionResult?.topics && transcriptionResult.topics.length > 0)
    }

    const hasInsightFeatures = () => {
        return transcriptionResult?.sentiment ||
            (transcriptionResult?.intents && transcriptionResult.intents.length > 0) ||
            (transcriptionResult?.entities && transcriptionResult.entities.length > 0)
    }
    console.log("transcriptionResult", transcriptionResult)

    return (
        <div className="space-y-4">
            {/* File Info Card */}
            <Card>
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
                    </div>
                </CardContent>
            </Card>

            {/* Transcription Options */}
            <TranscriptionOptions
                options={options}
                onOptionsChange={setOptions}
                onStartTranscription={startTranscription}
                isTranscribing={isTranscribing}
            />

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

                        <Tabs defaultValue="transcript" className="w-full">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="transcript">Transcript</TabsTrigger>
                                <TabsTrigger value="analysis" disabled={!hasAnalysisFeatures()}>Analysis</TabsTrigger>
                                <TabsTrigger value="insights" disabled={!hasInsightFeatures()}>Insights</TabsTrigger>
                                <TabsTrigger value="metadata">Metadata</TabsTrigger>
                            </TabsList>

                            <TabsContent value="transcript" className="mt-4">
                                <div className="border rounded-lg p-4 bg-muted/20 max-h-96 overflow-y-auto">
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                        {transcriptionResult.transcript}
                                    </p>
                                </div>
                            </TabsContent>

                            <TabsContent value="analysis" className="mt-4 space-y-4">
                                {transcriptionResult.summary && (
                                    <div className="space-y-2">
                                        <h4 className="font-medium">Summary</h4>
                                        <div className="border rounded-lg p-3 bg-muted/20">
                                            <p className="text-sm">{transcriptionResult.summary.text || transcriptionResult.summary}</p>
                                        </div>
                                    </div>
                                )}

                                {transcriptionResult.topics && transcriptionResult.topics.length > 0 && (
                                    <div className="space-y-2">
                                        <h4 className="font-medium">Topics</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {transcriptionResult.topics.map((topic: any, index: number) => (
                                                <Badge key={index} variant="outline">
                                                    {topic.topic || topic}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="insights" className="mt-4 space-y-4">
                                {transcriptionResult.sentiment && (
                                    <div className="space-y-2">
                                        <h4 className="font-medium">Sentiment Analysis</h4>
                                        <div className="border rounded-lg p-3 bg-muted/20">
                                            <p className="text-sm">
                                                Overall sentiment: <Badge variant="outline">{transcriptionResult.sentiment.overall || 'Neutral'}</Badge>
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {transcriptionResult.intents && transcriptionResult.intents.length > 0 && (
                                    <div className="space-y-2">
                                        <h4 className="font-medium">Detected Intents</h4>
                                        <div className="space-y-2">
                                            {transcriptionResult.intents.map((intent: any, index: number) => (
                                                <div key={index} className="border rounded-lg p-3 bg-muted/20">
                                                    <p className="text-sm font-medium">{intent.intent || intent}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {transcriptionResult.entities && transcriptionResult.entities.length > 0 && (
                                    <div className="space-y-2">
                                        <h4 className="font-medium">Entities</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {transcriptionResult.entities.map((entity: any, index: number) => (
                                                <Badge key={index} variant="secondary">
                                                    {entity.entity || entity}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="metadata" className="mt-4">
                                <div className="space-y-3 text-sm">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="font-medium">Model:</span> {transcriptionResult.options?.model || 'nova-2'}
                                        </div>
                                        <div>
                                            <span className="font-medium">Language:</span> {transcriptionResult.options?.language || 'en-US'}
                                        </div>
                                        <div>
                                            <span className="font-medium">Duration:</span> {formatDuration(transcriptionResult.duration)}
                                        </div>
                                        <div>
                                            <span className="font-medium">Confidence:</span> {Math.round(transcriptionResult.confidence * 100)}%
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <span className="font-medium">Transcribed:</span> {new Date(transcriptionResult.transcribedAt).toLocaleString()}
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}