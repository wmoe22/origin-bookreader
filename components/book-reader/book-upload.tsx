"use client"

import { FileText, Loader2, Upload } from "lucide-react"
import { useState } from "react"
import { useDropzone } from "react-dropzone"
import { toast } from "sonner"

interface BookUploadProps {
    onBookUploaded: (book: { file: File; text: string; title: string }) => void
}

export function BookUpload({ onBookUploaded }: BookUploadProps) {
    const [isProcessing, setIsProcessing] = useState(false)

    const processFile = async (file: File) => {
        setIsProcessing(true)

        try {
            const formData = new FormData()
            formData.append("file", file)

            const response = await fetch("/api/book-reader/upload", {
                method: "POST",
                body: formData,
            })

            console.log("Response status:", response.status)
            console.log("Response headers:", response.headers)

            const responseText = await response.text()
            console.log("Response text:", responseText)

            let result
            try {
                result = JSON.parse(responseText)
            } catch (parseError) {
                console.error("Failed to parse JSON:", parseError)
                throw new Error(`Server returned invalid JSON: ${responseText.substring(0, 200)}...`)
            }

            if (!response.ok) {
                throw new Error(result.error || "Failed to process file")
            }

            const { text, title } = result

            onBookUploaded({
                file,
                text,
                title: title || file.name.replace(/\.[^/.]+$/, "")
            })

            toast.success("Book uploaded successfully!")
        } catch (error) {
            console.error("Error processing file:", error)
            const errorMessage = error instanceof Error ? error.message : "Failed to process the file. Please try again."
            toast.error(errorMessage)
        } finally {
            setIsProcessing(false)
        }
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
        <div className="w-full max-w-2xl mx-auto p-8">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-2">Book Reader</h1>
                <p className="text-muted-foreground">
                    Upload a PDF or document to start reading with AI voice and chat assistance
                </p>
            </div>

            <div
                {...getRootProps()}
                className={`
          border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors
          ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"}
          ${isProcessing ? "pointer-events-none opacity-50" : "hover:border-primary hover:bg-primary/5"}
        `}
            >
                <input {...getInputProps()} />

                {isProcessing ? (
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        <div>
                            <p className="text-lg font-medium">Processing your book...</p>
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
                                {isDragActive ? "Drop your book here" : "Upload your book"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Supports PDF, TXT, DOC, and DOCX files
                            </p>
                        </div>

                        <button className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                            Choose File
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}