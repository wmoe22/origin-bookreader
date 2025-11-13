"use client"

import { Button } from "@/components/ui/button"
import { WebsiteMetadata } from "@/lib/web-content-processor"
import { BookOpen, FileText, Globe, StickyNote, Trash2, Upload } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Separator } from "../ui/separator"

interface BookItem {
    id: string
    type: 'file' | 'text' | 'website'
    file?: File
    text: string
    title: string
    url?: string
    metadata?: WebsiteMetadata
    uploadedAt: Date
}

interface BookLibraryProps {
    books: BookItem[]
    currentBook: BookItem | null
    onBookSelect: (book: BookItem) => void
    onBookDelete: (bookId: string) => void
    onUploadNew: () => void
    onClose?: () => void
    isVisible?: boolean
}

export function BookLibrary({
    books,
    currentBook,
    onBookSelect,
    onBookDelete,
    onUploadNew,
    onClose,
    isVisible = true
}: BookLibraryProps) {
    const [hoveredBook, setHoveredBook] = useState<string | null>(null)

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const getContentIcon = (book: BookItem) => {
        switch (book.type) {
            case 'file':
                return <FileText className="h-4 w-4" />
            case 'text':
                return <StickyNote className="h-4 w-4" />
            case 'website':
                return <Globe className="h-4 w-4" />
            default:
                return <FileText className="h-4 w-4" />
        }
    }

    const getContentInfo = (book: BookItem) => {
        switch (book.type) {
            case 'file':
                return book.file ? formatFileSize(book.file.size) : 'Unknown size'
            case 'text':
                return `${book.text.length} characters`
            case 'website':
                return book.metadata ? `${book.metadata.wordCount.toLocaleString()} words` : 'Website content'
            default:
                return 'Content'
        }
    }

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const handleDelete = (e: React.MouseEvent, bookId: string) => {
        e.stopPropagation()
        onBookDelete(bookId)
        toast.success("Book removed from library")
    }

    return (
        <div className="h-full flex flex-col bg-background border-r">
            {/* Centered red content */}
            <Separator orientation="horizontal" />

            {/* Header with Upload Button - Only show when visible */}
            {isVisible && (
                <div className="p-3 border-b space-y-3">
                    {books.length > 0 && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-muted-foreground">
                                Your Library
                            </span>
                            <span className="text-xs bg-muted px-2 py-1 rounded-full">
                                {books.length} item{books.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                    )}
                    <Button
                        onClick={onUploadNew}
                        className="w-full"
                        size="default"
                        variant={"outline"}
                    >
                        <Upload className="h-4 w-4 mr-2" />
                        Add New Content
                    </Button>
                </div>
            )}

            {/* Book List */}
            <div className="flex-1 overflow-auto">
                {books.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                        <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                            <BookOpen className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="font-medium mb-2">Your Library is Empty</h3>
                        <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                            Upload files, add text notes, or import website content to build your personal library
                        </p>
                        <Button onClick={onUploadNew} variant="default" size="sm" className="shadow-sm">
                            <Upload className="h-4 w-4 mr-2" />
                            Add Your First Item
                        </Button>
                    </div>
                ) : (
                    <div className="p-2 space-y-2">
                        {books.map((book) => (
                            <div
                                key={book.id}
                                onClick={() => onBookSelect(book)}
                                onMouseEnter={() => setHoveredBook(book.id)}
                                onMouseLeave={() => setHoveredBook(null)}
                                className={`
                  p-3 rounded-lg cursor-pointer transition-all duration-200 group relative
                  ${currentBook?.id === book.id
                                        ? 'bg-primary/10 border border-primary/30 shadow-sm ring-1 ring-primary/20'
                                        : 'hover:bg-accent border border-transparent hover:shadow-sm'
                                    }
                `}
                            >
                                {/* Selected indicator */}
                                {currentBook?.id === book.id && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                                )}
                                <div className="flex items-start gap-3">
                                    <div className={`
                    flex-shrink-0 w-8 h-8 rounded-md flex items-center justify-center transition-all duration-200
                    ${currentBook?.id === book.id
                                            ? 'bg-primary text-primary-foreground shadow-sm scale-105'
                                            : 'bg-muted group-hover:bg-muted/80'
                                        }
                  `}>
                                        {getContentIcon(book)}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between">
                                            <h3 className={`
                        font-medium text-sm truncate transition-colors duration-200
                        ${currentBook?.id === book.id ? 'text-primary font-semibold' : 'group-hover:text-foreground'}
                      `}>
                                                {book.title}
                                            </h3>

                                            {hoveredBook === book.id && (
                                                <button
                                                    onClick={(e) => handleDelete(e, book.id)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 hover:text-destructive rounded"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </button>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${book.type === 'file' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                                                book.type === 'text' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' :
                                                    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                                                }`}>
                                                {book.type === 'file' ? 'File' : book.type === 'text' ? 'Note' : 'Web'}
                                            </span>
                                            <span>{getContentInfo(book)}</span>
                                            <span>•</span>
                                            <span>{formatDate(book.uploadedAt)}</span>
                                        </div>

                                        {book.type === 'website' && book.url && (
                                            <div className="mt-1 text-xs text-muted-foreground truncate">
                                                {new URL(book.url).hostname}
                                            </div>
                                        )}


                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}