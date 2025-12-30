"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Clock, DollarSign, Eye, MoreHorizontal, Plus } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface PublishedBook {
    id: string
    title: string
    subtitle?: string
    coverUrl: string
    status: string
    totalListens: number
    totalMinutes: number
    listPrice: number
    createdAt: string
    publishedAt?: string
}

interface AuthorStats {
    totalBooks: number
    totalListens: number
    totalEarnings: number
    pendingReviews: number
}

const STATUS_COLORS: Record<string, string> = {
    DRAFT: "bg-gray-500",
    PENDING: "bg-yellow-500",
    PUBLISHED: "bg-green-500",
    REJECTED: "bg-red-500",
    UNLISTED: "bg-purple-500",
    SUSPENDED: "bg-red-700",
}

export function AuthorDashboard() {
    const [books, setBooks] = useState<PublishedBook[]>([])
    const [stats, setStats] = useState<AuthorStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState("all")

    useEffect(() => {
        fetchAuthorData()
    }, [])

    const fetchAuthorData = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/author/dashboard')
            if (!response.ok) throw new Error('Failed to fetch author data')
            const data = await response.json()
            setBooks(data.books || [])
            setStats(data.stats)
        } catch (error) {
            console.error('Error fetching author data:', error)
            toast.error('Failed to load dashboard')
        } finally {
            setLoading(false)
        }
    }

    const filteredBooks = activeTab === "all"
        ? books
        : books.filter(book => book.status === activeTab.toUpperCase())

    const formatEarnings = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="p-6 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.totalBooks || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Listens</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.totalListens?.toLocaleString() || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatEarnings(stats?.totalEarnings || 0)}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.pendingReviews || 0}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Books Section */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Your Books</CardTitle>
                        <CardDescription>Manage your published and draft books</CardDescription>
                    </div>
                    <Link href="/publish">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Book
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="all">All ({books.length})</TabsTrigger>
                            <TabsTrigger value="published">
                                Published ({books.filter(b => b.status === 'PUBLISHED').length})
                            </TabsTrigger>
                            <TabsTrigger value="pending">
                                Pending ({books.filter(b => b.status === 'PENDING').length})
                            </TabsTrigger>
                            <TabsTrigger value="draft">
                                Drafts ({books.filter(b => b.status === 'DRAFT').length})
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value={activeTab} className="mt-4">
                            {filteredBooks.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-muted-foreground mb-4">No books found</p>
                                    <Link href="/publish">
                                        <Button>Publish Your First Book</Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {filteredBooks.map((book) => (
                                        <div
                                            key={book.id}
                                            className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="w-16 h-24 bg-muted rounded overflow-hidden flex-shrink-0">
                                                {book.coverUrl ? (
                                                    <img
                                                        src={book.coverUrl}
                                                        alt={book.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <BookOpen className="h-6 w-6 text-muted-foreground" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-semibold truncate">{book.title}</h3>
                                                    <Badge className={STATUS_COLORS[book.status]}>
                                                        {book.status}
                                                    </Badge>
                                                </div>
                                                {book.subtitle && (
                                                    <p className="text-sm text-muted-foreground truncate">{book.subtitle}</p>
                                                )}
                                                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                                    <span>{book.totalListens.toLocaleString()} listens</span>
                                                    <span>{book.totalMinutes} mins</span>
                                                    <span>{formatEarnings(book.listPrice)}</span>
                                                </div>
                                            </div>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem>View Details</DropdownMenuItem>
                                                    <DropdownMenuItem>Edit Book</DropdownMenuItem>
                                                    <DropdownMenuItem>View Analytics</DropdownMenuItem>
                                                    {book.status === 'PUBLISHED' && (
                                                        <DropdownMenuItem>Unlist Book</DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    )
}
