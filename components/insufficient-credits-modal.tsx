"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { AlertTriangle, Coins } from "lucide-react"

interface InsufficientCreditsModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    requiredCredits?: number
    currentCredits?: number
}

export function InsufficientCreditsModal({
    open,
    onOpenChange,
    requiredCredits = 1,
    currentCredits = 0
}: InsufficientCreditsModalProps) {
    const handleBuyCredits = () => {
        // Navigate to credits page or open purchase modal
        window.location.href = '/credits'
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="size-5 text-amber-500" />
                        <DialogTitle>Insufficient Credits</DialogTitle>
                    </div>
                    <DialogDescription>
                        You need {requiredCredits} credit{requiredCredits > 1 ? 's' : ''} to perform this action,
                        but you only have {currentCredits} credit{currentCredits !== 1 ? 's' : ''} remaining.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-center justify-center py-6">
                    <div className="text-center space-y-2">
                        <Coins className="size-12 text-yellow-500 mx-auto" />
                        <p className="text-sm text-muted-foreground">
                            Purchase more credits to continue using our services
                        </p>
                    </div>
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleBuyCredits}>
                        <Coins className="size-4 mr-2" />
                        Buy Credits
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}