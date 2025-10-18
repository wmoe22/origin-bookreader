'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useAuthStore } from '@/store/auth-store'
import { useCreditsStore } from '@/store/credits-store'
import { useTranscriptionStore } from '@/store/transcription-store'
import { createClient } from '@/utils/supabase/client'
import { Coins, FileAudio, Play, Upload } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { toast } from 'sonner'

export function UploadSection() {
    const { user } = useAuthStore()
    const supabase = createClient();
    const { getTotalAvailableCredits } = useCreditsStore()
    const { uploadProgress, setUploadProgress, addTranscription } = useTranscriptionStore()
    const [uploading, setUploading] = useState(false)

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (!user) return

        const file = acceptedFiles[0]
        if (!file) return

        const totalCredits = getTotalAvailableCredits()
        if (totalCredits < 1) {
            toast.error('Insufficient credits. Watch an ad to earn more!')
            return
        }

        setUploading(true)
        setUploadProgress(0)

        try {
            // Upload file to Supabase Storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${user.id}/${Date.now()}.${fileExt}`

            // Simulate upload progress
            const uploadInterval = setInterval(() => {
                setUploadProgress((prev: any) => {
                    if (prev >= 90) {
                        clearInterval(uploadInterval)
                        return 90
                    }
                    return prev + 10
                })
            }, 200)

            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('audio-files')
                .upload(fileName, file)

            clearInterval(uploadInterval)
            setUploadProgress(100)

            if (uploadError) throw uploadError

            // Create transcription record
            const response = await fetch('/api/transcriptions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    filename: file.name,
                    fileUrl: uploadData.path,
                    creditsUsed: 1,
                }),
            })

            if (!response.ok) throw new Error('Failed to create transcription')

            const transcription = await response.json()
            addTranscription(transcription)

            toast.success('File uploaded! Transcription started.')

        } catch (error) {
            console.error('Upload error:', error)
            toast.error('Failed to upload file')
        } finally {
            setUploading(false)
            setUploadProgress(0)
        }
    }, [user, getTotalAvailableCredits, setUploadProgress, addTranscription])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'audio/*': ['.mp3', '.wav', '.m4a', '.ogg'],
            'video/*': ['.mp4', '.mov', '.avi', '.mkv']
        },
        maxFiles: 1,
        disabled: uploading
    })

    const totalCredits = getTotalAvailableCredits()

    return (
        <section className="py-20 px-4">
            <div className="container mx-auto max-w-2xl">
                <div className="text-center mb-8">
                    <Badge variant="secondary" className="mb-4">
                        <Coins className="h-4 w-4 mr-1" />
                        {totalCredits} credits available
                    </Badge>
                    <h2 className="text-3xl font-bold mb-4">Upload Your Audio</h2>
                    <p className="text-muted-foreground">
                        Drag and drop your audio or video file to start transcription
                    </p>
                </div>

                <Card>
                    <CardContent className="p-8">
                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive
                                ? 'border-primary bg-primary/5'
                                : 'border-muted-foreground/25 hover:border-primary/50'
                                } ${uploading ? 'pointer-events-none opacity-50' : ''}`}
                        >
                            <input {...getInputProps()} />

                            {uploading ? (
                                <div className="space-y-4">
                                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                        <Upload className="h-6 w-6 text-primary animate-pulse" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-medium mb-2">Uploading...</p>
                                        <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
                                        <p className="text-sm text-muted-foreground mt-2">
                                            {Math.round(uploadProgress)}% complete
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                        <FileAudio className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-medium mb-2">
                                            {isDragActive ? 'Drop your file here' : 'Drop your audio/video file here'}
                                        </p>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Supports MP3, WAV, M4A, OGG, MP4, MOV, AVI, MKV
                                        </p>
                                        <Button variant="outline">
                                            Choose File
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {totalCredits === 0 && (
                    <Card className="mt-6 border-orange-200 bg-orange-50">
                        <CardHeader>
                            <CardTitle className="text-orange-800">No Credits Available</CardTitle>
                            <CardDescription className="text-orange-600">
                                Watch an ad to earn credits and continue transcribing
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full">
                                <Play className="h-4 w-4 mr-2" />
                                Watch Ad for Credits
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </section>
    )
}