"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface DistributionStepProps {
    data: PublishFormData
    updateData: (data: Partial<PublishFormData>) => void
    onNext: () => void
    onBack: () => void
}

export function DistributionStep({ data, updateData, onNext, onBack }: DistributionStepProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Distribution Details</CardTitle>
                <CardDescription>
                    Publishing information and distribution settings
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    {/* ISBN */}
                    <div className="space-y-2">
                        <Label htmlFor="isbn">ISBN</Label>
                        <Input
                            id="isbn"
                            value={data.distribution.isbn || ""}
                            onChange={(e) => updateData({
                                distribution: {
                                    ...data.distribution,
                                    isbn: e.target.value
                                }
                            })}
                            placeholder="978-3-16-148410-0"
                        />
                    </div>

                    {/* Publication Date */}
                    <div className="space-y-2">
                        <Label htmlFor="publishDate">Publication Date</Label>
                        <Input
                            id="publishDate"
                            type="date"
                            value={data.distribution.publishDate?.toISOString().split('T')[0] || ""}
                            onChange={(e) => updateData({
                                distribution: {
                                    ...data.distribution,
                                    publishDate: new Date(e.target.value)
                                }
                            })}
                        />
                    </div>
                </div>

                {/* Target Audience */}
                <div className="space-y-2">
                    <Label>Target Audience *</Label>
                    <Select
                        value={data.distribution.targetAudience}
                        onValueChange={(value) => updateData({
                            distribution: {
                                ...data.distribution,
                                targetAudience: value as 'CHILDREN' | 'YOUNG_ADULT' | 'ADULT' | 'ALL_AGES'
                            }
                        })}
                    >
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="CHILDREN">Children</SelectItem>
                            <SelectItem value="YOUNG_ADULT">Young Adult</SelectItem>
                            <SelectItem value="ADULT">Adult</SelectItem>
                            <SelectItem value="ALL_AGES">All Ages</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Mature Content */}
                <div className="space-y-2">
                    <Label>Mature Content *</Label>
                    <RadioGroup
                        value={data.distribution.matureContent ? "yes" : "no"}
                        onValueChange={(value) => updateData({
                            distribution: {
                                ...data.distribution,
                                matureContent: value === "yes"
                            }
                        })}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="mature-no" />
                            <Label htmlFor="mature-no" className="font-normal cursor-pointer">
                                No - This book does not contain mature content
                            </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="mature-yes" />
                            <Label htmlFor="mature-yes" className="font-normal cursor-pointer">
                                Yes - This book contains mature content (violence, explicit language, adult themes)
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                {/* Book Language */}
                <div className="space-y-2">
                    <Label htmlFor="language">Book Language *</Label>
                    <Select
                        value={data.distribution.language}
                        onValueChange={(value) => updateData({
                            distribution: {
                                ...data.distribution,
                                language: value
                            }
                        })}
                    >
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="es">Spanish</SelectItem>
                            <SelectItem value="fr">French</SelectItem>
                            <SelectItem value="de">German</SelectItem>
                            <SelectItem value="it">Italian</SelectItem>
                            <SelectItem value="pt">Portuguese</SelectItem>
                            <SelectItem value="zh">Chinese</SelectItem>
                            <SelectItem value="ja">Japanese</SelectItem>
                            <SelectItem value="ko">Korean</SelectItem>
                            <SelectItem value="ru">Russian</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Display Mode */}
                <div className="space-y-2">
                    <Label>Display Mode *</Label>
                    <RadioGroup
                        value={data.distribution.displayMode}
                        onValueChange={(value) => updateData({
                            distribution: {
                                ...data.distribution,
                                displayMode: value as 'AUDIO_ONLY' | 'AUDIO_TEXT_SYNC'
                            }
                        })}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="AUDIO_ONLY" id="audio-only" />
                            <Label htmlFor="audio-only" className="font-normal cursor-pointer">
                                Audio Only
                            </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="AUDIO_TEXT_SYNC" id="audio-text-sync" />
                            <Label htmlFor="audio-text-sync" className="font-normal cursor-pointer">
                                Audio with Text Sync
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="flex justify-between">
                    <Button variant="outline" onClick={onBack}>
                        Back
                    </Button>
                    <Button onClick={onNext}>
                        Next: Payouts & Pricing
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
