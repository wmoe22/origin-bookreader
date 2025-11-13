"use client"

import { WebsiteMetadata } from "@/lib/web-content-processor"
import { X } from "lucide-react"
import { ContentUpload } from "./content-upload"

interface BookUploadModalProps {
    isOpen: boolean
    onClose: () => void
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

export function BookUploadModal({ isOpen, onClose, onContentUploaded }: BookUploadModalProps) {
    const handleContentUploaded = (content: {
        id: string
        type: 'file' | 'text' | 'website'
        file?: File
        text: string
        title: string
        url?: string
        metadata?: WebsiteMetadata
        uploadedAt: Date
    }) => {
        onContentUploaded(content)
        onClose()
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg shadow-lg w-full max-w-2xl mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-xl font-semibold">Add New Content</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-accent rounded-md transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-0">
                    <ContentUpload onContentUploaded={handleContentUploaded} />
                </div>
            </div>
        </div>
    )
}