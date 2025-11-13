"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BarChart3, Calendar, Database, FileSpreadsheet, Loader2, RefreshCw, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface Dataset {
    id: string
    filename: string
    originalName: string
    rowCount: number
    columnCount: number
    fileSize: number
    mimeType: string
    status: string
    createdAt: string
    expiresAt: string
}

export function DatasetCards() {
    const router = useRouter()
    const [datasets, setDatasets] = useState<Dataset[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchDatasets()
    }, [])

    const fetchDatasets = async () => {
        try {
            setIsLoading(true)
            const response = await fetch('/api/data-chat/datasets')
            const result = await response.json()

            if (result.success) {
                setDatasets(result.datasets)
            } else {
                throw new Error(result.error || 'Failed to fetch datasets')
            }
        } catch (error) {
            console.error('Error fetching datasets:', error)
            toast.error('Failed to load datasets')
        } finally {
            setIsLoading(false)
        }
    }

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

        if (diffInHours < 1) return 'Just now'
        if (diffInHours < 24) return `${diffInHours}h ago`
        const diffInDays = Math.floor(diffInHours / 24)
        return `${diffInDays}d ago`
    }

    const getTimeUntilExpiry = (expiresAt: string) => {
        const expiry = new Date(expiresAt)
        const now = new Date()
        const diffInHours = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60))

        if (diffInHours < 1) return 'Expires soon'
        if (diffInHours < 24) return `Expires in ${diffInHours}h`
        return 'Expires tomorrow'
    }

    const getFileIcon = (mimeType: string) => {
        if (mimeType === 'text/csv') {
            return <FileSpreadsheet className="h-5 w-5 text-green-600" />
        }
        return <FileSpreadsheet className="h-5 w-5 text-blue-600" />
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'READY':
                return 'bg-green-100 text-green-800 border-green-200'
            case 'PROCESSING':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200'
            case 'FAILED':
                return 'bg-red-100 text-red-800 border-red-200'
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <span>Loading your datasets...</span>
                </div>
            </div>
        )
    }

    if (datasets.length === 0) {
        return (
            <div className="text-center py-12">
                <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No datasets yet</h3>
                <p className="text-muted-foreground">
                    Upload your first CSV or Excel file to get started with data analysis
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Your Datasets</h2>
                <Button variant="outline" size="sm" onClick={fetchDatasets}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {datasets.map((dataset) => (
                    <Card
                        key={dataset.id}
                        className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => router.push(`/data-chat/${dataset.id}`)}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                {getFileIcon(dataset.mimeType)}
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-medium truncate w-10" title={dataset.originalName}>
                                        {dataset.filename}
                                    </h3>
                                    <p className="text-xs w-10 text-muted-foreground truncate">
                                        {dataset.originalName}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline" className={`text-xs ${getStatusColor(dataset.status)}`}>
                                {dataset.status}
                            </Badge>
                        </div>

                        <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                    <Users className="h-3 w-3" />
                                    <span>{dataset.rowCount.toLocaleString()} rows</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <BarChart3 className="h-3 w-3" />
                                    <span>{dataset.columnCount} cols</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span>{formatFileSize(dataset.fileSize)}</span>
                                <span>{formatTimeAgo(dataset.createdAt)}</span>
                            </div>

                            <div className="flex items-center gap-1 text-xs">
                                <Calendar className="h-3 w-3" />
                                <span>{getTimeUntilExpiry(dataset.expiresAt)}</span>
                            </div>
                        </div>

                        <Button
                            className="w-full mt-3"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation()
                                router.push(`/data-chat/${dataset.id}`)
                            }}
                        >
                            Analyze Data
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    )
}