'use client'

import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth-store"
import { createClient } from "@/utils/supabase/client"
import { Upload, X } from "lucide-react"
import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { toast } from "sonner"

interface FileUploadProps {
    onUploadComplete?: (file: any) => void
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
    const [uploading, setUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const { user } = useAuthStore()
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
        if (!selectedFile) {
            toast.error('Please select a file to upload')
            return
        }

        if (!user) {
            toast.error('Please sign in to upload files')
            return
        }

        setUploading(true)
        setUploadProgress(0)

        try {
            // Check if user is authenticated
            const { data: { session }, error: sessionError } = await supabase.auth.getSession()
            if (sessionError || !session) {
                throw new Error('Authentication required. Please sign in.')
            }

            const fileExt = selectedFile.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
            // Include user ID in the file path for better organization and security
            const filePath = `uploads/${user.id}/${fileName}`

            // Simulate upload progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => {
                    if (prev >= 90) {
                        clearInterval(progressInterval)
                        return prev
                    }
                    return prev + 10
                })
            }, 200)

            const { data, error } = await supabase.storage
                .from('audio-files')
                .upload(filePath, selectedFile, {
                    cacheControl: '3600',
                    upsert: false
                })

            clearInterval(progressInterval)

            if (error) {
                console.error('Storage upload error:', error)
                if (error.message.includes('row-level security')) {
                    throw new Error('Access denied. Please check your permissions.')
                }
                throw error
            }

            setUploadProgress(95)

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
                uploadedAt: new Date().toISOString(),
                userId: user.id
            }

            setUploadProgress(100)
            onUploadComplete?.(fileData)
            setSelectedFile(null)
            toast.success('File uploaded successfully!')

        } catch (error) {
            console.error('Upload error:', error)
            const errorMessage = error instanceof Error ? error.message : 'Failed to upload file'
            toast.error(errorMessage)
        } finally {
            setUploading(false)
            setTimeout(() => setUploadProgress(0), 2000)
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
                            <div className="w-10 h-10 bg-primary/10 border border-zinc-600 rounded-lg flex items-center justify-center">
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
                            variant="outline"
                            size="icon"
                            onClick={removeFile}
                            disabled={uploading}
                        >
                            <X />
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
                        disabled={uploading || !user}
                        className="w-full"
                    >
                        {uploading ? 'Uploading...' : !user ? 'Sign in to Upload' : 'Upload File'}
                    </Button>

                    {!user && (
                        <p className="text-xs text-muted-foreground text-center mt-2">
                            Please sign in to upload files
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}