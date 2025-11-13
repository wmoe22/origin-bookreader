"use client"

import { Button } from "@/components/ui/button"
import { stripePromise } from "@/lib/stripe-client"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface PurchaseButtonProps {
    plan: 'starter' | 'professional' | 'enterprise'
    children: React.ReactNode
    className?: string
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    size?: "default" | "sm" | "lg" | "icon"
}

export function PurchaseButton({
    plan,
    children,
    className,
    variant = "default",
    size = "default"
}: PurchaseButtonProps) {
    const [loading, setLoading] = useState(false)

    const handlePurchase = async () => {
        try {
            setLoading(true)

            // Create checkout session
            const response = await fetch('/api/stripe/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ plan }),
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Failed to create checkout session')
            }

            const { sessionId, url } = await response.json()

            // Redirect to Stripe Checkout
            if (url) {
                window.location.href = url
            } else {
                // Fallback: use Stripe.js
                const stripe = await stripePromise
                if (stripe) {
                    const { error } = await stripe.redirectToCheckout({ sessionId })
                    if (error) {
                        throw new Error(error.message)
                    }
                }
            }
        } catch (error) {
            console.error('Purchase error:', error)
            toast.error(error instanceof Error ? error.message : 'Failed to start purchase')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            onClick={handlePurchase}
            disabled={loading}
            className={className}
            variant={variant}
            size={size}
        >
            {loading ? (
                <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Processing...
                </>
            ) : (
                children
            )}
        </Button>
    )
}