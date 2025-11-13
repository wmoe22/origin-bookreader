"use client"

import { AuthSyncProvider, useAuthSyncContext } from './auth-sync-provider'
import { CreditStatus } from './credit-status'

interface AppLayoutProps {
    children: React.ReactNode
}

function AppContent({ children }: { children: React.ReactNode }) {
    const { isSynced, user, isLoading } = useAuthSyncContext()

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-semibold text-gray-900">
                                Your App
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            {isSynced && user && (
                                <>
                                    <CreditStatus userId={user.id} showDetails />
                                    <div className="text-sm text-gray-600">
                                        {user.email}
                                    </div>
                                </>
                            )}

                            {!isSynced && !isLoading && (
                                <div className="text-sm text-gray-500">
                                    Please sign in
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    )
}

export function AppLayout({ children }: AppLayoutProps) {
    return (
        <AuthSyncProvider showToasts={true}>
            <AppContent>
                {children}
            </AppContent>
        </AuthSyncProvider>
    )
}

export default AppLayout