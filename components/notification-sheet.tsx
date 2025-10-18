"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Bell } from "lucide-react"

export function NotificationSheet() {
    const notifications = [
        {
            id: 1,
            title: "New message",
            description: "You have a new message from John",
            timestamp: "5 minutes ago",
        },
        {
            id: 2,
            title: "System update",
            description: "A new system update is available",
            timestamp: "1 hour ago",
        },
        {
            id: 3,
            title: "Task completed",
            description: "Your background task has completed successfully",
            timestamp: "2 hours ago",
        },
        {
            id: 4,
            title: "Welcome",
            description: "Welcome to your dashboard",
            timestamp: "1 day ago",
        },
    ]

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Bell className="h-5 w-5" />
                    <span className="sr-only">Notifications</span>
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Notifications</SheetTitle>
                    <SheetDescription>You have {notifications.length} notifications</SheetDescription>
                </SheetHeader>
                <div className="flex flex-col gap-4 mt-4">
                    {notifications.map((notification) => (
                        <div key={notification.id} className="border-b pb-4 last:border-b-0">
                            <h3 className="font-semibold text-sm">{notification.title}</h3>
                            <p className="text-sm text-muted-foreground">{notification.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">{notification.timestamp}</p>
                        </div>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    )
}
