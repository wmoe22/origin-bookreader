'use client'

import { Button } from "@/components/ui/button"
import { createClient } from "@/utils/supabase/client"
import { Upload, X } from "lucide-react"
import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"

interface FileUploadProps {
    onUploadComplete?: (file: any) => void
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const supabase = createClient()

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setSelectedFile(acceptedFiles[0])
        }
    }, [])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'audio/*': ['.mp3', '.wav', '.m4a', '.aac', '.ogg'],
            'video/*': ['.mp4', '.mov', '.avi', '.mkv']
        },
        maxFiles: 1
    })

    const uploadFile = async () => {
        if (!selectedFile) return

        setUploading(true)
        setUploadProgress(0)

        try {
            const fileExt = selectedFile.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
            const filePath = `uploads/${fileName}`

            const { data, error } = await supabase.storage
                .from('audio-files')
                .upload(filePath, selectedFile, {
                    cacheControl: '3600',
                    upsert: false
                })

            if (error) {
                throw error
            }

            // Get the public URL
            const { data: { publicUrl } } = supabase.storage
                .from('audio-files')
                .getPublicUrl(filePath)

            const fileData = {
                id: data.path,
                name: selectedFile.name,
                size: selectedFile.size,
                type: selectedFile.type,
                url: publicUrl,
                path: filePath,
                uploadedAt: new Date().toISOString()
            }

            onUploadComplete?.(fileData)
            setSelectedFile(null)
            setUploadProgress(100)
        } catch (error) {
            console.error('Upload error:', error)
        } finally {
            setUploading(false)
            setTimeout(() => setUploadProgress(0), 1000)
        }
    }

    const removeFile = () => {
        setSelectedFile(null)
    }

    return (
        <div className="space-y-4">
            {!selectedFile ? (
                <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive
                            ? 'border-primary bg-primary/5'
                            : 'border-muted-foreground/25 hover:border-primary/50'
                        }`}
                >
                    <input {...getInputProps()} />
                    <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium mb-2">
                        {isDragActive ? 'Drop your file here' : 'Upload audio or video file'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Drag and drop or click to select • MP3, WAV, MP4, MOV supported
                    </p>
                </div>
            ) : (
                <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                <Upload className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="font-medium text-sm">{selectedFile.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={removeFile}
                            disabled={uploading}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>

                    {uploadProgress > 0 && (
                        <div className="mb-3">
                            <div className="flex justify-between text-xs mb-1">
                                <span>Uploading...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                                <div
                                    className="bg-primary h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <Button
                        onClick={uploadFile}
                        disabled={uploading}
                        className="w-full"
                    >
                        {uploading ? 'Uploading...' : 'Upload File'}
                    </Button>
                </div>
            )}
        </div>
    )
}