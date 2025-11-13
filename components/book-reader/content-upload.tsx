"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { WebsiteMetadata } from "@/lib/web-content-processor"
import { AlertCircle, ExternalLink, FileText, Globe, Loader2, StickyNote, Upload } from "lucide-react"
import { useState } from "react"
import { useDropzone } from "react-dropzone"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"

interface ContentUploadProps {
    onContentUploaded: (content: {
        id: string
        type: 'file' | 'text' | 'website'
        file?: File
        text: string
        title: string
        url?: string
        metadata?: WebsiteMetadata
        uploadedAt: Date
    }) => void
}

type UploadMode = 'file' | 'text' | 'website'

export function ContentUpload({ onContentUploaded }: ContentUploadProps) {
    const [mode, setMode] = useState<UploadMode>('file')
    const [isProcessing, setIsProcessing] = useState(false)

    // Text mode states
    const [textTitle, setTextTitle] = useState('')
    const [textContent, setTextContent] = useState('')

    // Website mode states
    const [websiteUrl, setWebsiteUrl] = useState('')
    const [websitePreview, setWebsitePreview] = useState<WebsiteMetadata | null>(null)
    const [error, setError] = useState<string | null>(null)

    const processFile = async (file: File) => {
        setIsProcessing(true)
        setError(null)

        try {
            const formData = new FormData()
            formData.append("file", file)

            const response = await fetch("/api/book-reader/upload", {
                method: "POST",
                body: formData,
            })

            const responseText = await response.text()
            let result
            try {
                result = JSON.parse(responseText)
            } catch (parseError) {
                throw new Error(`Server returned invalid JSON: ${responseText.substring(0, 200)}...`)
            }

            if (!response.ok) {
                throw new Error(result.error || "Failed to process file")
            }

            const { text, title } = result

            onContentUploaded({
                id: Date.now().toString(),
                type: 'file',
                file,
                text,
                title: title || file.name.replace(/\.[^/.]+$/, ""),
                uploadedAt: new Date()
            })

            toast.success("File uploaded successfully!")
        } catch (error) {
            console.error("Error processing file:", error)
            const errorMessage = error instanceof Error ? error.message : "Failed to process the file. Please try again."
            setError(errorMessage)
            toast.error(errorMessage)
        } finally {
            setIsProcessing(false)
        }
    }

    const handleTextUpload = () => {
        if (!textTitle.trim() || !textContent.trim()) {
            setError('Please provide both title and content')
            return
        }

        setError(null)

        onContentUploaded({
            id: Date.now().toString(),
            type: 'text',
            text: textContent,
            title: textTitle,
            uploadedAt: new Date()
        })

        setTextTitle('')
        setTextContent('')
        toast.success("Text note added successfully!")
    }

    const validateUrl = (input: string): boolean => {
        try {
            const parsed = new URL(input)
            return ['http:', 'https:'].includes(parsed.protocol)
        } catch {
            return false
        }
    }

    const handleWebsiteExtract = async () => {
        if (!websiteUrl.trim()) {
            setError('Please enter a URL')
            return
        }

        if (!validateUrl(websiteUrl)) {
            setError('Please enter a valid HTTP or HTTPS URL')
            return
        }

        setError(null)
        setIsProcessing(true)

        try {
            const extractResponse = await fetch('/api/web-scraper/extract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: websiteUrl }),
            })

            const extractResult = await extractResponse.json()

            if (!extractResult.success) {
                throw new Error(extractResult.error || 'Failed to extract content')
            }

            setWebsitePreview(extractResult.data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to extract website content')
        } finally {
            setIsProcessing(false)
        }
    }

    const handleWebsiteUpload = () => {
        if (!websitePreview) return

        setError(null)

        onContentUploaded({
            id: Date.now().toString(),
            type: 'website',
            text: websitePreview.content,
            title: websitePreview.title,
            url: websitePreview.url,
            metadata: websitePreview,
            uploadedAt: new Date()
        })

        setWebsiteUrl('')
        setWebsitePreview(null)
        toast.success("Website content added successfully!")
    }

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: {
            "application/pdf": [".pdf"],
            "text/plain": [".txt"],
            "application/msword": [".doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
        },
        maxFiles: 1,
        onDrop: (acceptedFiles) => {
            if (acceptedFiles.length > 0) {
                processFile(acceptedFiles[0])
            }
        }
    })

    return (
        <div className="w-full grid grid-cols-[160px_1fr_160px] gap-20 p-8">
            {/* Left side content */}

            {/* Main content */}
            <div className="w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">Content Library</h1>
                    <p className="text-muted-foreground">
                        Upload files, add text notes, or import website content to start reading with AI assistance
                    </p>
                </div>

                {error && (
                    <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md mb-4">
                        <AlertCircle className="h-4 w-4" />
                        {error}
                    </div>
                )}

                <Tabs value={mode} onValueChange={(value) => setMode(value as UploadMode)} className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="file" className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            File Upload
                        </TabsTrigger>
                        <TabsTrigger value="text" className="flex items-center gap-2">
                            <StickyNote className="h-4 w-4" />
                            Text Note
                        </TabsTrigger>
                        <TabsTrigger value="website" className="flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            Website
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="file" className="mt-6">
                        <div
                            {...getRootProps()}
                            className={`
                            border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors
                            ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"}
                            ${isProcessing ? "pointer-events-none opacity-50" : "hoverder-prr-primary hover:bg-primary/5"}
                        `}
                        >
                            <input {...getInputProps()} />

                            {isProcessing ? (
                                <div className="flex flex-col items-center gap-4">
                                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                    <div>
                                        <p className="text-lg font-medium">Processing your file...</p>
                                        <p className="text-sm text-muted-foreground">This may take a moment</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-4">
                                    {isDragActive ? (
                                        <Upload className="h-12 w-12 text-primary" />
                                    ) : (
                                        <FileText className="h-12 w-12 text-muted-foreground" />
                                    )}

                                    <div>
                                        <p className="text-lg font-medium">
                                            {isDragActive ? "Drop your file here" : "Upload your file"}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Supports PDF, TXT, DOC, and DOCX files
                                        </p>
                                    </div>

                                    <Button variant="outline">
                                        Choose File
                                    </Button>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="text" className="mt-6">
                        <Card className="p-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Title</label>
                                    <Input
                                        placeholder="Enter a title for your note..."
                                        value={textTitle}
                                        onChange={(e) => setTextTitle(e.target.value)}
                                        disabled={isProcessing}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Content</label>
                                    <Textarea
                                        placeholder="Write your text content here..."
                                        value={textContent}
                                        onChange={(e) => setTextContent(e.target.value)}
                                        disabled={isProcessing}
                                        rows={10}
                                        className="resize-none"
                                    />
                                </div>
                                <Button
                                    onClick={handleTextUpload}
                                    disabled={!textTitle.trim() || !textContent.trim() || isProcessing}
                                    className="w-full"
                                >
                                    <StickyNote className="h-4 w-4 mr-2" />
                                    Add Text Note
                                </Button>
                            </div>
                        </Card>
                    </TabsContent>

                    <TabsContent value="website" className="mt-6">
                        <Card className="p-6">
                            <div className="space-y-4">
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Input
                                            type="url"
                                            placeholder="Enter website URL (e.g., https://example.com)"
                                            value={websiteUrl}
                                            onChange={(e) => setWebsiteUrl(e.target.value)}
                                            disabled={isProcessing}
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                    <Button
                                        onClick={handleWebsiteExtract}
                                        disabled={isProcessing || !websiteUrl.trim()}
                                        variant="outline"
                                    >
                                        {isProcessing ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Globe className="h-4 w-4" />
                                        )}
                                        Extract
                                    </Button>
                                </div>

                                {websitePreview && (
                                    <div className="border rounded-lg p-4 bg-gray-50">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2">
                                                    {websitePreview.favicon && (
                                                        <img
                                                            src={websitePreview.favicon}
                                                            alt=""
                                                            className="w-4 h-4 rounded"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none'
                                                            }}
                                                        />
                                                    )}
                                                    <h3 className="font-medium text-sm truncate">{websitePreview.title}</h3>
                                                    <a
                                                        href={websitePreview.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-gray-400 hover:text-gray-600"
                                                    >
                                                        <ExternalLink className="h-3 w-3" />
                                                    </a>
                                                </div>

                                                {websitePreview.description && (
                                                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                        {websitePreview.description}
                                                    </p>
                                                )}

                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <Badge variant="secondary" className="text-xs">
                                                        {websitePreview.wordCount.toLocaleString()} words
                                                    </Badge>
                                                    <span>•</span>
                                                    <span>{new URL(websitePreview.url).hostname}</span>
                                                </div>
                                            </div>

                                            <Button
                                                onClick={handleWebsiteUpload}
                                                disabled={isProcessing}
                                                size="sm"
                                            >
                                                <Globe className="h-3 w-3 mr-1" />
                                                Add Website
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Right side content */}
        </div >
    )
}