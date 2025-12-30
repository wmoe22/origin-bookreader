'use client';

import { BookActionsMenu } from '@/components/book-actions-menu';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useBooksQuery, useCollectionsQuery } from '@/hooks/use-books-query';
import { useAuthStore } from '@/store/auth-store';

import { Clock, FileText, LayoutGrid, LayoutListIcon, Link as LinkIcon, Play, Upload as UploadIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type TabType = 'saved' | 'collections' | 'archived';
type LayoutType = 'list' | 'grid';

interface Book {
    id: string;
    title: string;
    description?: string;
    coverUrl?: string;
    sourceType: string;
    fileType?: string;
    totalMinutes: number;
    wordCount?: number;
    currentPosition: number;
    createdAt: string;
    isArchived?: boolean;
    processingStatus?: string;
    processingError?: string;
    collectionId?: string | null;
    collection?: {
        id: string;
        name: string;
        type: string;
    } | null;
}

interface Collection {
    id: string;
    name: string;
    type: string;
    _count?: { books: number };
}

export function LibraryContent() {
    const [activeTab, setActiveTab] = useState<TabType>('saved');
    const [layoutType, setLayoutType] = useState<LayoutType>('list');
    const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
    const { user } = useAuthStore();
    const searchParams = useSearchParams();

    // Handle collection from URL params
    useEffect(() => {
        const collectionParam = searchParams.get('collection');
        if (collectionParam) {
            setSelectedCollection(collectionParam);
            setActiveTab('saved');
        }
    }, [searchParams]);

    const isArchived = activeTab === 'archived';

    // Use React Query for data fetching
    const { data: books = [], isLoading: loading, refetch } = useBooksQuery(user?.id, isArchived);
    const { data: collections = [] } = useCollectionsQuery(user?.id);

    const filteredBooks = selectedCollection
        ? books.filter(book => book.collectionId === selectedCollection)
        : books;

    const getSourceIcon = (sourceType: string) => {
        switch (sourceType) {
            case 'UPLOAD': return <UploadIcon className="h-3 w-3" />;
            case 'LINK': return <LinkIcon className="h-3 w-3" />;
            case 'TEXT': return <FileText className="h-3 w-3" />;
            default: return null;
        }
    };

    const formatTime = (minutes: number) => {
        const hrs = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hrs > 0) return `${hrs} hrs ${mins} mins`;
        return `${mins} mins`;
    };

    const getTimeLeft = (totalMinutes: number, currentPosition: number) => {
        const positionMinutes = Math.floor(currentPosition / 60);
        const remaining = totalMinutes - positionMinutes;
        return remaining > 0 ? formatTime(remaining) : 'Completed';
    };

    return (
        <div className="flex-1 overflow-auto">
            <div className="p-6">
                <div className="flex gap-2 mb-6 flex-wrap">
                    <Button
                        variant={activeTab === 'saved' && !selectedCollection ? 'default' : 'outline'}
                        onClick={() => { setActiveTab('saved'); setSelectedCollection(null); }}
                        className="rounded-full"
                    >
                        All Books
                    </Button>

                    {collections.map((collection: Collection) => (
                        <Button
                            key={collection.id}
                            variant={selectedCollection === collection.id ? 'default' : 'outline'}
                            onClick={() => { setActiveTab('saved'); setSelectedCollection(collection.id); }}
                            className="rounded-full"
                        >
                            {collection.name}
                            {collection._count && collection._count.books > 0 && (
                                <span className="ml-2 text-xs opacity-70">({collection._count.books})</span>
                            )}
                        </Button>
                    ))}

                    <Button
                        variant={activeTab === 'archived' ? 'default' : 'outline'}
                        onClick={() => { setActiveTab('archived'); setSelectedCollection(null); }}
                        className="rounded-full"
                    >
                        Archived
                    </Button>
                    <Button
                        size="icon"
                        variant="outline"
                        onClick={() => setLayoutType(layoutType === 'list' ? 'grid' : 'list')}
                        className="ml-auto"
                    >
                        {layoutType === 'list' ? <LayoutGrid className="h-4 w-4" /> : <LayoutListIcon className="h-4 w-4" />}
                    </Button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                ) : filteredBooks.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">No books in your library yet</p>
                        <p className="text-sm text-muted-foreground mt-2">Click Upload to add your first book</p>
                    </div>
                ) : layoutType === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredBooks.map((book) => (
                            <Card key={book.id} className="p-2 rounded-xl">
                                <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl h-40 flex items-center justify-center overflow-hidden relative">
                                    {book.coverUrl ? (
                                        <Image
                                            src={book.coverUrl}
                                            alt={book.title}
                                            width={240}
                                            height={160}
                                            className="object-cover w-full h-full"
                                        />
                                    ) : (
                                        <div className="text-center p-4">
                                            <div className="mb-2">{getSourceIcon(book.sourceType)}</div>
                                            <span className="text-sm font-medium line-clamp-2">{book.title}</span>
                                        </div>
                                    )}
                                    {book.fileType && (
                                        <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                                            {book.fileType}
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col justify-center items-start px-2 py-2">
                                    <h1 className="text-md font-semibold py-1 line-clamp-1">{book.title}</h1>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        {book.processingStatus === 'COMPLETED' && book.totalMinutes > 0 ? (
                                            <>
                                                <Clock className="h-3 w-3" />
                                                <span>{getTimeLeft(book.totalMinutes, book.currentPosition)}</span>
                                            </>
                                        ) : book.processingStatus === 'PROCESSING' ? (
                                            <span className="text-primary">Processing...</span>
                                        ) : book.processingStatus === 'FAILED' ? (
                                            <span className="text-destructive">Failed</span>
                                        ) : (
                                            <span className="text-muted-foreground">Pending...</span>
                                        )}
                                    </div>
                                </div>
                                <div className="p-2 flex items-center gap-2">
                                    <Link href={`/library/book/${book.id}`} className="flex-1">
                                        <Button size="sm" className="gap-2 w-full" disabled={book.processingStatus !== 'COMPLETED'}>
                                            <Play className="h-4 w-4" />
                                            {book.processingStatus === 'COMPLETED' ? 'Play' : 'Processing...'}
                                        </Button>
                                    </Link>
                                    <BookActionsMenu
                                        bookId={book.id}
                                        isArchived={book.isArchived || false}
                                        currentCollectionId={book.collectionId || undefined}
                                        collections={collections}
                                        onUpdate={refetch}
                                    />
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredBooks.map((book) => (
                            <Card key={book.id} className="p-4">
                                <div className="flex items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-lg">{book.title}</h3>
                                            {getSourceIcon(book.sourceType)}
                                        </div>
                                        {book.description && (
                                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{book.description}</p>
                                        )}
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                                            {book.processingStatus === 'COMPLETED' && book.totalMinutes > 0 ? (
                                                <>
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-4 w-4" />
                                                        <span>{getTimeLeft(book.totalMinutes, book.currentPosition)}</span>
                                                    </div>
                                                    {book.wordCount && (
                                                        <div className="flex items-center gap-1">
                                                            <FileText className="h-4 w-4" />
                                                            <span>{book.wordCount.toLocaleString()} words</span>
                                                        </div>
                                                    )}
                                                </>
                                            ) : book.processingStatus === 'PROCESSING' ? (
                                                <span className="text-primary">Processing content...</span>
                                            ) : book.processingStatus === 'FAILED' ? (
                                                <span className="text-destructive">Processing failed</span>
                                            ) : (
                                                <span className="text-muted-foreground">Pending processing...</span>
                                            )}
                                            {book.collection && (
                                                <span className="text-xs bg-muted px-2 py-1 rounded">{book.collection?.name}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Link href={`/library/book/${book.id}`}>
                                                <Button size="sm" className="gap-2" disabled={book.processingStatus !== 'COMPLETED'}>
                                                    <Play className="h-4 w-4" />
                                                    {book.processingStatus === 'COMPLETED' ? 'Play' : 'Processing...'}
                                                </Button>
                                            </Link>
                                            <BookActionsMenu
                                                bookId={book.id}
                                                isArchived={book.isArchived || false}
                                                currentCollectionId={book.collectionId || undefined}
                                                collections={collections}
                                                onUpdate={refetch}
                                            />
                                        </div>
                                    </div>
                                    <div className="w-24 h-32 rounded bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden">
                                        {book.coverUrl ? (
                                            <Image
                                                src={book.coverUrl}
                                                alt={book.title}
                                                width={96}
                                                height={128}
                                                className="object-cover w-full h-full"
                                            />
                                        ) : (
                                            <div className="text-center p-2">
                                                {getSourceIcon(book.sourceType)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
