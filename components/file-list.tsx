'use client'

import { Button } from "@/components/ui/button"
import { createClient } from "@/utils/supabase/client"
import { FileAudio, FileVideo, Trash2 } from "lucide-react"
import { useState } from "react"

interface FileItem {
    id: string
    name: string
    size: number
    type: string
    url: string
    path: string
    uploadedAt: string
}

interface FileListProps {
    files: FileItem[]
    onFileDelete?: (fileId: string) => void
    onFileSelect?: (file: FileItem) => void
    selectedFileId?: string
}

export function FileList({ files, onFileDelete, onFileSelect, selectedFileId }: FileListProps) {
    const [deletingFiles, setDeletingFiles] = useState<Set<string>>(new Set())
    const supabase = createClient()

    const deleteFile = async (file: FileItem) => {
        setDeletingFiles(prev => new Set(prev).add(file.id))

        try {
            const { error } = await supabase.storage
                .from('audio-files')
                .remove([file.path])

            if (error) {
                throw error
            }

            onFileDelete?.(file.id)
        } catch (error) {
            console.error('Delete error:', error)
        } finally {
            setDeletingFiles(prev => {
                const newSet = new Set(prev)
                newSet.delete(file.id)
                return newSet
            })
        }
    }

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const getFileIcon = (type: string) => {
        if (type.startsWith('audio/')) {
            return <FileAudio className="w-4 h-4 text-blue-500" />
        }
        if (type.startsWith('video/')) {
            return <FileVideo className="w-4 h-4 text-purple-500" />
        }
        return <FileAudio className="w-4 h-4 text-gray-500" />
    }

    if (files.length === 0) {
        return (
            <div className="text-center py-8">
                <FileAudio className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-sm text-muted-foreground">No files uploaded yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                    Upload your first audio or video file to get started
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium">Uploaded Files</h3>
                <span className="text-xs text-muted-foreground">{files.length} files</span>
            </div>

            <div className="space-y-2 max-h-[calc(100vh-16rem)] overflow-y-auto">
                {files.map((file) => (
                    <div
                        key={file.id}
                        className={`group border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer ${selectedFileId === file.id ? 'border-primary bg-primary/5' : ''
                            }`}
                        onClick={() => onFileSelect?.(file)}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2 min-w-0 flex-1">
                                <div className="mt-0.5">
                                    {getFileIcon(file.type)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium truncate" title={file.name}>
                                        {file.name}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs text-muted-foreground">
                                            {formatFileSize(file.size)}
                                        </span>
                                        <span className="text-xs text-muted-foreground">•</span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDate(file.uploadedAt)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                variant="ghost"
                                size="sm"
                                className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    deleteFile(file)
                                }}
                                disabled={deletingFiles.has(file.id)}
                            >
                                <Trash2 className="w-3 h-3 text-destructive" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}