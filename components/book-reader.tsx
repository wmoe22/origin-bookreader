'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useTTSStreaming } from '@/hooks/use-tts-streaming';
import { useVoiceStore } from '@/store/voice-store';
import { ChevronLeft, ChevronRight, Loader2, Pause, Play, Settings, SkipBack, SkipForward } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { VoiceSelector } from './voice-selector';

interface Book {
    id: string;
    title: string;
    content: string;
    wordCount: number;
    totalMinutes: number;
}

interface ChunkMetadata {
    index: number;
    wordCount: number;
    estimatedDuration: number;
    startIndex: number;
    endIndex: number;
    preview: string;
}

interface BookReaderProps {
    bookId: string;
}

const WORDS_PER_PAGE = 500;

export function BookReader({ bookId }: BookReaderProps) {
    const [book, setBook] = useState<Book | null>(null);
    const [chunks, setChunks] = useState<ChunkMetadata[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [pages, setPages] = useState<string[]>([]);
    const [voiceDialogOpen, setVoiceDialogOpen] = useState(false);

    const { selectedVoice, setSelectedVoice, playbackRate, setPlaybackRate } = useVoiceStore();

    // Fetch book and chunks
    useEffect(() => {
        async function fetchData() {
            try {
                const [bookRes, chunksRes, positionRes] = await Promise.all([
                    fetch(`/api/books/${bookId}`),
                    fetch(`/api/books/${bookId}/tts`, { method: 'POST' }),
                    fetch(`/api/books/${bookId}/position`)
                ]);

                if (bookRes.ok) {
                    const bookData = await bookRes.json();
                    setBook(bookData);

                    // Paginate content
                    const words = bookData.content?.split(/\s+/) || [];
                    const paginatedPages: string[] = [];
                    for (let i = 0; i < words.length; i += WORDS_PER_PAGE) {
                        paginatedPages.push(words.slice(i, i + WORDS_PER_PAGE).join(' '));
                    }
                    setPages(paginatedPages);
                }

                if (chunksRes.ok) {
                    const chunksData = await chunksRes.json();
                    setChunks(chunksData.chunks || []);
                }

                if (positionRes.ok) {
                    const position = await positionRes.json();
                    if (position.chunkIndex > 0) {
                        const chunkStartWord = chunks[position.chunkIndex]?.startIndex || 0;
                        setCurrentPage(Math.floor(chunkStartWord / WORDS_PER_PAGE));
                    }
                }
            } catch (error) {
                console.error('Failed to fetch book:', error);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [bookId]);

    const handleChunkChange = useCallback((chunkIndex: number) => {
        if (chunks[chunkIndex]) {
            const wordIndex = chunks.slice(0, chunkIndex).reduce((acc, c) => acc + c.wordCount, 0);
            const page = Math.floor(wordIndex / WORDS_PER_PAGE);
            setCurrentPage(page);
        }
    }, [chunks]);

    const lastSaveRef = useRef<{ chunkIndex: number; time: number }>({ chunkIndex: 0, time: 0 });

    const handlePositionChange = useCallback(async (chunkIndex: number, seconds: number) => {
        const now = Date.now();
        const timeSinceLastSave = now - lastSaveRef.current.time;
        const chunkChanged = chunkIndex !== lastSaveRef.current.chunkIndex;

        if (chunkChanged || timeSinceLastSave >= 10000) {
            lastSaveRef.current = { chunkIndex, time: now };

            fetch(`/api/books/${bookId}/position`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chunkIndex, secondsInChunk: seconds })
            }).catch(err => console.error('Failed to save position:', err));
        }
    }, [bookId]);

    const {
        isPlaying,
        isLoading: audioLoading,
        currentChunk,
        currentTime,
        duration,
        error,
        togglePlay,
        seekToChunk,
        changePlaybackRate
    } = useTTSStreaming({
        bookId,
        chunks,
        selectedVoice,
        playbackRate,
        onChunkChange: handleChunkChange,
        onPositionChange: handlePositionChange
    });

    const handleTextClick = useCallback((wordIndex: number) => {
        let totalWords = 0;
        for (let i = 0; i < chunks.length; i++) {
            totalWords += chunks[i].wordCount;
            if (wordIndex < totalWords) {
                seekToChunk(i);
                return;
            }
        }
    }, [chunks, seekToChunk]);

    if (loading) {
        return (
            <div className="p-6 space-y-4">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-16 w-full" />
            </div>
        );
    }

    if (!book || !book.content) {
        return (
            <div className="p-6 text-center">
                <p className="text-muted-foreground">Book not found or content not available</p>
            </div>
        );
    }

    const totalPages = pages.length;
    const currentPageWords = pages[currentPage]?.split(/\s+/) || [];
    const pageStartWordIndex = currentPage * WORDS_PER_PAGE;

    // Calculate which words should be highlighted on current page
    let highlightStart = -1;
    let highlightEnd = -1;
    if (chunks[currentChunk] && isPlaying) {
        let wordsBefore = 0;
        for (let i = 0; i < currentChunk; i++) {
            wordsBefore += chunks[i].wordCount;
        }
        const chunkStartWord = wordsBefore;
        const chunkEndWord = chunkStartWord + chunks[currentChunk].wordCount;

        // Check if current chunk overlaps with current page
        const pageEndWordIndex = pageStartWordIndex + WORDS_PER_PAGE;
        if (chunkStartWord < pageEndWordIndex && chunkEndWord > pageStartWordIndex) {
            highlightStart = Math.max(0, chunkStartWord - pageStartWordIndex);
            highlightEnd = Math.min(WORDS_PER_PAGE, chunkEndWord - pageStartWordIndex);
        }
    }

    return (
        <div className="flex flex-col h-[calc(100vh-80px)]">
            <div className="p-4 border-b">
                <h1 className="text-xl font-semibold">{book.title}</h1>
                <p className="text-sm text-muted-foreground">
                    {book.wordCount?.toLocaleString()} words • {book.totalMinutes} min read
                </p>
            </div>

            <div className="flex-1 overflow-auto p-6">
                <Card className="p-8 max-w-4xl mx-auto">
                    <article
                        className="prose prose-base dark:prose-invert max-w-none prose-headings:font-bold prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-p:leading-relaxed prose-li:my-1 prose-table:w-full prose-th:border prose-th:p-2 prose-td:border prose-td:p-2"
                        onClick={(e) => {
                            const target = e.target as HTMLElement;
                            const text = target.textContent || '';
                            if (text.trim()) {
                                const wordIndex = currentPageWords.findIndex(w => text.includes(w));
                                if (wordIndex >= 0) {
                                    handleTextClick(pageStartWordIndex + wordIndex);
                                }
                            }
                        }}
                    >
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                h1: ({ children }) => <h1 className="mt-8 mb-4">{children}</h1>,
                                h2: ({ children }) => <h2 className="mt-6 mb-3">{children}</h2>,
                                h3: ({ children }) => <h3 className="mt-5 mb-2">{children}</h3>,
                                p: ({ children }) => {
                                    const text = String(children);
                                    const words = text.split(/\s+/);

                                    // Find where this paragraph starts in the page
                                    let paragraphStartIndex = -1;
                                    const pageText = pages[currentPage];
                                    if (pageText && text.trim()) {
                                        const pageWords = pageText.split(/\s+/);
                                        for (let i = 0; i <= pageWords.length - words.length; i++) {
                                            if (pageWords.slice(i, i + words.length).join(' ').includes(text.trim())) {
                                                paragraphStartIndex = i;
                                                break;
                                            }
                                        }
                                    }

                                    const shouldHighlight = paragraphStartIndex >= 0 &&
                                        highlightStart >= 0 &&
                                        paragraphStartIndex < highlightEnd &&
                                        (paragraphStartIndex + words.length) > highlightStart;

                                    if (shouldHighlight && highlightStart >= 0) {
                                        // Render with word-level highlighting
                                        return (
                                            <p className="mb-4 cursor-pointer rounded px-1 transition-all">
                                                {words.map((word, idx) => {
                                                    const wordIndex = paragraphStartIndex + idx;
                                                    const isWordHighlighted = wordIndex >= highlightStart && wordIndex < highlightEnd;
                                                    return (
                                                        <span
                                                            key={idx}
                                                            className={isWordHighlighted ? 'bg-yellow-500 dark:bg-yellow-800 rounded px-0.5' : ''}
                                                        >
                                                            {word}{idx < words.length - 1 ? ' ' : ''}
                                                        </span>
                                                    );
                                                })}
                                            </p>
                                        );
                                    }

                                    return (
                                        <p className="mb-4 cursor-pointer rounded px-1 transition-all hover:bg-primary/5">
                                            {children}
                                        </p>
                                    );
                                },
                                ul: ({ children }) => <ul className="my-3 space-y-1">{children}</ul>,
                                ol: ({ children }) => <ol className="my-3 space-y-1">{children}</ol>,
                                li: ({ children }) => {
                                    const text = String(children);
                                    const words = text.split(/\s+/);

                                    // Find where this list item starts in the page
                                    let itemStartIndex = -1;
                                    const pageText = pages[currentPage];
                                    if (pageText && text.trim()) {
                                        const pageWords = pageText.split(/\s+/);
                                        for (let i = 0; i <= pageWords.length - words.length; i++) {
                                            if (pageWords.slice(i, i + words.length).join(' ').includes(text.trim())) {
                                                itemStartIndex = i;
                                                break;
                                            }
                                        }
                                    }

                                    const shouldHighlight = itemStartIndex >= 0 &&
                                        highlightStart >= 0 &&
                                        itemStartIndex < highlightEnd &&
                                        (itemStartIndex + words.length) > highlightStart;

                                    if (shouldHighlight && highlightStart >= 0) {
                                        // Render with word-level highlighting
                                        return (
                                            <li className="cursor-pointer rounded px-1 transition-all">
                                                {words.map((word, idx) => {
                                                    const wordIndex = itemStartIndex + idx;
                                                    const isWordHighlighted = wordIndex >= highlightStart && wordIndex < highlightEnd;
                                                    return (
                                                        <span
                                                            key={idx}
                                                            className={isWordHighlighted ? 'bg-yellow-200 dark:bg-yellow-800 rounded px-0.5' : ''}
                                                        >
                                                            {word}{idx < words.length - 1 ? ' ' : ''}
                                                        </span>
                                                    );
                                                })}
                                            </li>
                                        );
                                    }

                                    return (
                                        <li className="cursor-pointer rounded px-1 transition-all hover:bg-primary/5">
                                            {children}
                                        </li>
                                    );
                                },
                                table: ({ children }) => (
                                    <div className="overflow-x-auto my-4">
                                        <table className="min-w-full border-collapse border border-border">{children}</table>
                                    </div>
                                ),
                                thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
                                th: ({ children }) => <th className="border border-border p-2 text-left font-semibold">{children}</th>,
                                td: ({ children }) => <td className="border border-border p-2">{children}</td>,
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-4 border-primary/50 pl-4 italic my-4 text-muted-foreground">
                                        {children}
                                    </blockquote>
                                ),
                                code: ({ children, className }) => {
                                    const isInline = !className;
                                    return isInline ? (
                                        <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>
                                    ) : (
                                        <code className="block bg-muted p-4 rounded my-4 overflow-x-auto font-mono text-sm">
                                            {children}
                                        </code>
                                    );
                                },
                                strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                                em: ({ children }) => <em className="italic">{children}</em>,
                                hr: () => <hr className="my-6 border-border" />,
                            }}
                        >
                            {pages[currentPage]}
                        </ReactMarkdown>
                    </article>
                </Card>

                <div className="flex items-center justify-center gap-4 mt-6">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                        disabled={currentPage === 0}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        Page {currentPage + 1} of {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={currentPage >= totalPages - 1}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="border-t p-4 bg-background">
                <div className="max-w-3xl mx-auto">
                    {error && (
                        <p className="text-sm text-destructive mb-2 text-center">{error}</p>
                    )}

                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => seekToChunk(Math.max(0, currentChunk - 1))}
                                disabled={currentChunk === 0 || audioLoading}
                            >
                                <SkipBack className="h-4 w-4" />
                            </Button>

                            <Button
                                size="icon"
                                onClick={togglePlay}
                                disabled={audioLoading || chunks.length === 0}
                                className="h-12 w-12"
                            >
                                {audioLoading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : isPlaying ? (
                                    <Pause className="h-5 w-5" />
                                ) : (
                                    <Play className="h-5 w-5 ml-0.5" />
                                )}
                            </Button>

                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => seekToChunk(Math.min(chunks.length - 1, currentChunk + 1))}
                                disabled={currentChunk >= chunks.length - 1 || audioLoading}
                            >
                                <SkipForward className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="flex-1 text-center">
                            <p className="text-sm text-muted-foreground">
                                Chunk {currentChunk + 1} of {chunks.length}
                                {duration > 0 && ` • ${Math.floor(currentTime)}s / ${Math.floor(duration)}s`}
                            </p>
                            {selectedVoice && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    {selectedVoice.name} ({selectedVoice.provider === 'elevenlabs' ? 'ElevenLabs' : 'Deepgram'})
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <Dialog open={voiceDialogOpen} onOpenChange={setVoiceDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="icon">
                                        <Settings className="h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle>Voice Settings</DialogTitle>
                                    </DialogHeader>
                                    <VoiceSelector
                                        selectedVoiceId={selectedVoice?.id}
                                        onVoiceSelect={(voice) => {
                                            setSelectedVoice(voice);
                                            setVoiceDialogOpen(false);
                                        }}
                                    />
                                </DialogContent>
                            </Dialog>

                            <Select
                                value={playbackRate.toString()}
                                onValueChange={(v) => {
                                    const rate = parseFloat(v);
                                    setPlaybackRate(rate);
                                    changePlaybackRate(rate);
                                }}
                            >
                                <SelectTrigger className="w-24">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0.25">0.25x</SelectItem>
                                    <SelectItem value="0.5">0.5x</SelectItem>
                                    <SelectItem value="1">1x</SelectItem>
                                    <SelectItem value="1.25">1.25x</SelectItem>
                                    <SelectItem value="1.5">1.5x</SelectItem>
                                    <SelectItem value="2">2x</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
