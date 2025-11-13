"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useCreditStore } from "@/store/credit-store"
import { CheckCircle, Coins, Loader2 } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

interface SessionData {
    status: string
    customerEmail: string
    amountTotal: number
    credits: string
}

export function PurchaseSuccess() {
    const searchParams = useSearchParams()
    const sessionId = searchParams.get('session_id')
    const [sessionData, setSessionData] = useState<SessionData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const { setCredits } = useCreditStore()

    useEffect(() => {
        if (sessionId) {
            verifySession()
        } else {
            setError('No session ID found')
            setLoading(false)
        }
    }, [sessionId])

    const verifySession = async () => {
        try {
            const response = await fetch(`/api/stripe/verify-session?session_id=${sessionId}`)

            if (!response.ok) {
                throw new Error('Failed to verify session')
            }

            const data = await response.json()
            setSessionData(data)

            // Refresh credits
            const creditsResponse = await fetch('/api/credits')
            if (creditsResponse.ok) {
                const creditsData = await creditsResponse.json()
                setCredits(creditsData.credits)
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Verification failed')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <Card className="max-w-md mx-auto">
                <CardContent className="flex items-center justify-center py-8">
                    <Loader2 className="size-8 animate-spin" />
                    <span className="ml-2">Verifying purchase...</span>
                </CardContent>
            </Card>
        )
    }

    if (error) {
        return (
            <Card className="max-w-md mx-auto">
                <CardHeader>
                    <CardTitle className="text-red-600">Verification Failed</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{error}</p>
                    <Button className="mt-4" onClick={() => window.location.href = '/credits'}>
                        Go to Credits
                    </Button>
                </CardContent>
            </Card>
        )
    }

    if (sessionData?.status === 'paid') {
        return (
            <Card className="max-w-md mx-auto">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <CheckCircle className="size-16 text-green-500" />
                    </div>
                    <CardTitle className="text-green-600">Purchase Successful!</CardTitle>
                    <CardDescription>
                        Your credits have been added to your account
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-2 text-2xl font-bold">
                            <Coins className="size-6 text-yellow-500" />
                            {sessionData.credits} Credits Added
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Amount: ${(sessionData.amountTotal / 100).toFixed(2)}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            className="flex-1"
                            onClick={() => window.location.href = '/text-to-speech'}
                        >
                            Start Using Credits
                        </Button>
                        <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => window.location.href = '/credits'}
                        >
                            View Credits
                        </Button>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="max-w-md mx-auto">
            <CardHeader>
                <CardTitle>Payment Status</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                    Payment status: {sessionData?.status || 'Unknown'}
                </p>
                <Button className="mt-4" onClick={() => window.location.href = '/credits'}>
                    Go to Credits
                </Button>
            </CardContent>
        </Card>
    )
}