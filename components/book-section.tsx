'use client';

import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BookCard } from './book-card';

interface Book {
    id: string;
    title: string;
    author?: string;
    thumbnail?: string;
    color?: string;
}

interface BookSectionProps {
    title: string;
    books: Book[];
    onBookClick?: (book: Book) => void;
    onPrevious?: () => void;
    onNext?: () => void;
    className?: string;
}

export function BookSection({ title, books, onBookClick, onPrevious, onNext, className }: BookSectionProps) {
    return (
        <div className={className}>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{title}</h2>
                <div className="flex gap-2">
                    <Button size="icon" variant="outline" onClick={onPrevious}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="outline" onClick={onNext}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {books.map((book) => (
                    <BookCard
                        key={book.id}
                        id={book.id}
                        title={book.title}
                        author={book.author}
                        thumbnail={book.thumbnail}
                        color={book.color}
                        onClick={onBookClick ? () => onBookClick(book) : undefined}
                    />
                ))}
            </div>
        </div>
    );
}
