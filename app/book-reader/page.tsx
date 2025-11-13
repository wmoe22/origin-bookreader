"use client"

import { BookHeaderSkeleton } from "@/components/book-reader/book-skeleton";
import { Button } from "@/components/ui/button";
import { WebsiteMetadata } from "@/lib/web-content-processor";
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from "lucide-react";
import { useState } from "react";
import { AudioPlayer } from "../../components/book-reader/audio-player";
import { BookChat } from "../../components/book-reader/book-chat";
import { BookLibrary } from "../../components/book-reader/book-library";
import { BookUploadModal } from "../../components/book-reader/book-upload-modal";
import { BookViewer } from "../../components/book-reader/book-viewer";
import { ContentUpload } from "../../components/book-reader/content-upload";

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

export default function BookReaderPage() {
    const [books, setBooks] = useState<BookItem[]>([])
    const [currentBook, setCurrentBook] = useState<BookItem | null>(null)
    const [isReading, setIsReading] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [showUploadModal, setShowUploadModal] = useState(false)
    const [showLibraryPanel, setShowLibraryPanel] = useState(false)
    const [showChatPanel, setShowChatPanel] = useState(true)
    const [isProcessingUpload, setIsProcessingUpload] = useState(false)

    const handleContentUploaded = (contentData: {
        id: string
        type: 'file' | 'text' | 'website'
        file?: File
        text: string
        title: string
        url?: string
        metadata?: WebsiteMetadata
        uploadedAt: Date
    }) => {
        const newBook: BookItem = {
            ...contentData
        }

        setBooks(prev => [newBook, ...prev])
        setCurrentBook(newBook)
        setCurrentPage(1)
        setIsReading(false)
        setShowLibraryPanel(true) // Show library panel when first book is uploaded
        setIsProcessingUpload(false) // Stop processing state
    }

    const handleUploadStart = () => {
        setIsProcessingUpload(true)
        setShowLibraryPanel(true) // Show library panel to display skeleton
    }

    const handleBookSelect = (book: BookItem) => {
        setCurrentBook(book)
        setCurrentPage(1)
        setIsReading(false)
    }

    const handleBookDelete = (bookId: string) => {
        setBooks(prev => prev.filter(book => book.id !== bookId))
        if (currentBook?.id === bookId) {
            setCurrentBook(null)
            setCurrentPage(1)
            setIsReading(false)
        }
    }

    return (
        <>
            <div className="flex flex-1 flex-col ">
                {/* Book Header - Show skeleton during upload or actual header when book exists */}
                {isProcessingUpload ? (
                    <BookHeaderSkeleton />
                ) : currentBook && (
                    <div className="bg-background border rounded-lg p-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Button
                                    onClick={() => setShowLibraryPanel(!showLibraryPanel)}
                                    title={showLibraryPanel ? "Hide Library" : "Show Library"}
                                    variant="outline"
                                    size="icon"
                                >
                                    {showLibraryPanel ? (
                                        <PanelLeftClose className="h-4 w-4" />
                                    ) : (
                                        <PanelLeftOpen className="h-4 w-4" />
                                    )}
                                </Button>

                                <h1 className="text-2xl font-semibold">{currentBook.title}</h1>
                                {isReading && (
                                    <div className="flex items-center gap-2 text-primary text-sm">
                                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                                        Reading aloud
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-4">
                                <AudioPlayer
                                    text={currentBook.text}
                                    isReading={isReading}
                                    onReadingChange={setIsReading}
                                    currentPage={currentPage}
                                />
                                <Button
                                    onClick={() => setShowChatPanel(!showChatPanel)}
                                    title={showChatPanel ? "Hide Chat" : "Show Chat"}
                                    variant="outline"
                                    size="icon"
                                >
                                    {showChatPanel ? (
                                        <PanelRightClose className="h-4 w-4" />
                                    ) : (
                                        <PanelRightOpen className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex flex-1 bg-background rounded-lg border overflow-hidden relative">
                    {/* Toggle button for when no book is selected - only show if there are books */}
                    {!currentBook && books.length > 0 && (
                        <div className={`absolute top-4 ${showLibraryPanel ? 'left-[21rem]' : 'left-4'} z-10 transition-all duration-300`}>
                            <Button
                                onClick={() => setShowLibraryPanel(!showLibraryPanel)}
                                title={showLibraryPanel ? "Hide Library" : "Show Library"}
                                variant="outline"
                                size="icon"
                            >
                                {showLibraryPanel ? (
                                    <PanelLeftClose className="h-4 w-4" />
                                ) : (
                                    <PanelLeftOpen className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    )}

                    {/* Book Library Panel */}
                    <div className={`flex-shrink-0 transition-all duration-300 ease-in-out ${showLibraryPanel ? 'w-80' : 'w-0 overflow-hidden'}`}>
                        <BookLibrary
                            books={books}
                            currentBook={currentBook}
                            onBookSelect={handleBookSelect}
                            onBookDelete={handleBookDelete}
                            onUploadNew={() => setShowUploadModal(true)}
                            onClose={() => setShowLibraryPanel(false)}
                            isVisible={showLibraryPanel}
                        />
                    </div>

                    {/* Main Content Area (Viewer + Chat) */}
                    <div className="flex-1 flex flex-col min-w-0">
                        {!currentBook ? (
                            <div className="flex-1 flex items-center justify-center">
                                <div className="text-center pt-16 max-w-6xl mx-auto px-8">
                                    {books.length > 0 ? (
                                        // Show when files exist but none selected
                                        <div>
                                            <div className="mb-8">
                                                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <PanelLeftOpen className="h-8 w-8 text-muted-foreground" />
                                                </div>
                                                <h2 className="text-xl font-semibold mb-2">Select a file to view</h2>
                                                <p className="text-muted-foreground mb-6">
                                                    You have {books.length} item{books.length !== 1 ? 's' : ''} in your library.
                                                    {!showLibraryPanel ? ' Open the library panel to select one.' : ' Choose one from the library to start reading.'}
                                                </p>
                                            </div>

                                            {!showLibraryPanel && (
                                                <button
                                                    onClick={() => setShowLibraryPanel(true)}
                                                    className="flex items-center gap-2 mx-auto px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                                                >
                                                    <PanelLeftOpen className="h-4 w-4" />
                                                    Open Library ({books.length} item{books.length !== 1 ? 's' : ''})
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        // Show when no files uploaded yet
                                        <ContentUpload onContentUploaded={handleContentUploaded} />
                                    )}
                                </div>
                            </div>
                        ) : (
                            /* Content Area (Viewer + Chat) */
                            <div className="flex-1 flex overflow-hidden">
                                {/* Book Viewer - Takes remaining space */}
                                <div className="flex-1 min-w-0 overflow-y-auto">
                                    <BookViewer
                                        book={currentBook}
                                        currentPage={currentPage}
                                        onPageChange={setCurrentPage}
                                        isReading={isReading}
                                    />
                                </div>

                                {/* Chat Sidebar - Only takes space when visible */}
                                {showChatPanel && (
                                    <div className="w-96 border-l flex-shrink-0 transition-all duration-300 ease-in-out">
                                        <BookChat bookContent={currentBook.text} />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                </div>
                {/* Upload Modal */}
                <BookUploadModal
                    isOpen={showUploadModal}
                    onClose={() => setShowUploadModal(false)}
                    onContentUploaded={handleContentUploaded}
                />
            </div>
        </>
    )
}