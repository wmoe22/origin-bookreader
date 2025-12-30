"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"

interface LegalStepProps {
    data: PublishFormData
    updateData: (data: Partial<PublishFormData>) => void
    onNext: () => void
    onBack: () => void
}

export function LegalStep({ data, updateData, onNext, onBack }: LegalStepProps) {
    const handleNext = () => {
        if (!data.publishing.contentGuidelinesAccepted || !data.publishing.termsAccepted) {
            toast.error("Please accept all agreements to continue")
            return
        }
        onNext()
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Legal & Copyright</CardTitle>
                <CardDescription>
                    Confirm your rights and accept terms
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Copyright Acknowledgement *</Label>
                    <RadioGroup
                        value={data.publishing.copyrightType}
                        onValueChange={(value) => updateData({
                            publishing: {
                                ...data.publishing,
                                copyrightType: value as 'PUBLIC_DOMAIN' | 'OWNED'
                            }
                        })}
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="PUBLIC_DOMAIN" id="public-domain" />
                            <Label htmlFor="public-domain" className="font-normal cursor-pointer">
                                This work is in the public domain
                            </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="OWNED" id="owned" />
                            <Label htmlFor="owned" className="font-normal cursor-pointer">
                                I am the copyright owner and hold the necessary publishing rights
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="space-y-4 p-4 bg-muted rounded-lg">
                    <div className="flex items-start space-x-2">
                        <Checkbox
                            id="contentGuidelines"
                            checked={data.publishing.contentGuidelinesAccepted}
                            onCheckedChange={(checked) => updateData({
                                publishing: {
                                    ...data.publishing,
                                    contentGuidelinesAccepted: checked as boolean
                                }
                            })}
                        />
                        <Label htmlFor="contentGuidelines" className="font-normal cursor-pointer leading-relaxed">
                            I confirm that this content complies with the Content Guidelines and does not contain prohibited material
                        </Label>
                    </div>

                    <div className="flex items-start space-x-2">
                        <Checkbox
                            id="terms"
                            checked={data.publishing.termsAccepted}
                            onCheckedChange={(checked) => updateData({
                                publishing: {
                                    ...data.publishing,
                                    termsAccepted: checked as boolean
                                }
                            })}
                        />
                        <Label htmlFor="terms" className="font-normal cursor-pointer leading-relaxed">
                            I accept the Terms of Service and Publishing Agreement
                        </Label>
                    </div>
                </div>

                <div className="flex justify-between">
                    <Button variant="outline" onClick={onBack}>
                        Back
                    </Button>
                    <Button onClick={handleNext}>
                        Next: Review & Submit
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
