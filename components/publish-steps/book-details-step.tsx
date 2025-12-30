"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { User } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface BookDetailsStepProps {
    data: PublishFormData
    updateData: (data: Partial<PublishFormData>) => void
    onNext: () => void
}

export function BookDetailsStep({ data, updateData, onNext }: BookDetailsStepProps) {
    const [authorImageUploading, setAuthorImageUploading] = useState(false)

    const handleAuthorImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Author image must be less than 2MB")
            return
        }

        setAuthorImageUploading(true)
        // TODO: Upload to Supabase Storage
        // For now, just use a placeholder
        setTimeout(() => {
            updateData({
                authorProfile: {
                    ...data.authorProfile,
                    avatarUrl: URL.createObjectURL(file)
                }
            })
            setAuthorImageUploading(false)
            toast.success("Author image uploaded")
        }, 1000)
    }

    const handleNext = () => {
        if (!data.authorProfile.displayName.trim()) {
            toast.error("Please enter author profile name")
            return
        }
        if (!data.authorProfile.language) {
            toast.error("Please select a language")
            return
        }
        onNext()
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Author Profile</CardTitle>
                <CardDescription>
                    Create your author profile. * Required fields
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Author Image */}
                <div className="space-y-2">
                    <Label htmlFor="authorImage">Author Image</Label>
                    <div className="flex items-center gap-4">
                        {data.authorProfile.avatarUrl ? (
                            <img
                                src={data.authorProfile.avatarUrl}
                                alt="Author"
                                className="w-20 h-20 object-cover rounded-full border"
                            />
                        ) : (
                            <div className="w-20 h-20 bg-muted rounded-full border flex items-center justify-center">
                                <User className="h-8 w-8 text-muted-foreground" />
                            </div>
                        )}
                        <div>
                            <Input
                                id="authorImage"
                                type="file"
                                accept="image/*"
                                onChange={handleAuthorImageUpload}
                                disabled={authorImageUploading}
                                className="max-w-xs"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                                Upload photo
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {/* Author Profile Name */}
                    <div className="space-y-2">
                        <Label htmlFor="authorName">Author profile name *</Label>
                        <Input
                            id="authorName"
                            value={data.authorProfile.displayName}
                            onChange={(e) => updateData({
                                authorProfile: {
                                    ...data.authorProfile,
                                    displayName: e.target.value
                                }
                            })}
                            placeholder="Enter the name that will be displayed for your author profile"
                        />
                        <p className="text-xs text-muted-foreground">
                            Enter the name that will be displayed for your author profile. You may publish books with different pen names under this same profile.
                        </p>
                    </div>

                    {/* Language */}
                    <div className="space-y-2">
                        <Label htmlFor="language">Language *</Label>
                        <Select
                            value={data.authorProfile.language}
                            onValueChange={(value) => updateData({
                                authorProfile: {
                                    ...data.authorProfile,
                                    language: value
                                }
                            })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select the language of the author profile" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="en">English</SelectItem>
                                <SelectItem value="es">Spanish</SelectItem>
                                <SelectItem value="fr">French</SelectItem>
                                <SelectItem value="de">German</SelectItem>
                                <SelectItem value="it">Italian</SelectItem>
                                <SelectItem value="pt">Portuguese</SelectItem>
                                <SelectItem value="ru">Russian</SelectItem>
                                <SelectItem value="ja">Japanese</SelectItem>
                                <SelectItem value="ko">Korean</SelectItem>
                                <SelectItem value="zh">Chinese</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Author Website */}
                    <div className="space-y-2">
                        <Label htmlFor="authorWebsite">Author website (optional)</Label>
                        <Input
                            id="authorWebsite"
                            value={data.authorProfile.websiteUrl || ""}
                            onChange={(e) => updateData({
                                authorProfile: {
                                    ...data.authorProfile,
                                    websiteUrl: e.target.value
                                }
                            })}
                            placeholder="https://yourwebsite.com"
                            type="url"
                        />
                    </div>

                    {/* Author Bio */}
                    <div className="space-y-2">
                        <Label htmlFor="authorBio">Author bio (optional)</Label>
                        <Textarea
                            id="authorBio"
                            value={data.authorProfile.bio || ""}
                            onChange={(e) => updateData({
                                authorProfile: {
                                    ...data.authorProfile,
                                    bio: e.target.value
                                }
                            })}
                            placeholder="Tell readers about yourself..."
                            rows={4}
                        />
                        <p className="text-xs text-muted-foreground">
                            This will be displayed on your author profile page
                        </p>
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button onClick={handleNext}>
                        Continue
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
