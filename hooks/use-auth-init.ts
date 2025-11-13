'use client'

import { useAuthStore } from '@/store/auth-store'
import { useCreditsStore } from '@/store/credits-store'
import { createClient } from '@/utils/supabase/client'
import { useEffect } from 'react'

export function useAuthInit() {
    const { setUser, setLoading } = useAuthStore()
    const { setUserCredits } = useCreditsStore()
    const supabase = createClient()

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(async ({ data: { session } }) => {
            setUser(session?.user ?? null)
            setLoading(false)

            // Sync user to database if authenticated
            if (session?.user) {
                try {
                    await fetch('/api/auth/sync', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                    })
                } catch (error) {
                    console.warn('Failed to sync user to database:', error)
                }
            }
        })

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
            setUser(session?.user ?? null)
            setLoading(false)

            // Sync user to database on sign in or sign up
            if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
                try {
                    await fetch('/api/auth/sync', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                    })
                } catch (error) {
                    console.warn('Failed to sync user to database:', error)
                }
            }
        })

        return () => subscription.unsubscribe()
    }, [setUser, setLoading])
}

export function useFetchUserCredits() {
    const { user } = useAuthStore()
    const { setUserCredits } = useCreditsStore()

    const fetchUserCredits = async () => {
        if (!user) return

        try {
            const response = await fetch(`/api/users/${user.id}/credits`)
            if (response.ok) {
                const credits = await response.json()
                setUserCredits({
                    credits: credits.credits,
                    dailyCreditsUsed: credits.dailyCreditsUsed,
                    lastCreditReset: new Date(credits.lastCreditReset),
                })
            }
        } catch (error) {
            console.error('Error fetching credits:', error)
        }
    }

    useEffect(() => {
        if (user) {
            fetchUserCredits()
        }
    }, [user])

    return fetchUserCredits
}