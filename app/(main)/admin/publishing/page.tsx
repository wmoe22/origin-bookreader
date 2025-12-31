'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface PendingBook {
    id: string;
    title: string;
    subtitle?: string;
    coverUrl: string;
    description: string;
    authorProfile: {
        displayName: string;
    };
    totalMinutes: number;
    createdAt: string;
}

export default function AdminPublishingPage() {
    const [pendingBooks, setPendingBooks] = useState<PendingBook[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBook, setSelectedBook] = useState<PendingBook | null>(null);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchPendingBooks();
    }, []);

    const fetchPendingBooks = async () => {
        try {
            const response = await fetch('/api/admin/published-books');
            if (response.ok) {
                const data = await response.json();
                setPendingBooks(data.books || []);
            } else if (response.status === 403) {
                toast.error('Access denied. Admin privileges required.');
                router.push('/library/publish');
            }
        } catch (error) {
            console.error('Error fetching pending books:', error);
            toast.error('Failed to load pending submissions');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (bookId: string) => {
        setProcessing(true);
        try {
            const response = await fetch(`/api/admin/published-books/${bookId}/approve`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to approve book');
            }

            toast.success('Book approved and published!');
            fetchPendingBooks();
        } catch (error) {
            console.error('Error approving book:', error);
            toast.error('Failed to approve book');
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!selectedBook || !rejectionReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }

        setProcessing(true);
        try {
            const response = await fetch(`/api/admin/published-books/${selectedBook.id}/reject`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ reason: rejectionReason }),
            });

            if (!response.ok) {
                throw new Error('Failed to reject book');
            }

            toast.success('Book rejected with feedback');
            setRejectDialogOpen(false);
            setSelectedBook(null);
            setRejectionReason('');
            fetchPendingBooks();
        } catch (error) {
            console.error('Error rejecting book:', error);
            toast.error('Failed to reject book');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="container mx-auto p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">Publishing Administration</h1>
                <p className="text-muted-foreground">Review and approve book submissions</p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i} className="overflow-hidden">
                            <div className="bg-gray-100 aspect-[2/3] animate-pulse"></div>
                            <div className="p-4">
                                <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                                <div className="h-3 bg-gray-100 rounded animate-pulse"></div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : pendingBooks.length === 0 ? (
                <Card className="p-12">
                    <div className="text-center">
                        <CheckCircle2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
                        <p className="text-muted-foreground">No pending submissions to review</p>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pendingBooks.map((book) => (
                        <Card key={book.id} className="overflow-hidden">
                            <CardContent className="p-0">
                                <div className="relative">
                                    <img
                                        src={book.coverUrl || '/placeholder-cover.png'}
                                        alt={book.title}
                                        className="w-full aspect-[2/3] object-cover"
                                    />
                                    <div className="absolute top-2 right-2">
                                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                            <Clock className="h-3 w-3 mr-1" />
                                            Pending
                                        </Badge>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-semibold text-lg mb-1 line-clamp-2">{book.title}</h3>
                                    {book.subtitle && (
                                        <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                                            {book.subtitle}
                                        </p>
                                    )}
                                    <p className="text-sm text-muted-foreground mb-3">
                                        by {book.authorProfile.displayName}
                                    </p>
                                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                                        {book.description}
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                                        <div className="flex items-center gap-1">
                                            <BookOpen className="h-3 w-3" />
                                            {book.totalMinutes} minutes
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {new Date(book.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            className="flex-1"
                                            onClick={() => handleApprove(book.id)}
                                            disabled={processing}
                                        >
                                            <CheckCircle2 className="h-4 w-4 mr-1" />
                                            Approve
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            className="flex-1"
                                            onClick={() => {
                                                setSelectedBook(book);
                                                setRejectDialogOpen(true);
                                            }}
                                            disabled={processing}
                                        >
                                            <XCircle className="h-4 w-4 mr-1" />
                                            Reject
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Book Submission</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting "{selectedBook?.title}". This feedback will be sent to the author.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        placeholder="Explain why this book is being rejected..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        rows={5}
                    />
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setRejectDialogOpen(false);
                                setSelectedBook(null);
                                setRejectionReason('');
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleReject}
                            disabled={!rejectionReason.trim() || processing}
                        >
                            Reject Book
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
