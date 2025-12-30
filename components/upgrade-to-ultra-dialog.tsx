"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import axios from "axios"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { BuyHoursDialog } from "./buy-hours-dialog"

interface UpgradeToUltraDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    userPlan?: 'FREE' | 'BASIC' | 'ULTRA'
}

export function UpgradeToUltraDialog({ open, onOpenChange, userPlan = 'FREE' }: UpgradeToUltraDialogProps) {
    const [isAnnual, setIsAnnual] = useState(true)
    const [buyHoursOpen, setBuyHoursOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleUpgradeToUltra = async () => {
        setLoading(true)
        try {
            const response = await axios.post('/api/stripe/create-checkout-session', {
                type: 'subscription',
            })

            if (response.data.url) {
                window.location.href = response.data.url
            }
        } catch (error: any) {
            console.error('Upgrade error:', error)
            toast.error(error.response?.data?.error || 'Failed to start checkout')
            setLoading(false)
        }
    }

    const isUltraUser = userPlan === 'ULTRA'

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl  bg-black text-white border-gray-800 p-0">
                <div className="p-6">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-2xl font-bold">Upgrade to Ultra</DialogTitle>
                    </DialogHeader>

                    <div className="border border-gray-700 rounded-lg p-6 mb-4">
                        <p className="text-gray-400 mb-4">Level up your listening experience</p>

                        <div className="mb-4">
                            <div className="text-4xl font-bold mb-1">
                                ${isAnnual ? '99.00' : '11.00'}<span className="text-lg font-normal text-gray-400">/{isAnnual ? 'yr' : 'mo'}</span>
                            </div>
                            <p className="text-gray-400 text-sm">
                                {isAnnual ? 'Your best value — $8.25/mo, billed annually.' : 'Billed monthly'}
                            </p>
                        </div>

                        <div className="flex items-center gap-3 mb-6">
                            <Switch checked={isAnnual} onCheckedChange={setIsAnnual} />
                            <span className="font-medium text-sm">Annual billing</span>
                            {isAnnual && (
                                <span className="bg-teal-500 text-black text-xs font-bold px-2 py-1 rounded-full">
                                    3 months free
                                </span>
                            )}
                        </div>

                        <div className="space-y-2 text-sm text-gray-300">
                            <div className="flex items-center gap-2">
                                <span>🎧</span>
                                <span>Unlimited, 24/7 listening time*</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span>🎭</span>
                                <span>Listen with 500+ ultra-natural voices</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span>👤</span>
                                <span>Download to listen offline</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span>✨</span>
                                <span>Skip headers, footers, and more</span>
                            </div>
                        </div>
                    </div>

                    {isUltraUser ? (
                        <div className="bg-green-900/20 border border-green-700 rounded-lg p-4 mb-4">
                            <p className="text-green-400 text-center font-medium">
                                ✓ You already have Ultra subscription
                            </p>
                        </div>
                    ) : (
                        <Button
                            className="w-full bg-white text-black hover:bg-gray-200 font-semibold py-5 text-base rounded-lg mb-4"
                            onClick={handleUpgradeToUltra}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                'Upgrade to Ultra'
                            )}
                        </Button>
                    )}

                    {!isUltraUser && (
                        <div className="text-center mb-4">
                            <button
                                className="text-gray-400 text-sm flex items-center justify-center gap-1 mx-auto hover:text-white transition-colors"
                                onClick={() => {
                                    onOpenChange(false)
                                    setBuyHoursOpen(true)
                                }}
                            >
                                Or get more hours
                                <span className="transform rotate-90 text-xs">›</span>
                            </button>
                        </div>
                    )}

                    <p className="text-center text-gray-500 text-xs">
                        Listening time is calculated at 1.0x speed. 'Unlimited' means up to 24 hours per day.
                    </p>
                </div>
            </DialogContent>

            <BuyHoursDialog open={buyHoursOpen} onOpenChange={setBuyHoursOpen} />
        </Dialog>
    )
}
