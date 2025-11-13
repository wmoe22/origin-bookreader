"use client"

import { useAuthStore } from "@/store/auth-store"
import { useCreditStore } from "@/store/credit-store"
import { Coins } from "lucide-react"
import { useEffect } from "react"

export function CreditCounter() {
    const { credits, loading, setCredits, setLoading } = useCreditStore()
    const { user } = useAuthStore()

    useEffect(() => {
        if (user) {
            fetchCredits()
        }
    }, [user])

    const fetchCredits = async () => {
        if (!user) return

        setLoading(true)
        try {
            const response = await fetch('/api/credits')
            if (response.ok) {
                const data = await response.json()
                setCredits(data.credits)
            }
        } catch (error) {
            console.error('Failed to fetch credits:', error)
        } finally {
            setLoading(false)
        }
    }

    if (!user) return null

    return (
        <div className="flex items-center gap-2 px-2 py-1.5 text-sm">
            <Coins className="size-4 text-yellow-500" />
            <span className="font-medium">
                {loading ? '...' : credits} credits
            </span>
        </div>
    )
}