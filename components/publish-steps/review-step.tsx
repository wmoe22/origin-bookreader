"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2, ImageIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

interface ReviewStepProps {
    data: PublishFormData
    onBack: () => void
}

export function ReviewStep({ data, onBack }: ReviewStepProps) {
    const [submitting, setSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const router = useRouter()

    const handleSubmit = async () => {
        setSubmitting(true)
        try {
            const response = await fetch('/api/publish', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.details || result.error || 'Failed to submit book')
            }

            setSubmitted(true)
            toast.success('Book submitted for review!')

            setTimeout(() => {
                router.push('/publish')
            }, 2000)
        } catch (error) {
            console.error('Error submitting book:', error)
            toast.error(error instanceof Error ? error.message : 'Failed to submit book')
        } finally {
            setSubmitting(false)
        }
    }

    if (submitted) {
        return (
            <Card>
                <CardContent className="py-12 text-center">
                    <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Book Submitted!</h2>
                    <p className="text-muted-foreground mb-4">
                        Your book has been submitted for review. We'll notify you once it's approved.
                    </p>
                    <Button onClick={() => router.push('/publish')}>
                        Go to Publishing Dashboard
                    </Button>
                </CardContent>
            </Card>
        )
    }

    const getTargetAudienceLabel = (value: string) => {
        const labels: Record<string, string> = {
            'CHILDREN': 'Children',
            'YOUNG_ADULT': 'Young Adult',
            'ADULT': 'Adult',
            'ALL_AGES': 'All Ages'
        }
        return labels[value] || value
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Finalize and preview audio</CardTitle>
                <CardDescription>
                    Confirm your book is ready and submit for review.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="space-y-6 pt-6">
                {/* Book Preview */}
                <div className="flex gap-6">
                    {data.book.coverUrl ? (
                        <img
                            src={data.book.coverUrl}
                            alt="Book cover"
                            className="w-32 h-48 object-cover rounded shadow"
                        />
                    ) : (
                        <div className="w-32 h-48 bg-muted rounded flex items-center justify-center">
                            <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        </div>
                    )}
                    <div>
                        <h3 className="text-xl font-bold">{data.book.title}</h3>
                        {data.book.subtitle && (
                            <p className="text-muted-foreground">{data.book.subtitle}</p>
                        )}
                        <p className="text-sm mt-2">by {data.book.authorName}</p>
                        {data.book.series && (
                            <p className="text-sm text-muted-foreground">
                                {data.book.series} - Volume {data.book.seriesVolume}
                            </p>
                        )}
                    </div>
                </div>

                <Separator />

                {/* Author Profile */}
                <div>
                    <h3 className="font-semibold mb-3">Author Profile</h3>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                            <dt className="text-muted-foreground">Display Name</dt>
                            <dd>{data.authorProfile.displayName}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Language</dt>
                            <dd>{data.authorProfile.language.toUpperCase()}</dd>
                        </div>
                        {data.authorProfile.websiteUrl && (
                            <div>
                                <dt className="text-muted-foreground">Website</dt>
                                <dd>{data.authorProfile.websiteUrl}</dd>
                            </div>
                        )}
                    </dl>
                </div>

                <Separator />

                {/* Book Details */}
                <div>
                    <h3 className="font-semibold mb-3">Book Details</h3>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                            <dt className="text-muted-foreground">Title</dt>
                            <dd>{data.book.title}</dd>
                        </div>
                        {data.book.subtitle && (
                            <div>
                                <dt className="text-muted-foreground">Subtitle</dt>
                                <dd>{data.book.subtitle}</dd>
                            </div>
                        )}
                        {data.book.edition && (
                            <div>
                                <dt className="text-muted-foreground">Edition</dt>
                                <dd>{data.book.edition}</dd>
                            </div>
                        )}
                        {data.book.series && (
                            <div>
                                <dt className="text-muted-foreground">Series</dt>
                                <dd>{data.book.series} (Vol. {data.book.seriesVolume})</dd>
                            </div>
                        )}
                        <div>
                            <dt className="text-muted-foreground">Author Name</dt>
                            <dd>{data.book.authorName}</dd>
                        </div>
                        {data.book.publisher && (
                            <div>
                                <dt className="text-muted-foreground">Publisher</dt>
                                <dd>{data.book.publisher}</dd>
                            </div>
                        )}
                    </dl>
                </div>

                <Separator />

                {/* Distribution */}
                <div>
                    <h3 className="font-semibold mb-3">Distribution</h3>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                        {data.distribution.isbn && (
                            <div>
                                <dt className="text-muted-foreground">ISBN</dt>
                                <dd>{data.distribution.isbn}</dd>
                            </div>
                        )}
                        {data.distribution.publishDate && (
                            <div>
                                <dt className="text-muted-foreground">Publication Date</dt>
                                <dd>{new Date(data.distribution.publishDate).toLocaleDateString()}</dd>
                            </div>
                        )}
                        <div>
                            <dt className="text-muted-foreground">Target Audience</dt>
                            <dd>{getTargetAudienceLabel(data.distribution.targetAudience)}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Mature Content</dt>
                            <dd>{data.distribution.matureContent ? 'Yes' : 'No'}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Language</dt>
                            <dd>{data.distribution.language.toUpperCase()}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Display Mode</dt>
                            <dd>{data.distribution.displayMode.replace('_', ' ')}</dd>
                        </div>
                    </dl>
                </div>

                <Separator />

                {/* Pricing */}
                <div>
                    <h3 className="font-semibold mb-3">Pricing & Payouts</h3>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                            <dt className="text-muted-foreground">Payout Type</dt>
                            <dd>{data.publishing.payoutType.replace('_', ' ')}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">List Price</dt>
                            <dd>${data.publishing.listPrice.toFixed(2)}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Copyright</dt>
                            <dd>{data.publishing.copyrightType.replace('_', ' ')}</dd>
                        </div>
                    </dl>
                </div>

                <Separator />

                <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={onBack}>
                        Back
                    </Button>
                    <Button onClick={handleSubmit} disabled={submitting}>
                        {submitting ? 'Submitting...' : 'Submit for Review'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
