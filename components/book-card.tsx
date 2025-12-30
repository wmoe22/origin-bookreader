'use client';

import { Card } from '@/components/ui/card';
import { AlertCircle, Badge, Clock, FileText, Loader2, RefreshCw } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from './ui/button';

interface BookCardProps {
    id?: string;
    title: string;
    author?: string;
    thumbnail?: string;
    color?: string;
    onClick?: () => void;
    processingStatus?: string;
    totalMinutes?: number;
    wordCount?: number;
    processingError?: string;
    onRetry?: () => void;
}

export function BookCard({
    id,
    title,
    author,
    thumbnail,
    color = 'bg-gray-500',
    onClick,
    processingStatus,
    totalMinutes,
    wordCount,
    processingError,
    onRetry
}: BookCardProps) {
    const [retrying, setRetrying] = useState(false);

    const handleRetry = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!id) return;

        setRetrying(true);
        try {
            const response = await fetch(`/api/books/${id}/process`, {
                method: 'POST'
            });

            if (!response.ok) throw new Error('Failed to retry processing');

            toast.success('Processing restarted');
            onRetry?.();
        } catch (error) {
            toast.error('Failed to restart processing');
        } finally {
            setRetrying(false);
        }
    };

    const content = (
        <>
            <div className={`${color} h-64 flex items-center justify-center p-4 relative overflow-hidden`}>
                {thumbnail ? (
                    <Image
                        src={thumbnail}
                        alt={title}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="text-white text-center font-bold text-lg">
                        {title}
                    </div>
                )}

                {/* Processing Status Overlay */}
                {processingStatus === 'PROCESSING' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="text-white text-center">
                            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                            <p className="text-sm">Processing...</p>
                        </div>
                    </div>
                )}

                {processingStatus === 'PENDING' && (
                    <div className="absolute top-2 right-2">
                        <Badge color={"red"} className="text-xs">
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            Pending
                        </Badge>
                    </div>
                )}
            </div>
            <div className="p-3">
                <h3 className="font-semibold text-sm mb-1 truncate">{title}</h3>
                {author && <p className="text-xs text-muted-foreground truncate">{author}</p>}

                {/* Stats */}
                {processingStatus === 'COMPLETED' && (
                    <div className="flex gap-2 mt-2 text-xs text-muted-foreground">
                        {totalMinutes && totalMinutes > 0 && (
                            <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{totalMinutes}m</span>
                            </div>
                        )}
                        {wordCount && wordCount > 0 && (
                            <div className="flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                <span>{wordCount.toLocaleString()}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Error State */}
                {processingStatus === 'FAILED' && (
                    <div className="mt-2">
                        <Badge color='red' className="text-xs mb-2">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Failed
                        </Badge>
                        {processingError && (
                            <p className="text-xs text-destructive mb-2 line-clamp-2">{processingError}</p>
                        )}
                        <Button
                            size="sm"
                            variant="outline"
                            className="w-full text-xs h-7"
                            onClick={handleRetry}
                            disabled={retrying}
                        >
                            {retrying ? (
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : (
                                <RefreshCw className="h-3 w-3 mr-1" />
                            )}
                            Retry
                        </Button>
                    </div>
                )}
            </div>
        </>
    );

    if (id && !onClick) {
        return (
            <Link href={`/library/book/${id}`}>
                <Card className="flex-shrink-0 w-48 overflow-hidden cursor-pointer hover:shadow-lg transition-shadow">
                    {content}
                </Card>
            </Link>
        );
    }

    return (
        <Card
            className="flex-shrink-0 w-48 overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
            onClick={onClick}
        >
            {content}
        </Card>
    );
}
