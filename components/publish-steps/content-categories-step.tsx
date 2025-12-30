"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface ContentCategoriesStepProps {
    data: PublishFormData
    updateData: (data: Partial<PublishFormData>) => void
    onNext: () => void
    onBack: () => void
}

const GENRE_OPTIONS = [
    "Fantasy", "Science Fiction", "Mystery", "Thriller", "Romance",
    "Horror", "Historical Fiction", "Literary Fiction", "Young Adult",
    "Biography", "Self-Help", "Business", "History", "Science",
    "Philosophy", "Poetry", "Drama", "Adventure", "Crime"
]

export function ContentCategoriesStep({ data, updateData, onNext, onBack }: ContentCategoriesStepProps) {
    const [genreInput, setGenreInput] = useState("")

    const addGenre = (genre: string) => {
        if (!data.book.genres.includes(genre)) {
            updateData({
                book: {
                    ...data.book,
                    genres: [...data.book.genres, genre]
                }
            })
        }
    }

    const removeGenre = (genre: string) => {
        updateData({
            book: {
                ...data.book,
                genres: data.book.genres.filter(g => g !== genre)
            }
        })
    }

    const handleNext = () => {
        if (!data.book.title.trim()) {
            toast.error("Please enter a book title")
            return
        }
        if (!data.book.description.trim()) {
            toast.error("Please enter a book description")
            return
        }
        if (data.book.genres.length === 0) {
            toast.error("Please select at least one genre")
            return
        }
        onNext()
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Content & Categories</CardTitle>
                <CardDescription>
                    Describe your book and select categories
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="description">Book Description *</Label>
                    <Textarea
                        id="description"
                        value={data.book.description}
                        onChange={(e) => updateData({
                            book: {
                                ...data.book,
                                description: e.target.value
                            }
                        })}
                        placeholder="Write a compelling description of your book..."
                        rows={6}
                    />
                    <p className="text-xs text-muted-foreground">
                        {data.book.description.length} characters
                    </p>
                </div>

                <div className="space-y-2">
                    <Label>Category *</Label>
                    <RadioGroup
                        value={data.book.category}
                        onValueChange={(value) => updateData({
                            book: {
                                ...data.book,
                                category: value as 'FICTION' | 'NON_FICTION'
                            }
                        })}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="FICTION" id="fiction" />
                            <Label htmlFor="fiction" className="font-normal cursor-pointer">Fiction</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="NON_FICTION" id="non-fiction" />
                            <Label htmlFor="non-fiction" className="font-normal cursor-pointer">Non-Fiction</Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="space-y-2">
                    <Label>Genres * (Select at least one)</Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                        {data.book.genres.map((genre) => (
                            <Badge key={genre} variant="secondary" className="gap-1">
                                {genre}
                                <X
                                    className="h-3 w-3 cursor-pointer"
                                    onClick={() => removeGenre(genre)}
                                />
                            </Badge>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {GENRE_OPTIONS.map((genre) => (
                            <Button
                                key={genre}
                                variant={data.book.genres.includes(genre) ? "default" : "outline"}
                                size="sm"
                                onClick={() => data.book.genres.includes(genre) ? removeGenre(genre) : addGenre(genre)}
                            >
                                {genre}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="targetAudience">Target Audience</Label>
                    <p className="text-xs text-muted-foreground mb-2">
                        This will be set in the Distribution step
                    </p>
                </div>

                <div className="flex justify-between">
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
