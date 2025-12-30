"use client"

import { PublishFormData } from "@/components/publish-wizard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface PayoutsStepProps {
    data: PublishFormData
    updateData: (data: Partial<PublishFormData>) => void
    onNext: () => void
    onBack: () => void
}

export function PayoutsStep({ data, updateData, onNext, onBack }: PayoutsStepProps) {
    const [stripeConnected, setStripeConnected] = useState(false)

    const calculateEarnings = (price: number) => {
        const mobileEarning = (price * 0.6 * 0.7).toFixed(2) // 60% royalty, 30% store fee
        const webEarning = (price * 0.6).toFixed(2) // 60% royalty, no store fee
        return { mobileEarning, webEarning }
    }

    const { mobileEarning, webEarning } = calculateEarnings(data.publishing.listPrice)

    const handleNext = () => {
        if (!data.publishing.termsAccepted) {
            toast.error("Please accept the Terms of Service")
            return
        }
        if (!data.publishing.contentGuidelinesAccepted) {
            toast.error("Please confirm content guidelines compliance")
            return
        }
        onNext()
    }

    const handleStripeConnect = () => {
        toast.info("Stripe Connect will be available after book submission")
        // You can connect Stripe later from the publishing dashboard
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Payouts</CardTitle>
                <CardDescription>
                    Learn more about our payout program in the <a href="#" className="text-primary underline">FAQs</a>.
                </CardDescription>
            </CardHeader>
            <Separator />
            <CardContent className="space-y-6 pt-6">
                {/* Stripe Connect */}
                <div className="border rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-blue-600 font-bold text-xl">stripe</span>
                        {stripeConnected ? (
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                <span className="text-green-600">Connected</span>
                            </div>
                        ) : (
                            <span className="text-muted-foreground">No account connected</span>
                        )}
                    </div>
                    <Button
                        variant="outline"
                        onClick={handleStripeConnect}
                    >
                        Connect with Stripe
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                    You can connect your Stripe account after submitting your book for review.
                </p>

                {/* Payout Type */}
                <div className="space-y-2">
                    <Label>Payout type <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Learn more about our payment program in the <a href="#" className="text-primary underline">FAQs</a> and <a href="#" className="text-primary underline">payment terms</a>.
                    </p>
                    <Select
                        value={data.publishing.payoutType}
                        onValueChange={(value) => updateData({
                            publishing: {
                                ...data.publishing,
                                payoutType: value as 'NONE' | 'DIRECT_SALE' | 'PER_LISTENER'
                            }
                        })}
                    >
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="DIRECT_SALE">List book for direct sale</SelectItem>
                            <SelectItem value="PER_LISTENER">Earn per engaged listener</SelectItem>
                            <SelectItem value="NONE">No payouts (Free book)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* List Price */}
                <div className="space-y-2">
                    <Label>List price <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Set the price listeners will pay for the book.
                    </p>
                    <p className="text-xs text-muted-foreground italic">
                        You earn a 60% royalty on all sales after store fees and taxes. This price will earn an estimated ${mobileEarning} for books sold on mobile and an estimated ${webEarning} for books sold on web.
                    </p>
                    <Select
                        value={data.publishing.listPrice.toString()}
                        onValueChange={(value) => updateData({
                            publishing: {
                                ...data.publishing,
                                listPrice: parseFloat(value)
                            }
                        })}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select price" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="0">Free</SelectItem>
                            <SelectItem value="0.99">$0.99</SelectItem>
                            <SelectItem value="1.99">$1.99</SelectItem>
                            <SelectItem value="2.99">$2.99</SelectItem>
                            <SelectItem value="3.99">$3.99</SelectItem>
                            <SelectItem value="4.99">$4.99</SelectItem>
                            <SelectItem value="5.99">$5.99</SelectItem>
                            <SelectItem value="6.99">$6.99</SelectItem>
                            <SelectItem value="7.99">$7.99</SelectItem>
                            <SelectItem value="8.99">$8.99</SelectItem>
                            <SelectItem value="9.99">$9.99</SelectItem>
                            <SelectItem value="12.99">$12.99</SelectItem>
                            <SelectItem value="14.99">$14.99</SelectItem>
                            <SelectItem value="19.99">$19.99</SelectItem>
                            <SelectItem value="24.99">$24.99</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Separator />

                {/* Terms of Service */}
                <div className="space-y-2">
                    <Label>Terms of service <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        You must review and accept the <a href="#" className="text-primary underline">Terms of Service</a> and ElevenLabs' <a href="#" className="text-primary underline">Privacy Policy</a> to submit your title to the ElevenReader publishing program.
                    </p>
                    <div className="flex items-center space-x-2 mt-2">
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
                        <Label htmlFor="terms" className="font-normal cursor-pointer text-sm">
                            I agree to the Terms of Service and acknowledge ElevenLabs' Privacy Policy
                        </Label>
                    </div>
                </div>

                {/* Content Guidelines */}
                <div className="space-y-2">
                    <Label>Content guidelines <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Please confirm that the uploaded book complies with our <a href="#" className="text-primary underline">content guidelines</a>. If it does not, we reserve the right to decline the book.
                    </p>
                    <div className="flex items-center space-x-2 mt-2">
                        <Checkbox
                            id="guidelines"
                            checked={data.publishing.contentGuidelinesAccepted}
                            onCheckedChange={(checked) => updateData({
                                publishing: {
                                    ...data.publishing,
                                    contentGuidelinesAccepted: checked as boolean
                                }
                            })}
                        />
                        <Label htmlFor="guidelines" className="font-normal cursor-pointer text-sm">
                            I confirm that the uploaded book complies with the content guidelines
                        </Label>
                    </div>
                </div>

                {/* Copyright Acknowledgements */}
                <div className="space-y-2">
                    <Label>Copyright acknowledgements <span className="text-red-500">*</span></Label>
                    <p className="text-xs text-muted-foreground">
                        Please confirm that you have the necessary rights to publish this work by selecting one of the options below.
                    </p>
                    <RadioGroup
                        value={data.publishing.copyrightType}
                        onValueChange={(value) => updateData({
                            publishing: {
                                ...data.publishing,
                                copyrightType: value as 'PUBLIC_DOMAIN' | 'OWNED'
                            }
                        })}
                        className="mt-2"
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="OWNED" id="copyright-owned" />
                            <Label htmlFor="copyright-owned" className="font-normal cursor-pointer text-sm">
                                I am the copyright owner and hold the necessary publishing rights
                            </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="PUBLIC_DOMAIN" id="copyright-public" />
                            <Label htmlFor="copyright-public" className="font-normal cursor-pointer text-sm">
                                This work is in the public domain
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="flex justify-between pt-4">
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
