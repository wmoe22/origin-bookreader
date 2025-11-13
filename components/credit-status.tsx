"use client"

import { AlertTriangle, CheckCircle, Coins } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface CreditStatusProps {
    userId?: string
    showDetails?: boolean
    className?: string
}

interface CreditInfo {
    total: number
    purchased: number
    dailyFree: number
    dailyUsed: number
    lastReset: string
}

export function CreditStatus({ userId, showDetails = false, className = "" }: CreditStatusProps) {
    const [credits, setCredits] = useState<CreditInfo | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchCredits()
    }, [userId])

    const fetchCredits = async () => {
        try {
            const response = await fetch('/api/credits')
            const data = await response.json()

            if (data.success) {
                setCredits(data.credits)
            } else {
                console.error('Failed to fetch credits:', data.error)
            }
        } catch (error) {
            console.error('Error fetching credits:', error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = () => {
        if (!credits) return 'text-gray-500'

        const total = credits.total
        if (total >= 10) return 'text-green-600'
        if (total >= 3) return 'text-yellow-600'
        return 'text-red-600'
    }

    const getStatusIcon = () => {
        if (!credits) return <Coins className="h-4 w-4" />

        const total = credits.total
        if (total >= 10) return <CheckCircle className="h-4 w-4 text-green-600" />
        if (total >= 3) return <Coins className="h-4 w-4 text-yellow-600" />
        return <AlertTriangle className="h-4 w-4 text-red-600" />
    }

    const showLowCreditWarning = () => {
        if (!credits || credits.total >= 3) return

        toast.warning('Low Credits', {
            description: `You only have ${credits.total} credits remaining. Consider purchasing more to continue using our services.`,
            duration: 8000,
            action: {
                label: 'Buy Credits',
                onClick: () => {
                    window.location.href = '/credits/purchase'
                }
            }
        })
    }

    useEffect(() => {
        if (credits && credits.total < 3) {
            // Show warning after a short delay
            const timer = setTimeout(showLowCreditWarning, 2000)
            return () => clearTimeout(timer)
        }
    }, [credits])

    if (loading) {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                <div className="animate-pulse">
                    <Coins className="h-4 w-4 text-gray-400" />
                </div>
                <span className="text-sm text-gray-400">Loading...</span>
            </div>
        )
    }

    if (!credits) {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-500">Error loading credits</span>
            </div>
        )
    }

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {getStatusIcon()}
            <div className="flex flex-col">
                <span className={`text-sm font-medium ${getStatusColor()}`}>
                    {credits.total} credits
                </span>
                {showDetails && (
                    <div className="text-xs text-gray-500">
                        <div>Purchased: {credits.purchased}</div>
                        <div>Daily free: {credits.dailyFree - credits.dailyUsed}/3</div>
                    </div>
                )}
            </div>
            {credits.total < 3 && (
                <button
                    onClick={() => window.location.href = '/credits/purchase'}
                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-colors"
                >
                    Buy More
                </button>
            )}
        </div>
    )
}

export default CreditStatus