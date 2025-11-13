"use client"

import { AlertCircle, FileSpreadsheet, Loader2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { toast } from 'sonner'

interface FileUploadProps {
    onUploadSuccess: (dataset: any) => void
    onUploadStart: () => void
    compact?: boolean
}

export function FileUpload({ onUploadSuccess, onUploadStart, compact = false }: FileUploadProps) {
    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0]
        if (!file) return

        setIsUploading(true)
        setError(null)
        onUploadStart()

        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/data-chat/upload', {
                method: 'POST',
                body: formData,
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Upload failed')
            }

            if (result.success) {
                toast.success(`Successfully processed ${file.name}`)
                onUploadSuccess(result.dataset)
                // Don't reset isUploading here since we're redirecting
                return
            } else {
                throw new Error(result.error || 'Upload failed')
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Upload failed'
            setError(errorMessage)
            toast.error(errorMessage)
            console.error('Upload error:', error)
        } finally {
            setIsUploading(false)
        }
    }, [onUploadSuccess, onUploadStart])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/csv': ['.csv'],
            'application/vnd.ms-excel': ['.xls'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
        },
        maxFiles: 1,
        maxSize: 10 * 1024 * 1024, // 10MB
        disabled: isUploading
    })

    if (compact) {
        return (
            <div className="w-full">
                <div
                    {...getRootProps()}
                    className={`
                        border-2 border-dashed rounded-lg px-4 py-3 cursor-pointer transition-colors
                        ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
                        ${isUploading ? 'cursor-not-allowed opacity-50' : 'hover:border-primary hover:bg-primary/5'}
                    `}
                >
                    <input {...getInputProps()} />
                    <div className="flex items-center gap-3">
                        {isUploading ? (
                            <Loader2 className="h-5 w-5 text-primary animate-spin" />
                        ) : (
                            <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">
                                {isUploading ? 'Processing...' : 'Upload new dataset'}
                            </p>
                            {!isUploading && (
                                <p className="text-xs text-muted-foreground">
                                    CSV, Excel files (max 10MB)
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                {error && (
                    <div className="mt-2 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs">
                        <div className="flex items-center gap-1 text-destructive">
                            <AlertCircle className="h-3 w-3" />
                            <span>{error}</span>
                        </div>
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className="w-full">
            <div
                {...getRootProps()}
                className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
          ${isUploading ? 'cursor-not-allowed opacity-50' : 'hover:border-primary hover:bg-primary/5'}
        `}
            >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center gap-4">
                    {isUploading ? (
                        <Loader2 className="h-12 w-12 text-primary animate-spin" />
                    ) : (
                        <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
                    )}

                    <div className="space-y-2">
                        <h3 className="text-lg font-semibold">
                            {isUploading ? 'Processing your file...' : 'Upload your data file'}
                        </h3>

                        {!isUploading && (
                            <div className="text-sm text-muted-foreground space-y-1">
                                <p>
                                    {isDragActive
                                        ? 'Drop your file here'
                                        : 'Drag & drop a CSV or Excel file here, or click to browse'
                                    }
                                </p>
                                <p>Supported formats: .csv, .xlsx, .xls (max 10MB)</p>
                            </div>
                        )}

                        {isUploading && (
                            <p className="text-sm text-muted-foreground">
                                Analyzing data structure and generating insights...
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {error && (
                <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <div className="flex items-center gap-2 text-destructive">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">Upload Error</span>
                    </div>
                    <p className="text-sm text-destructive/80 mt-1">{error}</p>
                </div>
            )}
        </div>
    )
}