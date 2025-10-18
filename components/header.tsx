'use client'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/auth'
import { useAuthStore } from '@/store/auth-store'
import { useCreditsStore } from '@/store/credits-store'
import { Coins, LogOut } from 'lucide-react'
import { toast } from 'sonner'

export function Header() {
    const { user } = useAuthStore()
    const { userCredits, getTotalAvailableCredits } = useCreditsStore()

    const handleSignOut = async () => {
        const { error } = await signOut()
        if (error) {
            toast.error('Error signing out')
        } else {
            toast.success('Signed out successfully')
        }
    }

    const totalCredits = getTotalAvailableCredits()

    return (
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <h1 className="text-xl font-bold font-sans">VoiceScript</h1>
                </div>

                {user ? (
                    <div className="flex items-center space-x-4">
                        <Badge variant="secondary" className="flex items-center space-x-1">
                            <Coins className="h-4 w-4" />
                            <span>{totalCredits} credits</span>
                        </Badge>

                        <Button variant="ghost" size="sm" asChild>
                            <a href="/dashboard">Dashboard</a>
                        </Button>

                        <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                    {user.email?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleSignOut}
                                className="flex items-center space-x-1"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>Sign Out</span>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="text-sm text-muted-foreground">
                        Sign in to start transcribing
                    </div>
                )}
            </div>
        </header>
    )
}