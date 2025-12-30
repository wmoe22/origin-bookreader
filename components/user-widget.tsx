"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Clock } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

interface UserData {
    name: string
    email: string
    avatarUrl?: string
    plan: string
    credits: number
}

export function UserWidget() {
    const [user, setUser] = useState<UserData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchUser()
    }, [])

    const fetchUser = async () => {
        try {
            const response = await fetch('/api/user/profile')
            if (response.ok) {
                const data = await response.json()
                setUser(data)
            }
        } catch (error) {
            console.error('Error fetching user:', error)
        } finally {
            setLoading(false)
        }
    }

    const formatCredits = (credits: number, plan: string) => {
        if (plan === 'ULTRA') {
            return 'Unlimited'
        }
        const hours = Math.floor(credits / 60)
        const mins = credits % 60
        return `${hours}h ${mins}m`
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
    }

    if (loading || !user) {
        return null
    }

    return (
        <Link href="/account" className=" ">
            <Card className="m-4 p-4 transition-colors gap-4 group-data-[collapsible=icon]:border-hidden  cursor-pointer group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:flex  group-data-[collapsible=icon]:justify-center">
                <div className="flex items-center gap-3 group-data-[collapsible=icon]:gap-0">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                        <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                        <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-medium truncate">{user.name}</p>
                            <Badge variant="secondary" className="text-xs">
                                {user.plan}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        <div className="flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                                {formatCredits(user.credits, user.plan)}
                            </span>
                        </div>
                    </div>
                </div>
            </Card>
        </Link>
    )
}
