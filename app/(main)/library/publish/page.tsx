'use client';

import { PublishBookDialog } from '@/components/publish-book-dialog';
import { PublishingActions } from '@/components/publishing-actions';
import { PublishingStatusBadge } from '@/components/publishing-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useStripeConnect } from '@/hooks/use-stripe-connect';
import { BookOpen, CheckCircle2, Clock, FileText, Loader2, Plus, Search, User } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

type TabType = 'bookshelf' | 'payouts' | 'reports' | 'documents' | 'help';

interface DraftBook {
    id: string;
    title: string;
    publishingStatus: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'REJECTED' | null;
    wordCount: number;
    chaptersCount: number;
    createdAt: string;
    hasUnsyncedChanges?: boolean;
}

export default function PublishPage() {
    const [activeTab, setActiveTab] = useState<TabType>('bookshelf');
    const [publishDialogOpen, setPublishDialogOpen] = useState(false);
    const [draftBooks, setDraftBooks] = useState<DraftBook[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const searchParams = useSearchParams();
    const { status, revenue, loading: stripeLoading, connecting, connectStripe, refresh } = useStripeConnect();

    useEffect(() => {
        const stripeStatus = searchParams.get('stripe');
        if (stripeStatus === 'success') {
            toast.success('Stripe account connected successfully!');
            refresh();
            window.history.replaceState({}, '', '/publish');
        } else if (stripeStatus === 'refresh') {
            toast.error('Stripe connection was interrupted. Please try again.');
            window.history.replaceState({}, '', '/publish');
        }
    }, [searchParams]);

    useEffect(() => {
        if (activeTab === 'bookshelf') {
            fetchDraftBooks();
        }
    }, [activeTab]);

    const fetchDraftBooks = async () => {
        try {
            const response = await fetch('/api/books/drafts');
            if (response.ok) {
                const data = await response.json();
                setDraftBooks(data.books || []);
            }
        } catch (error) {
            console.error('Error fetching draft books:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSyncChanges = async (bookId: string) => {
        try {
            const response = await fetch(`/api/books/${bookId}/sync-published`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to sync changes');
            }

            toast.success('Changes synced to published version!');
            fetchDraftBooks(); // Refresh the list
        } catch (error) {
            console.error('r syncing changes:', error);
            toast.error('Failed to sync changes');
        }
    };

    const handleResubmit = async (bookId: string) => {
        try {
            const response = await fetch(`/api/books/${bookId}/sync-published`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to resubmit book');
            }

            toast.success('Book resubmitted for review!');
            fetchDraftBooks(); // Refresh the list
        } catch (error) {
            console.error('Error resubmitting book:', error);
            toast.error('Failed to resubmit book');
        }
    };

    const handleBookClick = (bookId: string) => {
        router.push(`/publish/${bookId}`);
    };

    return (
        <>
            <header className="border-b flex items-center justify-between px-6 py-4">
                <div className="flex items-center  gap-2">
                    <SidebarTrigger />
                    <h1 className="text-lg font-semibold">ElevenReader Publishing</h1>
                </div>
                <div className="flex gap-2">
                    <ButtonGroup>
                        <Button
                            variant={activeTab === 'bookshelf' ? 'default' : 'ghost'}
                            onClick={() => setActiveTab('bookshelf')}
                        >
                            Bookshelf
                        </Button>
                        <Button
                            variant={activeTab === 'payouts' ? 'default' : 'ghost'}
                            onClick={() => setActiveTab('payouts')}
                        >
                            Payouts
                        </Button>
                        <Button
                            variant={activeTab === 'reports' ? 'default' : 'ghost'}
                            onClick={() => setActiveTab('reports')}
                        >
                            Reports
                        </Button>
                        <Button
                            variant={activeTab === 'documents' ? 'default' : 'ghost'}
                            onClick={() => setActiveTab('documents')}
                        >
                            Documents
                        </Button>
                        <Button
                            variant={activeTab === 'help' ? 'default' : 'ghost'}
                            onClick={() => setActiveTab('help')}
                        >
                            Need help?
                        </Button>
                    </ButtonGroup>
                </div>
                <Button size="icon" variant="ghost" >
                    <User className="h-5 w-5" />
                </Button>
            </header>

            <div className="flex-1 overflow-auto p-6">
                {activeTab === 'bookshelf' && (
                    <>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold mb-4">Bookshelf</h2>
                            <div className="flex flex-wrap gap-4 mb-6">
                                <Select defaultValue="all-states">
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="All states" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-states">All states</SelectItem>
                                        <SelectItem value="published">Published</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select defaultValue="all-languages">
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="All languages" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-languages">All languages</SelectItem>
                                        <SelectItem value="english">English</SelectItem>
                                        <SelectItem value="spanish">Spanish</SelectItem>
                                        <SelectItem value="french">French</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select defaultValue="all-profiles">
                                    <SelectTrigger className="w-[200px]">
                                        <SelectValue placeholder="All author profiles" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-profiles">All author profiles</SelectItem>
                                        <SelectItem value="profile-1">Profile 1</SelectItem>
                                        <SelectItem value="profile-2">Profile 2</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select defaultValue="series-reads">
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Series & reads" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="series-reads">Series & reads</SelectItem>
                                        <SelectItem value="series">Series only</SelectItem>
                                        <SelectItem value="reads">Reads only</SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="flex-1 min-w-[200px] relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search for a read or series"
                                        className="pl-9"
                                    />
                                </div>

                                <Button>Create new</Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 h-fit sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {/* Upload new book card */}
                            <Card
                                className="overflow-hidden  gap-2 p-0 cursor-pointer hover:shadow-lg transition-shadow"
                                onClick={() => setPublishDialogOpen(true)}
                            >
                                <CardContent className='p-4 '>
                                    <div className="bg-gray-200 rounded-md aspect-[2/3] flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center mx-auto mb-2">
                                                <Plus className="h-8 w-8 text-gray-500" />
                                            </div>
                                            <p className="text-sm text-muted-foreground px-4">
                                                Upload your book
                                                <br />
                                                (epub, pdf, txt, html, or docx)
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Draft books */}
                            {loading ? (
                                // Loading skeleton
                                Array.from({ length: 3 }).map((_, i) => (
                                    <Card key={i} className="overflow-hidden">
                                        <div className="bg-gray-100 aspect-[2/3] animate-pulse"></div>
                                        <div className="p-3">
                                            <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                                            <div className="h-3 bg-gray-100 rounded animate-pulse"></div>
                                        </div>
                                    </Card>
                                ))
                            ) : (
                                draftBooks.map((book) => (
                                    <Card
                                        key={book.id}
                                        className="overflow-hidden gap-2 cursor-pointer p-0 hover:shadow-lg transition-shadow"
                                        onClick={() => handleBookClick(book.id)}
                                    >
                                        <CardContent className='p-4'>

                                            <div className="bg-zinc-200 rounded-md aspect-[5/6] flex items-center justify-center p-4">
                                                <div className="text-center">
                                                    <FileText className="h-12 w-12 text-zinc-500 mx-auto mb-2" />

                                                </div>
                                            </div>
                                        </CardContent>
                                        <div className="p-3">
                                            <div className='flex items-center justify-between mb-2'>
                                                <h3 className="font-semibold text-sm line-clamp-2">
                                                    {book.title}
                                                </h3>
                                                <PublishingStatusBadge status={book.publishingStatus} />
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                                                <div className="flex items-center gap-1">
                                                    <BookOpen className="h-3 w-3" />
                                                    {book.chaptersCount} chapters
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {book.wordCount.toLocaleString()} words
                                                </div>
                                            </div>
                                            <PublishingActions
                                                bookId={book.id}
                                                publishingStatus={book.publishingStatus}
                                                hasUnsyncedChanges={book.hasUnsyncedChanges}
                                                onSync={() => handleSyncChanges(book.id)}
                                                onResubmit={() => handleResubmit(book.id)}
                                            />
                                        </div>
                                    </Card>
                                ))
                            )}
                        </div>

                    </>
                )}

                {activeTab === 'payouts' && (
                    <div className=" ">
                        <h2 className="text-2xl font-bold mb-2">Payouts</h2>
                        <p className="text-sm text-muted-foreground mb-6">
                            Learn more about our payout program in the{' '}
                            <a href="#" className="text-primary underline">
                                FAQ
                            </a>
                        </p>

                        <Card className="p-6 mb-6 w-full flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="text-blue-600 font-bold text-xl">stripe</div>
                                {stripeLoading ? (
                                    <span className="text-muted-foreground">Loading...</span>
                                ) : status.connected ? (
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                                        <span className="text-green-600 font-medium">Connected</span>
                                        {!status.payoutsEnabled && (
                                            <Badge variant="outline" className="ml-2">Setup incomplete</Badge>
                                        )}
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">No account connected</span>
                                )}
                            </div>
                            <Button
                                onClick={connectStripe}
                                disabled={connecting || stripeLoading}
                            >
                                {connecting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Connecting...
                                    </>
                                ) : status.connected ? (
                                    'Manage Stripe Account'
                                ) : (
                                    'Connect with Stripe'
                                )}
                            </Button>
                        </Card>

                        <div className="mb-6">
                            <h3 className="text-lg font-semibold mb-4">Current period</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-sm text-muted-foreground">Current period revenue</p>
                                        <span className="text-muted-foreground">ⓘ</span>
                                    </div>
                                    <p className="text-3xl font-bold">
                                        ${revenue?.currentPeriod.revenue.toFixed(2) || '0.00'}
                                    </p>
                                </Card>
                                <Card className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-sm text-muted-foreground">Current period payout</p>
                                        <span className="text-muted-foreground">ⓘ</span>
                                    </div>
                                    <p className="text-3xl font-bold">
                                        ${revenue?.currentPeriod.payout.toFixed(2) || '0.00'}
                                    </p>
                                </Card>
                            </div>
                        </div>

                        <div className="mb-6">
                            <h3 className="text-lg font-semibold mb-4">All time metrics</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-sm text-muted-foreground">All time revenue</p>
                                        <span className="text-muted-foreground">ⓘ</span>
                                    </div>
                                    <p className="text-2xl font-bold">
                                        ${revenue?.allTime.revenue.toFixed(2) || '0.00'}
                                    </p>
                                </Card>
                                <Card className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-sm text-muted-foreground">All time payouts</p>
                                        <span className="text-muted-foreground">ⓘ</span>
                                    </div>
                                    <p className="text-2xl font-bold">
                                        ${revenue?.allTime.payouts.toFixed(2) || '0.00'}
                                    </p>
                                </Card>
                                <Card className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-sm text-muted-foreground">All time units sold</p>
                                    </div>
                                    <p className="text-2xl font-bold">{revenue?.allTime.unitsSold || 0}</p>
                                </Card>
                                <Card className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-sm text-muted-foreground">All time tax and fees</p>
                                    </div>
                                    <p className="text-2xl font-bold">
                                        ${revenue?.allTime.taxAndFees.toFixed(2) || '0.00'}
                                    </p>
                                </Card>
                            </div>
                        </div>

                        <Card className="p-6 mb-6">
                            <div className="grid grid-cols-4 gap-4 text-sm font-semibold mb-4">
                                <div>Period</div>
                                <div>Amount</div>
                                <div>Date</div>
                                <div>Status</div>
                            </div>
                            {revenue?.payouts && revenue.payouts.length > 0 ? (
                                <div className="space-y-3">
                                    {revenue.payouts.map((payout) => (
                                        <div key={payout.id} className="grid grid-cols-4 gap-4 text-sm py-3 border-t">
                                            <div className="text-muted-foreground">
                                                {new Date(payout.created * 1000).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                            <div className="font-medium">
                                                ${payout.amount.toFixed(2)}
                                            </div>
                                            <div className="text-muted-foreground">
                                                {new Date(payout.arrivalDate * 1000).toLocaleDateString()}
                                            </div>
                                            <div>
                                                <Badge variant={payout.status === 'paid' ? 'default' : 'outline'}>
                                                    {payout.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    No payouts yet
                                </div>
                            )}
                        </Card>

                        <div className="mt-8">
                            <h3 className="text-2xl font-bold mb-4">Frequently Asked Questions</h3>
                            <div className="space-y-6">
                                <div>
                                    <h4 className="font-semibold mb-2">What is the difference between revenue and earnings?</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Revenue is the amount of gross sales you've driven on ElevenReader, before any fees, royalties or taxes. Earnings are how much you will earn in your payout, net of all fees, royalties or taxes.
                                    </p>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2">How are payouts calculated from my book sales?</h4>
                                    <p className="text-sm text-muted-foreground">
                                        ElevenReader Publishing pays authors 60% of the revenue collected from sales, after deducting store fees, as outlined in our standard publishing agreement...
                                    </p>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2">How often will I receive payouts?</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Payouts will be made on a monthly basis once your accrued current period earnings reach a minimum of ten dollars ($10 USD, "Payout Threshold")...
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className=''>
                        <div className="flex  items-start flex-col mb-6">
                            <h2 className="text-2xl font-bold">Reports</h2>
                            <div className="flex gap-2">
                                <Select defaultValue="12/19/23-01/02/25">
                                    <SelectTrigger className="w-[200px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="12/19/23-01/02/25">12/19/23 - 01/02/25</SelectItem>
                                        <SelectItem value="last-7-days">Last 7 days</SelectItem>
                                        <SelectItem value="last-30-days">Last 30 days</SelectItem>
                                        <SelectItem value="last-90-days">Last 90 days</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select defaultValue="by-day">
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="by-day">By day</SelectItem>
                                        <SelectItem value="by-week">By week</SelectItem>
                                        <SelectItem value="by-month">By month</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select defaultValue="all-profiles">
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-profiles">All of my profiles</SelectItem>
                                        <SelectItem value="profile-1">Profile 1</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select defaultValue="all-titles">
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-titles">All of 0 titles</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select defaultValue="all-languages">
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-languages">All languages</SelectItem>
                                        <SelectItem value="english">English</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button variant="outline">CSV</Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <Card className="p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-semibold">Listening hours</h3>
                                    <span className="text-muted-foreground">ⓘ</span>
                                </div>
                                <div className="flex items-baseline gap-2 mb-4">
                                    <p className="text-3xl font-bold">0 hrs</p>
                                    <span className="text-sm text-red-500">↓ 0%</span>
                                </div>
                            </Card>

                            <Card className="p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-semibold">Revenue</h3>
                                    <span className="text-muted-foreground">ⓘ</span>
                                </div>
                                <div className="flex items-baseline gap-2 mb-4">
                                    <p className="text-3xl font-bold">$0.00</p>
                                    <span className="text-sm text-red-500">↓ 0%</span>
                                </div>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <Card className="p-6">
                                <h3 className="font-semibold mb-4">Reads & library additions</h3>
                                <div className="h-64 flex items-center justify-center border rounded bg-gray-50">
                                    <p className="text-muted-foreground text-sm">No data to display</p>
                                </div>
                            </Card>

                            <Card className="p-6">
                                <h3 className="font-semibold mb-4">Revenue from direct sales & engagement-based earnings</h3>
                                <div className="h-64 flex items-center justify-center border rounded bg-gray-50">
                                    <p className="text-muted-foreground text-sm">No data to display</p>
                                </div>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <Card className="p-6">
                                <h3 className="font-semibold mb-4">Average completion rate</h3>
                                <div className="h-64 flex items-center justify-center border rounded bg-gray-50">
                                    <p className="text-muted-foreground text-sm">No data to display</p>
                                </div>
                            </Card>

                            <Card className="p-6">
                                <h3 className="font-semibold mb-4">Listening duration</h3>
                                <div className="mb-4">
                                    <p className="text-sm text-muted-foreground">No users by the selected</p>
                                </div>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="p-6">
                                <h3 className="font-semibold mb-4">Top-rated</h3>
                                <p className="text-sm text-muted-foreground">No top-rated found</p>
                            </Card>

                            <Card className="p-6">
                                <h3 className="font-semibold mb-4">Ratings</h3>
                                <div className="mb-4">
                                    <div className="flex items-baseline gap-2 mb-2">
                                        <span className="text-2xl font-bold">★ 0.0</span>
                                        <span className="text-sm text-muted-foreground">out of 5</span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="text-2xl font-bold">0</span>
                                        <span className="text-sm text-muted-foreground">reviews in total</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-5 gap-2 text-center">
                                    <div className="p-4 border rounded">
                                        <div className="text-2xl font-bold mb-1">0</div>
                                        <div className="text-xs text-muted-foreground">★</div>
                                    </div>
                                    <div className="p-4 border rounded">
                                        <div className="text-2xl font-bold mb-1">0</div>
                                        <div className="text-xs text-muted-foreground">★★</div>
                                    </div>
                                    <div className="p-4 border rounded">
                                        <div className="text-2xl font-bold mb-1">0</div>
                                        <div className="text-xs text-muted-foreground">★★★</div>
                                    </div>
                                    <div className="p-4 border rounded">
                                        <div className="text-2xl font-bold mb-1">0</div>
                                        <div className="text-xs text-muted-foreground">★★★★</div>
                                    </div>
                                    <div className="p-4 border rounded">
                                        <div className="text-2xl font-bold mb-1">0</div>
                                        <div className="text-xs text-muted-foreground">★★★★★</div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}

                {activeTab === 'documents' && (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Documents</h2>
                        <p className="text-muted-foreground">Documents content coming soon...</p>
                    </div>
                )}

                {activeTab === 'help' && (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Need help?</h2>
                        <p className="text-muted-foreground">Help content coming soon...</p>
                    </div>
                )}
            </div>
            <PublishBookDialog
                open={publishDialogOpen}
                onOpenChange={setPublishDialogOpen}
            />
        </>
    );
}
