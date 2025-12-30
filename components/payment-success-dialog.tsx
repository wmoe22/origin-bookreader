"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle2 } from "lucide-react"

interface PaymentSuccessDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    hoursAdded?: number
    totalHours?: number
    isSubscription?: boolean
}

export function PaymentSuccessDialog({
    open,
    onOpenChange,
    hoursAdded,
    totalHours,
    isSubscription = false,
}: PaymentSuccessDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md bg-black text-white border-gray-800">
                <div className="text-center py-6">
                    <div className="flex justify-center mb-4">
                        <CheckCircle2 className="h-16 w-16 text-green-500" />
                    </div>

                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-2xl font-bold text-center">
                            {isSubscription ? 'Welcome to Ultra!' : 'Payment Successful!'}
                        </DialogTitle>
                    </DialogHeader>

                    {isSubscription ? (
                        <div className="space-y-3 mb-6">
                            <p className="text-gray-300">
                                Your Ultra subscription is now active
                            </p>
                            <div className="bg-gray-900 rounded-lg p-4 space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-300">
                                    <span>🎧</span>
                                    <span>Unlimited listening time</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                    <span>🎭</span>
                                    <span>500+ ultra-natural voices</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                    <span>👤</span>
                                    <span>Download to listen offline</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                    <span>✨</span>
                                    <span>Skip headers, footers, and more</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 mb-6">
                            <p className="text-gray-300">
                                Your listening hours have been added to your account
                            </p>
                            <div className="bg-gray-900 rounded-lg p-4">
                                <div className="text-sm text-gray-400 mb-1">Hours Added</div>
                                <div className="text-3xl font-bold text-green-500">
                                    +{hoursAdded} hours
                                </div>
                                {totalHours !== undefined && (
                                    <div className="text-sm text-gray-400 mt-2">
                                        New balance: {totalHours} hours
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <Button
                        className="w-full bg-white text-black hover:bg-gray-200 font-semibold"
                        onClick={() => onOpenChange(false)}
                    >
                        Continue
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
