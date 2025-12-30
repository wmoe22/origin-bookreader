"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import axios from "axios"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface BuyHoursDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function BuyHoursDialog({ open, onOpenChange }: BuyHoursDialogProps) {
    const [selectedOption, setSelectedOption] = useState<'15hr' | '30hr' | 'custom' | null>(null)
    const [customHours, setCustomHours] = useState([30])
    const [loading, setLoading] = useState(false)

    const calculatePrice = (hours: number) => {
        return (hours * 0.33).toFixed(2)
    }

    const handlePurchase = async (type: '15hr' | '30hr' | 'custom') => {
        setLoading(true)
        try {
            const payload: any = {
                type: 'hours',
                packageId: type,
            }

            if (type === 'custom') {
                payload.customHours = customHours[0]
            }

            const response = await axios.post('/api/stripe/create-checkout-session', payload)

            if (response.data.url) {
                window.location.href = response.data.url
            }
        } catch (error: any) {
            console.error('Purchase error:', error)
            toast.error(error.response?.data?.error || 'Failed to start checkout')
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-black text-white border-gray-800 p-0">
                <div className="p-6">
                    <DialogHeader className="mb-6">
                        <DialogTitle className="text-2xl font-bold">Get More Hours</DialogTitle>
                        <p className="text-gray-400 text-sm mt-2">
                            Choose a package or customize your own
                        </p>
                    </DialogHeader>

                    <div className="space-y-3 mb-6">
                        {/* 15 Hours Package */}
                        <div
                            className={`border rounded-lg p-4 cursor-pointer transition-all ${selectedOption === '15hr'
                                    ? 'border-white bg-gray-900'
                                    : 'border-gray-700 hover:border-gray-600'
                                }`}
                            onClick={() => setSelectedOption('15hr')}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">⏱️</span>
                                    <div>
                                        <div className="font-bold text-lg">15 hours</div>
                                        <div className="text-gray-400 text-sm">Pay as you go</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold">$5.00</div>
                                    <div className="text-gray-400 text-xs">$0.33/hour</div>
                                </div>
                            </div>
                            {selectedOption === '15hr' && (
                                <Button
                                    className="w-full mt-3 bg-white text-black hover:bg-gray-200"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        handlePurchase('15hr')
                                    }}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        'Purchase 15 Hours'
                                    )}
                                </Button>
                            )}
                        </div>

                        {/* 30 Hours Package */}
                        <div
                            className={`border rounded-lg p-4 cursor-pointer transition-all ${selectedOption === '30hr'
                                    ? 'border-white bg-gray-900'
                                    : 'border-gray-700 hover:border-gray-600'
                                }`}
                            onClick={() => setSelectedOption('30hr')}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">⏱️</span>
                                    <div>
                                        <div className="font-bold text-lg">30 hours</div>
                                        <div className="text-gray-400 text-sm">Pay as you go • Best value</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold">$10.00</div>
                                    <div className="text-gray-400 text-xs">$0.33/hour</div>
                                </div>
                            </div>
                            {selectedOption === '30hr' && (
                                <Button
                                    className="w-full mt-3 bg-white text-black hover:bg-gray-200"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        handlePurchase('30hr')
                                    }}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        'Purchase 30 Hours'
                                    )}
                                </Button>
                            )}
                        </div>

                        {/* Custom Hours Package */}
                        <div
                            className={`border rounded-lg p-4 cursor-pointer transition-all ${selectedOption === 'custom'
                                    ? 'border-white bg-gray-900'
                                    : 'border-gray-700 hover:border-gray-600'
                                }`}
                            onClick={() => setSelectedOption('custom')}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">🎚️</span>
                                    <div>
                                        <div className="font-bold text-lg">Custom amount</div>
                                        <div className="text-gray-400 text-sm">Choose 1-100 hours</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold">${calculatePrice(customHours[0])}</div>
                                    <div className="text-gray-400 text-xs">$0.33/hour</div>
                                </div>
                            </div>

                            {selectedOption === 'custom' && (
                                <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm text-gray-400">Hours</span>
                                            <span className="text-lg font-bold">{customHours[0]}</span>
                                        </div>
                                        <Slider
                                            value={customHours}
                                            onValueChange={setCustomHours}
                                            min={1}
                                            max={100}
                                            step={1}
                                            className="w-full"
                                        />
                                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                                            <span>1 hr</span>
                                            <span>100 hrs</span>
                                        </div>
                                    </div>

                                    <Button
                                        className="w-full bg-white text-black hover:bg-gray-200"
                                        onClick={() => handlePurchase('custom')}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            `Purchase ${customHours[0]} Hours for $${calculatePrice(customHours[0])}`
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="text-center text-gray-500 text-xs">
                        Listening time is calculated at 1.0x speed. Secure payment powered by Stripe.
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
