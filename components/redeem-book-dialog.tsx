"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface RedeemBookDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function RedeemBookDialog({ open, onOpenChange }: RedeemBookDialogProps) {
    const [redeemCode, setRedeemCode] = useState("")
    const [redeeming, setRedeeming] = useState(false)

    const handleRedeem = async () => {
        if (!redeemCode.trim()) {
            toast.error("Please enter a code")
            return
        }

        setRedeeming(true)
        try {
            const response = await fetch('/api/redeem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: redeemCode })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to redeem code')
            }

            toast.success(data.message || 'Code redeemed successfully!')
            setRedeemCode("")
            onOpenChange(false)
        } catch (error) {
            console.error("Redeem error:", error)
            toast.error(error instanceof Error ? error.message : 'Failed to redeem code')
        } finally {
            setRedeeming(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-black text-white border-gray-800 p-0">
                <button
                    onClick={() => onOpenChange(false)}
                    className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none z-50"
                >
                    <X className="h-6 w-6" />
                    <span className="sr-only">Close</span>
                </button>

                <div className="p-12">
                    <DialogHeader className="mb-8">
                        <DialogTitle className="text-4xl font-bold text-center">Redeem a book</DialogTitle>
                    </DialogHeader>

                    <div className="flex flex-col items-center mb-8">
                        {/* Book icon */}
                        <div className="mb-8">
                            <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="text-gray-600">
                                <rect x="30" y="20" width="50" height="70" rx="2" fill="currentColor" opacity="0.6" />
                                <rect x="35" y="25" width="40" height="60" rx="1" fill="currentColor" opacity="0.4" />
                                <rect x="40" y="30" width="50" height="70" rx="2" fill="currentColor" />
                                <rect x="40" y="35" width="5" height="55" fill="currentColor" opacity="0.3" />
                            </svg>
                        </div>

                        <p className="text-gray-400 text-center text-lg mb-8">
                            Enter a redemption code to add a purchased book to your library.
                        </p>

                        <div className="w-full max-w-xl mb-8">
                            <Input
                                type="text"
                                placeholder="Enter redeem code"
                                value={redeemCode}
                                onChange={(e) => setRedeemCode(e.target.value)}
                                className="bg-black border-gray-700 text-white placeholder:text-gray-500 h-14 text-lg px-6"
                            />
                        </div>

                        <Button
                            onClick={handleRedeem}
                            disabled={redeeming || !redeemCode.trim()}
                            className="w-full max-w-xl bg-white text-black hover:bg-gray-200 font-semibold py-6 text-lg rounded-lg"
                        >
                            {redeeming ? 'Redeeming...' : 'Redeem'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
