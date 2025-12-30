"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useAuthStore } from "@/store/auth-store"
import { createClient } from "@/utils/supabase/client"
import { File, FileText, Link as LinkIcon, Upload, X } from "lucide-react"
import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { toast } from "sonner"

interface UploadBookDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onUploadComplete?: () => void
}

const ACCEPTED_FILE_TYPES = {
    'application/epub+zip': ['.epub'],
    'application/pdf': ['.pdf'],
    'text/plain': ['.txt'],
    'text/html': ['.html'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
}

const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

export function UploadBookDialog({ open, onOpenChange, onUploadComplete }: UploadBookDialogProps) {
    const [activeTab, setActiveTab] = useState("upload")
    const [uploading, setUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const { user } = useAuthStore()
    const supabase = createClient()


    // Upload File Tab
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const file = acceptedFiles[0]
            if (file.size > MAX_FILE_SIZE) {
                toast.error("File size must be less than 20MB")
                return
            }
            setSelectedFile(file)
        }
    }, [])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: ACCEPTED_FILE_TYPES,
        maxFiles: 1,
        disabled: uploading
    })

    const handleFileUpload = async () => {
        if (!selectedFile || !user) {
            toast.error("Please select a file and sign in")
            return
        }

        setUploading(true)
        setUploadProgress(0)

        try {
            const fileExt = selectedFile.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
            const filePath = `books/${user.id}/${fileName}`

            // Simulate progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => Math.min(prev + 10, 90))
            }, 200)

            const { error: uploadError } = await supabase.storage
                .from('books')
                .upload(filePath, selectedFile)

            clearInterval(progressInterval)

            if (uploadError) throw uploadError

            setUploadProgress(95)

            // Process file content if it's PDF/DOCX/TXT
            let processedContent = null;
            let wordCount = 0;
            let totalMinutes = 0;

            if (['PDF', 'DOCX', 'TXT'].includes(fileExt?.toUpperCase() || '')) {
                try {
                    setUploadProgress(96);

                    // Convert file to buffer for processing
                    const arrayBuffer = await selectedFile.arrayBuffer();
                    const buffer = Buffer.from(arrayBuffer);

                    // Process the file content
                    const processResponse = await fetch('/api/books/process-content', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            fileBuffer: Array.from(buffer),
                            fileType: fileExt?.toUpperCase()
                        })
                    });

                    if (processResponse.ok) {
                        const processResult = await processResponse.json();
                        processedContent = processResult.content;
                        wordCount = processResult.wordCount;
                        totalMinutes = processResult.totalMinutes;
                    }
                } catch (processError) {
                    console.warn('Content processing failed, will process later:', processError);
                }
            }

            setUploadProgress(98);

            // Create book record
            const response = await fetch('/api/books', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: selectedFile.name.replace(/\.[^/.]+$/, ""),
                    sourceType: 'UPLOAD',
                    filePath,
                    fileType: fileExt?.toUpperCase(),
                    content: processedContent,
                    wordCount,
                    totalMinutes,
                    processingStatus: processedContent ? 'COMPLETED' : 'PENDING'
                })
            })

            if (!response.ok) throw new Error('Failed to create book record')

            setUploadProgress(100)
            toast.success("Book uploaded successfully!")
            onUploadComplete?.()
            handleClose()
        } catch (error) {
            console.error("Upload error:", error)
            toast.error("Failed to upload book")
        } finally {
            setUploading(false)
            setTimeout(() => setUploadProgress(0), 2000)
        }
    }

    // Paste Link Tab
    const [linkUrl, setLinkUrl] = useState("")
    const [linkLoading, setLinkLoading] = useState(false)

    const handleLinkSubmit = async () => {
        if (!linkUrl || !user) {
            toast.error("Please enter a URL and sign in")
            return
        }

        setLinkLoading(true)
        try {
            const response = await fetch('/api/books/scrape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: linkUrl })
            })

            if (!response.ok) throw new Error('Failed to scrape link')

            toast.success("Link added successfully!")
            onUploadComplete?.()
            handleClose()
        } catch (error) {
            console.error("Link error:", error)
            toast.error("Failed to add link")
        } finally {
            setLinkLoading(false)
        }
    }

    // Write Text Tab
    const [textTitle, setTextTitle] = useState("")
    const [textContent, setTextContent] = useState("")
    const [textLoading, setTextLoading] = useState(false)

    const handleTextSubmit = async () => {
        if (!textTitle || !textContent || !user) {
            toast.error("Please fill in all fields and sign in")
            return
        }

        setTextLoading(true)
        try {
            const response = await fetch('/api/books', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: textTitle,
                    content: textContent,
                    sourceType: 'TEXT',
                })
            })

            if (!response.ok) throw new Error('Failed to create text')

            toast.success("Text added successfully!")
            onUploadComplete?.()
            handleClose()
        } catch (error) {
            console.error("Text error:", error)
            toast.error("Failed to add text")
        } finally {
            setTextLoading(false)
        }
    }

    const handleClose = () => {
        setSelectedFile(null)
        setLinkUrl("")
        setTextTitle("")
        setTextContent("")
        setUploadProgress(0)
        onOpenChange(false)
    }

    const removeFile = () => setSelectedFile(null)
    console.log("user dialog", user)

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Add to Library</DialogTitle>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="upload">
                            <Upload className="h-4 w-4 mr-2" />
                            Upload File
                        </TabsTrigger>
                        <TabsTrigger value="link">
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Paste Link
                        </TabsTrigger>
                        <TabsTrigger value="text">
                            <FileText className="h-4 w-4 mr-2" />
                            Write Text
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="upload" className="space-y-4">
                        {!selectedFile ? (
                            <div
                                {...getRootProps()}
                                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
                                    }`}
                            >
                                <input {...getInputProps()} />
                                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                                <p className="text-lg font-medium mb-2">
                                    {isDragActive ? 'Drop your file here' : 'Upload a book'}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Drag and drop or click to select • EPUB, PDF, TXT, HTML, DOCX • Max 20MB
                                </p>
                                <p className="text-xs text-muted-foreground mt-2">
                                    PDF/DOCX files will be automatically processed to extract text and calculate audio duration
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="border rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                                <File className="w-5 h-5 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{selectedFile.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={removeFile} disabled={uploading}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {uploadProgress > 0 && (
                                        <div className="mt-4">
                                            <div className="flex justify-between text-xs mb-2">
                                                <span>Uploading...</span>
                                                <span>{uploadProgress}%</span>
                                            </div>
                                            <Progress value={uploadProgress} />
                                        </div>
                                    )}
                                </div>

                                <Button onClick={handleFileUpload} disabled={uploading || !user} className="w-full">
                                    {uploading ? 'Uploading...' : 'Upload to Library'}
                                </Button>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="link" className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="link-url">Website URL</Label>
                            <Input
                                id="link-url"
                                type="url"
                                placeholder="https://example.com/article"
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                disabled={linkLoading}
                            />
                            <p className="text-xs text-muted-foreground">
                                We'll scrape and convert the content to an audiobook
                            </p>
                        </div>
                        <Button onClick={handleLinkSubmit} disabled={linkLoading || !user} className="w-full">
                            {linkLoading ? 'Adding...' : 'Add Link'}
                        </Button>
                    </TabsContent>

                    <TabsContent value="text" className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="text-title">Title</Label>
                            <Input
                                id="text-title"
                                placeholder="Enter title"
                                value={textTitle}
                                onChange={(e) => setTextTitle(e.target.value)}
                                disabled={textLoading}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="text-content">Content</Label>
                            <Textarea
                                id="text-content"
                                placeholder="Write or paste your text here..."
                                value={textContent}
                                onChange={(e) => setTextContent(e.target.value)}
                                disabled={textLoading}
                                rows={10}
                                className="resize-none"
                            />
                            <p className="text-xs text-muted-foreground text-right">
                                {textContent.length} characters
                            </p>
                        </div>
                        <Button onClick={handleTextSubmit} disabled={textLoading || !user} className="w-full">
                            {textLoading ? 'Adding...' : 'Add Text'}
                        </Button>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}
