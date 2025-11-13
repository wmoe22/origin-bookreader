'use client'

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Globe, MessageSquare, Settings, Sparkles } from "lucide-react"
import { useState } from "react"

interface TranscriptionOptions {
    model: string
    language: string
    // Essential options (always enabled)
    smart_format: boolean
    punctuate: boolean
    paragraphs: boolean
    utterances: boolean
    diarize: boolean
    filler_words: boolean
    // Optional features
    summarize: boolean
    topics: boolean
    intents: boolean
    detect_entities: boolean
    sentiment: boolean
}

interface TranscriptionOptionsProps {
    options: TranscriptionOptions
    onOptionsChange: (options: TranscriptionOptions) => void
    onStartTranscription: () => void
    isTranscribing: boolean
}

import { ALL_MODEL_DETAILS, LanguageEntry } from "@/constants/models"

// Extract models from the constants with categories
const MODELS = Object.entries(ALL_MODEL_DETAILS).map(([key, value]) => ({
    value: key,
    label: key.charAt(0).toUpperCase() + key.slice(1).replace('-', ' '),
    description: value.description,
    languages: value.languages,
    category: key.startsWith('nova') ? 'Nova (Recommended)' :
        key.startsWith('whisper') ? 'Whisper (OpenAI)' :
            'Deepgram Classic'
}))

// Group models by category
const GROUPED_MODELS = MODELS.reduce((acc, model) => {
    if (!acc[model.category]) {
        acc[model.category] = []
    }
    acc[model.category].push(model)
    return acc
}, {} as Record<string, typeof MODELS>)

// Helper function to get languages for selected model
const getLanguagesForModel = (modelKey: string): LanguageEntry[] => {
    return ALL_MODEL_DETAILS[modelKey]?.languages || []
}

export function TranscriptionOptions({
    options,
    onOptionsChange,
    onStartTranscription,
    isTranscribing
}: TranscriptionOptionsProps) {
    const [showAdvancedDialog, setShowAdvancedDialog] = useState(false)

    const updateOption = (key: keyof TranscriptionOptions, value: any) => {
        // If model changes, reset language to first available for that model
        if (key === 'model') {
            const modelLanguages = getLanguagesForModel(value)
            const firstLanguageCode = modelLanguages[0]?.codes[0] || 'en-US'
            onOptionsChange({
                ...options,
                [key]: value,
                language: firstLanguageCode
            })
        } else {
            onOptionsChange({
                ...options,
                [key]: value
            })
        }
    }

    const currentModelLanguages = getLanguagesForModel(options.model)

    // Helper to format language display
    const formatLanguageLabel = (lang: LanguageEntry) => {
        const primaryCode = lang.codes[0]
        const description = lang.description ? ` ${lang.description}` : ''
        return `${lang.name}${description}`
    }

    const getEnabledFeaturesCount = () => {
        const optionalFeatures = ['summarize', 'topics', 'intents', 'detect_entities', 'sentiment']
        return optionalFeatures.filter(feature => options[feature as keyof TranscriptionOptions]).length
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Transcription Settings
                </CardTitle>
                <CardDescription>
                    Configure language, model, and advanced features
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Basic Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="language">Language</Label>
                            <Badge variant="outline" className="text-xs">
                                {currentModelLanguages.length} available
                            </Badge>
                        </div>
                        <Select
                            value={options.language}
                            onValueChange={(value) => updateOption('language', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                                {currentModelLanguages.map((lang) => (
                                    <SelectItem key={lang.codes[0]} value={lang.codes[0]}>
                                        <div className="flex items-center truncate gap-2">
                                            <Globe className="h-4 w-4" />
                                            {formatLanguageLabel(lang)}
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="model">Model</Label>
                        <Select
                            value={options.model}
                            onValueChange={(value) => updateOption('model', value)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select model" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(GROUPED_MODELS).map(([category, models]) => (
                                    <div key={category}>
                                        <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                                            {category}
                                        </div>
                                        {models.map((model) => (
                                            <SelectItem key={model.value} value={model.value}>
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">{model.label}</span>
                                                        <Badge variant="outline" className="text-xs">
                                                            {model.languages.length} languages
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </div>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Model Info */}
                <div className="bg-muted/50 rounded-lg p-3 text-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <Brain className="h-4 w-4 text-primary" />
                        <span className="font-medium">Current Model: {options.model}</span>
                    </div>
                    <p className="text-muted-foreground text-xs">
                        {ALL_MODEL_DETAILS[options.model]?.description}
                    </p>
                </div>

                {/* Essential Features (Always Enabled) */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <Label className="text-sm font-medium">Essential Features (Always Enabled)</Label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Badge variant="secondary" className="justify-center">Smart Format</Badge>
                        <Badge variant="secondary" className="justify-center">Punctuation</Badge>
                    </div>
                </div>

                {/* Advanced Features Dialog */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Brain className="h-4 w-4 text-primary" />
                            <Label className="text-sm font-medium">Advanced Features</Label>
                            {getEnabledFeaturesCount() > 0 && (
                                <Badge variant="outline" className="text-xs">
                                    {getEnabledFeaturesCount()} enabled
                                </Badge>
                            )}
                        </div>
                        <Dialog open={showAdvancedDialog} onOpenChange={setShowAdvancedDialog}>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    Configure
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>Advanced Transcription Features</DialogTitle>
                                    <DialogDescription>
                                        Enable additional AI-powered analysis features
                                    </DialogDescription>
                                </DialogHeader>

                                <Tabs defaultValue="analysis" className="w-full">
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="analysis">Analysis</TabsTrigger>
                                        <TabsTrigger value="formatting">Formatting</TabsTrigger>
                                        <TabsTrigger value="speaker">Speaker</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="analysis" className="space-y-4">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Summarization</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Generate a summary of the content
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.summarize}
                                                    onCheckedChange={(checked) => updateOption('summarize', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Topic Detection</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Identify main topics discussed
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.topics}
                                                    onCheckedChange={(checked) => updateOption('topics', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Intent Recognition</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Detect speaker intentions and goals
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.intents}
                                                    onCheckedChange={(checked) => updateOption('intents', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Entity Detection</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Identify names, places, organizations
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.detect_entities}
                                                    onCheckedChange={(checked) => updateOption('detect_entities', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Sentiment Analysis</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Analyze emotional tone and sentiment
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.sentiment}
                                                    onCheckedChange={(checked) => updateOption('sentiment', checked)}
                                                />
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="formatting" className="space-y-4">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Paragraphs</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Structure text into paragraphs
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.paragraphs}
                                                    onCheckedChange={(checked) => updateOption('paragraphs', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Utterances</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Break down into individual utterances
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.utterances}
                                                    onCheckedChange={(checked) => updateOption('utterances', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Remove Filler Words</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Remove "um", "uh", and other fillers
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.filler_words}
                                                    onCheckedChange={(checked) => updateOption('filler_words', checked)}
                                                />
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="speaker" className="space-y-4">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="space-y-0.5">
                                                    <Label className="text-base">Speaker Diarization</Label>
                                                    <p className="text-sm text-muted-foreground">
                                                        Identify and separate different speakers
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={options.diarize}
                                                    onCheckedChange={(checked) => updateOption('diarize', checked)}
                                                />
                                            </div>
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                <div className="flex justify-end">
                                    <Button onClick={() => setShowAdvancedDialog(false)}>
                                        Done
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Start Transcription Button */}
                <Button
                    onClick={onStartTranscription}
                    disabled={isTranscribing}
                    className="w-full"
                    size="lg"
                >
                    {isTranscribing ? (
                        <>
                            <MessageSquare className="mr-2 h-4 w-4 animate-pulse" />
                            Transcribing...
                        </>
                    ) : (
                        <>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Start Transcription
                        </>
                    )}
                </Button>
            </CardContent>
        </Card>
    )
}