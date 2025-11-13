"use client"

import { useAuthSync } from '@/hooks/use-auth-sync'
import { createContext, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'

interface AuthSyncContextType {
    isLoading: boolean
    isSynced: boolean
    user: any | null
    error: string | null
    reSync: () => Promise<void>
}

const AuthSyncContext = createContext<AuthSyncContextType | undefined>(undefined)

export function useAuthSyncContext() {
    const context = useContext(AuthSyncContext)
    if (context === undefined) {
        throw new Error('useAuthSyncContext must be used within an AuthSyncProvider')
    }
    return context
}

interface AuthSyncProviderProps {
    children: React.ReactNode
    showToasts?: boolean
}

export function AuthSyncProvider({ children, showToasts = true }: AuthSyncProviderProps) {
    const authSync = useAuthSync()
    const [hasShownWelcome, setHasShownWelcome] = useState(false)

    useEffect(() => {
        if (showToasts) {
            // Show success toast when user is synced
            if (authSync.isSynced && authSync.user && !hasShownWelcome) {
                toast.success('Welcome!', {
                    description: `Signed in as ${authSync.user.email}. You have ${authSync.user.credits} credits available.`,
                    duration: 5000
                })
                setHasShownWelcome(true)
            }

            // Show error toast if sync fails
            if (authSync.error && !authSync.isLoading) {
                toast.error('Account Sync Failed', {
                    description: authSync.error,
                    duration: 8000,
                    action: {
                        label: 'Retry',
                        onClick: () => authSync.reSync()
                    }
                })
            }
        }
    }, [authSync.isSynced, authSync.user, authSync.error, authSync.isLoading, hasShownWelcome, showToasts])

    // Reset welcome flag when user changes
    useEffect(() => {
        if (!authSync.user) {
            setHasShownWelcome(false)
        }
    }, [authSync.user])

    return (
        <AuthSyncContext.Provider value={authSync}>
            {children}

            {/* Loading overlay when syncing */}
            {authSync.isLoading && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="bg-white rounded-lg p-6 shadow-lg max-w-sm mx-4">
                        <div className="flex items-center gap-3">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                            <div>
                                <p className="font-medium">Setting up your account...</p>
                                <p className="text-sm text-gray-600">This will only take a moment</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthSyncContext.Provider>
    )
}

export default AuthSyncProvider