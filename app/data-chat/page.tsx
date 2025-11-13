"use client"

import { DatasetCards } from '@/components/data-chat/dataset-cards'
import { FileUpload } from '@/components/data-chat/file-upload'
import { Card } from "@/components/ui/card"
import { BarChart3, Database, MessageCircle, Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function DataChatPage() {
    const router = useRouter()
    const [isUploading, setIsUploading] = useState(false)
    const [hasDatasets, setHasDatasets] = useState<boolean | null>(null) // null = loading, true/false = has/no datasets

    useEffect(() => {
        checkForDatasets()
    }, [])

    const checkForDatasets = async () => {
        try {
            const response = await fetch('/api/data-chat/datasets')
            const result = await response.json()

            if (result.success) {
                setHasDatasets(result.datasets.length > 0)
            } else {
                setHasDatasets(false)
            }
        } catch (error) {
            console.error('Error checking datasets:', error)
            setHasDatasets(false)
        }
    }

    const handleUploadSuccess = (uploadedDataset: any) => {
        // Redirect to the specific dataset page
        router.push(`/data-chat/${uploadedDataset.id}`)
    }

    const handleUploadStart = () => {
        setIsUploading(true)
    }

    // Show loading state while checking for datasets
    if (hasDatasets === null) {
        return (
            <div className="container mx-auto p-6 max-w-6xl">
                <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Database className="h-8 w-8 text-primary" />
                        <h1 className="text-3xl font-bold">Data Chat</h1>
                    </div>
                </div>
            </div>
        )
    }

    // If user has datasets, show only the dataset cards
    if (hasDatasets) {
        return (
            <div className="container mx-auto p-6 max-w-6xl">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                        <Database className="h-8 w-8 text-primary" />
                        <h1 className="text-3xl font-bold">Data Chat</h1>
                    </div>
                    <div className="max-w-md">

                        <FileUpload
                            onUploadSuccess={handleUploadSuccess}
                            onUploadStart={handleUploadStart}
                            compact={true}
                        />
                    </div>
                </div>

                <DatasetCards />

                <div className='flex justify-end py-4'>


                </div>
            </div>
        )
    }

    // If user has no datasets, show upload widget and feature cards
    return (
        <div className="container mx-auto p-6 max-w-6xl">
            <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-2 mb-4">
                    <Database className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold">Data Chat</h1>
                </div>
                <p className="text-lg text-muted-foreground">
                    Upload your CSV or Excel file to start analyzing and chatting with your data
                </p>
            </div>

            {/* Upload Section */}
            <div className="max-w-6xl mx-auto  flex gap-20 mb-12">
                <FileUpload
                    onUploadSuccess={handleUploadSuccess}
                    onUploadStart={handleUploadStart}
                />
            </div>

            {/* Feature Cards */}
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                <Card className="p-6 text-center">
                    <Upload className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">Upload Data</h3>
                    <p className="text-sm text-muted-foreground">
                        Support for CSV and Excel files up to 10MB
                    </p>
                </Card>

                <Card className="p-6 text-center">
                    <BarChart3 className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">Visualize</h3>
                    <p className="text-sm text-muted-foreground">
                        Generate charts and graphs automatically
                    </p>
                </Card>

                <Card className="p-6 text-center">
                    <MessageCircle className="h-8 w-8 text-primary mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">Chat & Analyze</h3>
                    <p className="text-sm text-muted-foreground">
                        Ask questions and get AI-powered insights
                    </p>
                </Card>
            </div>
        </div>
    )
}