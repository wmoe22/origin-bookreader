"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import axios from "axios"
import { ImageIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface BookDetailsStepNewProps {
    data: PublishFormData
    updateData: (data: Partial<PublishFormData>) => void
    onNext: () => void
    onBack: () => void
}

interface AuthorProfile {
    id: string
    displayName: string
}

export function BookDetailsStepNew({ data, updateData, onNext, onBack }: BookDetailsStepNewProps) {
    const [coverUploading, setCoverUploading] = useState(false)
    const [authorProfiles, setAuthorProfiles] = useState<AuthorProfile[]>([])
    const [loadingProfiles, setLoadingProfiles] = useState(true)

    useEffect(() => {
        fetchAuthorProfiles()
    }, [])

    const fetchAuthorProfiles = async () => {
        try {
            const response = await axios.get('/api/author/profiles')
            setAuthorProfiles(response.data.profiles || [])
        } catch (error) {
            console.error('Failed to fetch author profiles:', error)
        } finally {
            setLoadingProfiles(false)
        }
    }

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Cover image must be less than 5MB")
            return
        }

        setCoverUploading(true)
        setTimeout(() => {
            updateData({
                book: {
                    ...data.book,
                    coverUrl: URL.createObjectURL(file)
                }
            })
            setCoverUploading(false)
            toast.success("Cover image uploaded")
        }, 1000)
    }

    const handleNext = () => {
        if (!data.book.title.trim()) {
            toast.error("Please enter book title")
            return
        }
        if (!data.book.coverUrl) {
            toast.error("Please upload a cover image")
            return
        }
        if (!data.book.seriesVolume?.trim()) {
            toast.error("Please enter series volume")
            return
        }
        if (!data.book.authorName.trim()) {
            toast.error("Please enter author name")
            return
        }
        onNext()
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Book details</CardTitle>
                <CardDescription>
                    Add metadata to help readers discover your book on the ElevenReader app.
                </CardDescription>
                <p className="text-sm text-red-500">* Required fields</p>
            </CardHeader>
            <Separator />
            <CardContent className="space-y-6 pt-6">
                {/* Book Title */}
                <div className="space-y-2">
                    <Label htmlFor="title">Book title <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Enter the title of your book as it should appear in the ElevenReader app
                    </p>
                    <Input
                        id="title"
                        value={data.book.title}
                        onChange={(e) => updateData({
                            book: { ...data.book, title: e.target.value }
                        })}
                        placeholder="Enter book title"
                    />
                </div>

                {/* Cover Image */}
                <div className="space-y-2">
                    <div className="border rounded-lg p-4 flex items-center gap-6">
                        {data.book.coverUrl ? (
                            <img
                                src={data.book.coverUrl}
                                alt="Book cover"
                                className="w-24 h-36 object-cover rounded"
                            />
                        ) : (
                            <div className="w-24 h-36 bg-muted rounded flex items-center justify-center">
                                <ImageIcon className="h-8 w-8 text-muted-foreground" />
                            </div>
                        )}
                        <div className="flex-1">
                            <p className="font-medium">Cover image <span className="text-red-500">*</span></p>
                            <p className="text-xs text-muted-foreground mb-3">
                                Recommended dimensions 1200x1800px
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="default"
                                    size="sm"
                                    onClick={() => document.getElementById('cover-upload')?.click()}
                                    disabled={coverUploading}
                                >
                                    {coverUploading ? 'Uploading...' : 'Click to replace'}
                                </Button>
                                <Button variant="outline" size="sm">
                                    Crop image
                                </Button>
                            </div>
                            <input
                                id="cover-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleCoverUpload}
                                className="hidden"
                            />
                        </div>
                    </div>
                </div>

                {/* Subtitle */}
                <div className="space-y-2">
                    <Label htmlFor="subtitle">Subtitle <span className="text-muted-foreground">(Optional)</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Provide a subtitle to complement your book's title.
                    </p>
                    <Input
                        id="subtitle"
                        value={data.book.subtitle || ""}
                        onChange={(e) => updateData({
                            book: { ...data.book, subtitle: e.target.value }
                        })}
                        placeholder="Enter subtitle"
                    />
                </div>

                {/* Edition */}
                <div className="space-y-2">
                    <Label htmlFor="edition">Edition <span className="text-muted-foreground">(Optional)</span></Label>
                    <p className="text-xs text-muted-foreground">
                        An optional edition number for your book.
                    </p>
                    <Input
                        id="edition"
                        value={data.book.edition || ""}
                        onChange={(e) => updateData({
                            book: { ...data.book, edition: e.target.value }
                        })}
                        placeholder="e.g., 2nd Edition"
                    />
                </div>

                {/* Series */}
                <div className="space-y-2">
                    <Label htmlFor="series">Series <span className="text-muted-foreground">(Optional)</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Is this book a part of a series? If a series does not exist we will create one.
                    </p>
                    <Input
                        id="series"
                        value={data.book.series || ""}
                        onChange={(e) => updateData({
                            book: { ...data.book, series: e.target.value }
                        })}
                        placeholder="New series collection"
                    />
                </div>

                {/* Series Volume */}
                <div className="space-y-2">
                    <Label htmlFor="seriesVolume">Series volume <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Which volume is this book in the series?
                    </p>
                    <Input
                        id="seriesVolume"
                        value={data.book.seriesVolume || ""}
                        onChange={(e) => updateData({
                            book: { ...data.book, seriesVolume: e.target.value }
                        })}
                        placeholder="1"
                    />
                </div>

                {/* Author Name */}
                <div className="space-y-2">
                    <Label htmlFor="authorName">Author name <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Enter the author name of the book. You can use different names for various books or create a new profile in Account → Manage profile.
                    </p>
                    <Input
                        id="authorName"
                        value={data.book.authorName}
                        onChange={(e) => updateData({
                            book: { ...data.book, authorName: e.target.value }
                        })}
                        placeholder="Enter author name"
                    />
                </div>

                {/* Author Profile */}
                <div className="space-y-2">
                    <Label htmlFor="authorProfile">Author profile <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Select which author profile this book will be published under.
                    </p>
                    <Select
                        value={data.book.selectedAuthorProfileId || "current"}
                        onValueChange={(value) => updateData({
                            book: { ...data.book, selectedAuthorProfileId: value === "current" ? "" : value }
                        })}
                        disabled={loadingProfiles}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select author profile" />
                        </SelectTrigger>
                        <SelectContent>
                            {/* Current profile being created */}
                            <SelectItem value="current">
                                {data.authorProfile.displayName || "Current Profile"} (Current)
                            </SelectItem>
                            {/* Existing profiles */}
                            {authorProfiles.map((profile) => (
                                <SelectItem key={profile.id} value={profile.id}>
                                    {profile.displayName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {(!data.book.selectedAuthorProfileId || data.book.selectedAuthorProfileId === "") && (
                        <p className="text-xs text-green-600">
                            Using the author profile from step 1: "{data.authorProfile.displayName}"
                        </p>
                    )}
                </div>

                {/* Publisher */}
                <div className="space-y-2">
                    <Label htmlFor="publisher">Publisher <span className="text-muted-foreground">(Optional)</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Enter the publisher of your book.
                    </p>
                    <Input
                        id="publisher"
                        value={data.book.publisher || ""}
                        onChange={(e) => updateData({
                            book: { ...data.book, publisher: e.target.value }
                        })}
                        placeholder="Enter publisher name"
                    />
                </div>

                <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={onBack}>
                        Back
                    </Button>
                    <Button onClick={handleNext}>
                        Next: Distribution
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
