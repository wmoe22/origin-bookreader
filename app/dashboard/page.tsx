'use client'

import { NotificationSheet } from "@/components/notification-sheet"
import { ThemeToggle } from "@/components/theme-toggle"
import { Badge } from '@/components/ui/badge'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuthInit, useFetchUserCredits } from '@/hooks/use-auth-init'
import { useAuthStore } from '@/store/auth-store'
import { useCreditsStore } from '@/store/credits-store'
import { useTranscriptionStore } from '@/store/transcription-store'
import { createClient } from '@/utils/supabase/client'
import {
    CheckCircle,
    Clock,
    Coins,
    Copy,
    Download,
    FileAudio,
    Loader2,
    Play,
    XCircle
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { toast } from 'sonner'

export default function Dashboard() {
    const { user, loading: authLoading } = useAuthStore()
    const { userCredits, getTotalAvailableCredits } = useCreditsStore()
    const { transcriptions, setTranscriptions, loading, setLoading } = useTranscriptionStore()
    const router = useRouter()
    const supabase = createClient()

    // Initialize auth and fetch credits
    useAuthInit()
    useFetchUserCredits()

    useEffect(() => {
        if (user) {
            fetchTranscriptions()
        }
    }, [user])

    // Redirect to home if not authenticated (after auth state is loaded)
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/')
        }
    }, [user, authLoading, router])

    const fetchTranscriptions = async () => {
        if (!user) return

        setLoading(true)
        try {
            const { data: { session } } = await supabase.auth.getSession()
            const response = await fetch('/api/transcriptions', {
                headers: {
                    'Authorization': `Bearer ${session?.access_token}`,
                },
            })

            if (response.ok) {
                const data = await response.json()
                setTranscriptions(data)
            }
        } catch (error) {
            console.error('Error fetching transcriptions:', error)
            toast.error('Failed to load transcriptions')
        } finally {
            setLoading(false)
        }
    }



    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        toast.success('Copied to clipboard!')
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Clock className="h-4 w-4 text-yellow-500" />
            case 'PROCESSING':
                return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
            case 'COMPLETED':
                return <CheckCircle className="h-4 w-4 text-green-500" />
            case 'FAILED':
                return <XCircle className="h-4 w-4 text-red-500" />
            default:
                return <Clock className="h-4 w-4 text-gray-500" />
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800'
            case 'PROCESSING':
                return 'bg-blue-100 text-blue-800'
            case 'COMPLETED':
                return 'bg-green-100 text-green-800'
            case 'FAILED':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    // Show loading state while checking auth
    if (authLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">Loading...</p>
                </div>
            </div>
        )
    }

    // Don't render anything if not authenticated (will redirect)
    if (!user) return null

    const totalCredits = getTotalAvailableCredits()

    return (
        <>
            <header className="flex h-16 shrink-0 items-center justify-between gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                <div className="flex items-center gap-2 px-4">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbPage>Dashboard</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>
                <div className="flex items-center gap-2 px-4">
                    <ThemeToggle />
                    <NotificationSheet />
                </div>
            </header>
            <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                <div className="mb-4">
                    <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Manage your transcriptions and credits
                    </p>
                </div>

                {/* Credits Overview */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold flex items-center">
                                <Coins className="h-5 w-5 mr-2 text-primary" />
                                {totalCredits}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Daily Credits Used</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {userCredits?.dailyCreditsUsed || 0} / 3
                            </div>
                            <Progress
                                value={((userCredits?.dailyCreditsUsed || 0) / 3) * 100}
                                className="mt-2"
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium">Paid Credits</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {userCredits?.credits || 0}
                            </div>
                            <Button size="sm" className="mt-2 w-full">
                                <Play className="h-4 w-4 mr-2" />
                                Watch Ad for Credits
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Transcriptions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Your Transcriptions</CardTitle>
                        <CardDescription>
                            View and manage your audio transcriptions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                Loading transcriptions...
                            </div>
                        ) : transcriptions.length === 0 ? (
                            <div className="text-center py-8">
                                <FileAudio className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground">No transcriptions yet</p>
                                <Button className="mt-4" onClick={() => router.push('/')}>
                                    Upload Your First File
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {transcriptions.map((transcription) => (
                                    <div
                                        key={transcription.id}
                                        className="border rounded-lg p-4 space-y-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <FileAudio className="h-5 w-5 text-muted-foreground" />
                                                <div>
                                                    <p className="font-medium">{transcription.filename}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(transcription.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Badge className={getStatusColor(transcription.status)}>
                                                    {getStatusIcon(transcription.status)}
                                                    <span className="ml-1">{transcription.status}</span>
                                                </Badge>
                                                <span className="text-sm text-muted-foreground">
                                                    {transcription.creditsUsed} credit{transcription.creditsUsed !== 1 ? 's' : ''}
                                                </span>
                                            </div>
                                        </div>

                                        {transcription.transcriptionText && (
                                            <div className="bg-muted/50 rounded-md p-3">
                                                <p className="text-sm mb-2 max-h-20 overflow-y-auto">
                                                    {transcription.transcriptionText}
                                                </p>
                                                <div className="flex space-x-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => copyToClipboard(transcription.transcriptionText!)}
                                                    >
                                                        <Copy className="h-4 w-4 mr-1" />
                                                        Copy
                                                    </Button>
                                                    <Button size="sm" variant="outline">
                                                        <Download className="h-4 w-4 mr-1" />
                                                        Download
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    )
}