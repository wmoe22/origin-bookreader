"use client"

import { WebsiteMetadata } from "@/lib/web-content-processor"
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"

interface BookViewerProps {
    book: {
        id: string
        type: 'file' | 'text' | 'website'
        file?: File
        text: string
        title: string
        url?: string
        metadata?: WebsiteMetadata
        uploadedAt: Date
    }
    currentPage: number
    onPageChange: (page: number) => void
    isReading?: boolean
}

export function BookViewer({ book, currentPage, onPageChange, isReading = false }: BookViewerProps) {
    const [pages, setPages] = useState<string[]>([])
    const [totalPages, setTotalPages] = useState(0)

    useEffect(() => {
        // Format and split text into pages with proper paragraphs and headers
        const formatText = (text: string) => {
            // Split by double line breaks to identify paragraphs
            let paragraphs = text.split(/\n\s*\n/).filter(p => p.trim())

            // Format each paragraph
            paragraphs = paragraphs.map(paragraph => {
                const trimmed = paragraph.trim()

                // Check if it's a header (short line, often capitalized or with special formatting)
                if (trimmed.length < 100 &&
                    (trimmed === trimmed.toUpperCase() ||
                        /^(Chapter|CHAPTER|Section|SECTION|\d+\.|\w+:)/.test(trimmed) ||
                        trimmed.split(' ').length <= 8)) {
                    return `<h3 class="text-lg font-bold mt-6 mb-3 text-primary">${trimmed}</h3>`
                }

                // Regular paragraph
                return `<p class="mb-4 leading-relaxed">${trimmed}</p>`
            })

            return paragraphs.join('')
        }

        const formattedText = formatText(book.text)

        // Split formatted text into pages (approximately 2000 characters per page for better readability)
        const charsPerPage = 2000
        const pageArray: string[] = []

        if (formattedText.length <= charsPerPage) {
            pageArray.push(formattedText)
        } else {
            let currentPos = 0
            while (currentPos < formattedText.length) {
                let endPos = currentPos + charsPerPage

                // Try to break at a paragraph boundary
                if (endPos < formattedText.length) {
                    const nextParagraphStart = formattedText.indexOf('<p class=', endPos)
                    const nextHeaderStart = formattedText.indexOf('<h3 class=', endPos)

                    let breakPoint = Math.min(
                        nextParagraphStart === -1 ? Infinity : nextParagraphStart,
                        nextHeaderStart === -1 ? Infinity : nextHeaderStart
                    )

                    if (breakPoint !== Infinity && breakPoint - currentPos < charsPerPage * 1.5) {
                        endPos = breakPoint
                    }
                }

                pageArray.push(formattedText.slice(currentPos, endPos))
                currentPos = endPos
            }
        }

        setPages(pageArray)
        setTotalPages(pageArray.length)

        if (currentPage > pageArray.length) {
            onPageChange(1)
        }
    }, [book.text, currentPage, onPageChange])

    const goToPreviousPage = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1)
        }
    }

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1)
        }
    }

    if (pages.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">Loading book content...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="h-full w-full flex flex-col">
            {/* Page Content */}
            <div className="flex-1 overflow-auto p-4">
                <div className="w-full h-full">
                    <div className={`shadow-sm border rounded-lg p-6 md:p-8 h-full w-full relative transition-all duration-500 ${isReading
                        ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 ring-2 ring-blue-200 dark:ring-blue-800'
                        : 'bg-white dark:bg-zinc-800'
                        }`}>
                        {/* Reading Indicator */}
                        {isReading && (
                            <div className="absolute top-4 right-4 flex items-center gap-2 bg-blue-500/90 text-white px-3 py-1.5 rounded-full text-xs font-medium shadow-lg">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                AI Reading
                            </div>
                        )}

                        <div className="prose prose-gray dark:prose-invert max-w-none h-full">
                            <div
                                className={`font-sans text-sm md:text-base leading-relaxed transition-all duration-500 h-full overflow-auto ${isReading
                                    ? 'text-blue-900 dark:text-blue-100'
                                    : 'text-gray-900 dark:text-gray-100'
                                    }`}
                                style={{
                                    scrollbarWidth: 'thin',
                                    scrollbarColor: 'rgb(156 163 175) transparent'
                                }}
                                dangerouslySetInnerHTML={{ __html: pages[currentPage - 1] || '' }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between p-4 border-t bg-background flex-shrink-0">
                <Button
                    variant="outline"
                    onClick={goToPreviousPage}
                    disabled={currentPage <= 1}
                    className="flex items-center gap-2"
                >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous</span>
                </Button>

                <div className="flex items-center gap-2 md:gap-4">
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                        Page {currentPage} of {totalPages}
                    </span>

                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            min={1}
                            max={totalPages}
                            value={currentPage}
                            onChange={(e) => {
                                const page = parseInt(e.target.value)
                                if (page >= 1 && page <= totalPages) {
                                    onPageChange(page)
                                }
                            }}
                            className="w-16 text-sm text-center"
                        />
                    </div>
                </div>

                <Button
                    variant="outline"
                    onClick={goToNextPage}
                    disabled={currentPage >= totalPages}
                    className="flex items-center gap-2"
                >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}