"use client"

import { createClient } from '@/utils/supabase/client'
import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

interface SyncState {
    isLoading: boolean
    isSynced: boolean
    user: any | null
    error: string | null
}

export function useAuthSync() {
    const [state, setState] = useState<SyncState>({
        isLoading: true,
        isSynced: false,
        user: null,
        error: null
    })

    const supabase = createClient()

    const syncUser = async (supabaseUser: User) => {
        try {
            setState(prev => ({ ...prev, isLoading: true, error: null }))

            const response = await fetch('/api/auth/sync', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            const data = await response.json()

            if (data.success) {
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    isSynced: true,
                    user: data.user,
                    error: null
                }))

                console.log('User synced successfully:', data.user)
            } else {
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    isSynced: false,
                    error: data.message || 'Sync failed'
                }))

                console.error('User sync failed:', data)
            }
        } catch (error) {
            console.error('Sync request failed:', error)
            setState(prev => ({
                ...prev,
                isLoading: false,
                isSynced: false,
                error: 'Network error during sync'
            }))
        }
    }

    const checkSyncStatus = async (supabaseUser: User) => {
        try {
            const response = await fetch('/api/auth/sync')
            const data = await response.json()

            if (data.success && data.synced) {
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    isSynced: true,
                    user: data.user,
                    error: null
                }))
            } else {
                // User not synced, sync them now
                await syncUser(supabaseUser)
            }
        } catch (error) {
            console.error('Sync status check failed:', error)
            // Fallback to syncing
            await syncUser(supabaseUser)
        }
    }

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                checkSyncStatus(session.user)
            } else {
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    isSynced: false,
                    user: null,
                    error: null
                }))
            }
        })

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth state changed:', event, session?.user?.email)

            if (event === 'SIGNED_IN' && session?.user) {
                // User signed in - sync them
                await syncUser(session.user)
            } else if (event === 'SIGNED_OUT') {
                // User signed out - clear state
                setState({
                    isLoading: false,
                    isSynced: false,
                    user: null,
                    error: null
                })
            } else if (event === 'TOKEN_REFRESHED' && session?.user) {
                // Token refreshed - check if still synced
                await checkSyncStatus(session.user)
            }
        })

        return () => subscription.unsubscribe()
    }, [])

    const reSync = async () => {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
            await syncUser(session.user)
        }
    }

    return {
        ...state,
        reSync
    }
}

export default useAuthSync