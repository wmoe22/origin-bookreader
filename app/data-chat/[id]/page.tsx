"use client"

import { AnalysisChat } from '@/components/data-chat/analysis-chat'
import { ChartDisplay } from '@/components/data-chat/chart-display'
import { DataPreview } from '@/components/data-chat/data-preview'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, ArrowLeft, BarChart3, Database, Loader2 } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function DatasetPage() {
    const params = useParams()
    const router = useRouter()
    const [dataset, setDataset] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (params.id) {
            fetchDataset(params.id as string)
        }
    }, [params.id])

    const fetchDataset = async (id: string) => {
        try {
            setIsLoading(true)
            const response = await fetch(`/api/data-chat/datasets/${id}`)

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Dataset not found or may have expired')
                }
                throw new Error('Failed to load dataset')
            }

            const result = await response.json()
            if (result.success) {
                setDataset(result.dataset)
            } else {
                throw new Error(result.error || 'Failed to load dataset')
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to load dataset'
            setError(errorMessage)
            toast.error(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="container mx-auto p-6 max-w-7xl">
                <div className="flex items-center justify-center h-64">
                    <div className="flex items-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <span>Loading dataset...</span>
                    </div>
                </div>
            </div>
        )
    }

    if (error || !dataset) {
        return (
            <div className="container mx-auto p-6 max-w-4xl">
                <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <AlertCircle className="h-8 w-8 text-destructive" />
                        <h1 className="text-2xl font-bold">Dataset Not Found</h1>
                    </div>
                    <p className="text-muted-foreground mb-6">
                        {error || 'The dataset you\'re looking for doesn\'t exist or may have expired.'}
                    </p>
                    <Button onClick={() => router.push('/data-chat')} variant="outline">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Data Chat
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6 max-w-7xl">
            <div className="flex items-center gap-2 mb-6">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/data-chat')}
                    className="mr-2"
                >
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <Database className="h-6 w-6 text-primary" />
                <h1 className="text-2xl font-bold">Data Chat</h1>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">{dataset.filename}</span>
            </div>

            <div className="grid lg:grid-cols-10 gap-6 h-[calc(100vh-200px)]">
                {/* Left Panel - Data & Visualizations (70%) */}
                <div className="lg:col-span-7">
                    <Tabs defaultValue="data" className="h-full flex flex-col">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="data" className="flex items-center gap-2">
                                <Database className="h-4 w-4" />
                                Data Table
                            </TabsTrigger>
                            <TabsTrigger value="charts" className="flex items-center gap-2">
                                <BarChart3 className="h-4 w-4" />
                                Visualizations
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="data" className="flex-1 mt-4 overflow-auto">
                            <DataPreview dataset={dataset} />
                        </TabsContent>

                        <TabsContent value="charts" className="flex-1 mt-4 overflow-auto">
                            <ChartDisplay
                                datasetId={dataset.id}
                                suggestions={dataset.chartSuggestions || []}
                            />
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Right Panel - AI Chat (30%) */}
                <div className="lg:col-span-3">
                    <Card className="h-full py-0">
                        <AnalysisChat
                            datasetId={dataset.id}
                            datasetName={dataset.filename}
                        />
                    </Card>
                </div>
            </div>
        </div>
    )
}