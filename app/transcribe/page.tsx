'use client'

import { FileList } from "@/components/file-list"
import { FileUpload } from "@/components/file-upload"
import ModelsNLanguages from "@/components/models-n-languages"
import { TranscriptionPanel } from "@/components/transcription-panel"
import { Button } from "@/components/ui/button"
import { ALL_MODEL_DETAILS } from "@/constants/models"
import { useAuthInit, useFetchUserCredits } from '@/hooks/use-auth-init'
import { BreadcrumbProvider, useBreadcrumbs } from '@/hooks/use-breadcrumbs'
import { useAuthStore } from '@/store/auth-store'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

function Transcribe() {
    const { user, loading } = useAuthStore()
    const { setBreadcrumbs } = useBreadcrumbs()
    const router = useRouter()
    const [isSidebarOpen, setIsSidebarOpen] = useState(true)
    const [uploadedFiles, setUploadedFiles] = useState<any[]>([])
    const [selectedFile, setSelectedFile] = useState<any>(null)
    const [showLanguageDialog, setShowLanguageDialog] = useState(false);

    const [selectedLanguageModel, setSelectedLanguageModel] = useState(
        Object.keys(ALL_MODEL_DETAILS)[0] // Default to the first model
    );

    const currentModelDetails = ALL_MODEL_DETAILS[selectedLanguageModel];
    const currentLanguages = currentModelDetails?.languages || [];
    const currentModelDescription = currentModelDetails?.description || "No description available.";
    // Initialize auth and fetch credits
    useAuthInit()
    useFetchUserCredits()

    useEffect(() => {
        // Set breadcrumbs for home page
        setBreadcrumbs([
            { label: 'Home', href: '/' },
            { label: 'Upload & Transcribe' }
        ])
    }, [setBreadcrumbs])

    const handleFileUpload = (file: any) => {
        setUploadedFiles(prev => [file, ...prev])
    }

    const handleFileDelete = (fileId: string) => {
        setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
        if (selectedFile?.id === fileId) {
            setSelectedFile(null)
        }
    }

    const handleFileSelect = (file: any) => {
        setSelectedFile(file)
    }

    const handleTranscriptionComplete = (result: any) => {
        // Handle transcription completion
        console.log('Transcription completed:', result)
    }

    // Show loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">Loading...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-background">
                <div className="container mx-auto px-4 py-16">
                    <div className="text-center max-w-4xl mx-auto">
                        <h1 className="text-4xl md:text-6xl font-bold mb-6">
                            Convert Audio to Text with{' '}
                            <span className="text-primary">AI Precision</span>
                        </h1>
                        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                            Transform your audio and video files into accurate text transcriptions using advanced AI technology.
                            Fast, reliable, and secure.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => router.push('/sign-up')}
                                className="bg-primary text-primary-foreground px-8 py-3 rounded-md font-medium hover:bg-primary/90 transition-colors"
                            >
                                Get Started Free
                            </button>
                            <button
                                onClick={() => router.push('/login')}
                                className="border border-border px-8 py-3 rounded-md font-medium hover:bg-muted transition-colors"
                            >
                                Sign In
                            </button>
                        </div>
                    </div>

                    <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        <div className="text-center p-6">
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold mb-2">High Accuracy</h3>
                            <p className="text-muted-foreground">Advanced AI models ensure precise transcription of your audio content.</p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
                            <p className="text-muted-foreground">Get your transcriptions in minutes, not hours.</p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
                            <p className="text-muted-foreground">Your files are processed securely and deleted after transcription.</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    }



    return (
        <>

            <div className="flex flex-1 flex-col gap-4 p-4 ">
                <div className="flex gap-4 min-h-[calc(100vh-8rem)]">
                    {/* Files Panel */}
                    {isSidebarOpen && (
                        <div className="w-[30%] bg-muted/50 rounded-xl p-6 transition-all duration-300 ease-in-out">
                            <h2 className="text-lg font-semibold mb-4">Your Files</h2>

                            <FileList
                                files={uploadedFiles}
                                onFileDelete={handleFileDelete}
                                onFileSelect={handleFileSelect}
                                selectedFileId={selectedFile?.id}
                            />
                        </div>
                    )}

                    {/* Main Content */}
                    <div className="flex-1 bg-muted/50 rounded-xl p-6 transition-all duration-300 ease-in-out">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                    className="flex items-center gap-2"
                                >
                                    <svg
                                        className={`w-4 h-4 transition-transform duration-200 ${isSidebarOpen ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                    {isSidebarOpen ? 'Hide Files' : 'Show Files'}
                                </Button>
                                <h2 className="text-lg font-semibold">Upload & Transcribe</h2>
                            </div>
                            <Button
                                variant={"outline"}
                                onClick={() => setShowLanguageDialog(true)}
                            >
                                Supported Languages
                            </Button>
                        </div>

                        <ModelsNLanguages currentLanguages={currentLanguages} currentModelDescription={currentModelDescription} currentModelDetails={currentModelDetails} selectedLanguageModel={selectedLanguageModel} setSelectedLanguageModel={setSelectedLanguageModel} setShowLanguageDialog={setShowLanguageDialog} showLanguageDialog={showLanguageDialog} />
                        <div className="space-y-6">
                            {!selectedFile ? (
                                <FileUpload onUploadComplete={handleFileUpload} />
                            ) : (
                                <TranscriptionPanel
                                    file={selectedFile}
                                    onTranscriptionComplete={handleTranscriptionComplete}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default function Home() {
    return (
        <BreadcrumbProvider>
            <Transcribe />
        </BreadcrumbProvider>
    )
}