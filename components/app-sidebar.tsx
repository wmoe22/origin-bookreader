"use client"

import { BookIcon, ChartBarIcon, Command, GlobeIcon, Home, Settings2, SpeechIcon, Text, VideoIcon } from "lucide-react"
import type * as React from "react"

import { CreditCounter } from "@/components/credit-counter"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/auth-store"
import { usePathname } from "next/navigation"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user } = useAuthStore()
    const pathname = usePathname()

    const navItems = [
        {
            title: "Home",
            url: "/",
            icon: Home,
            isActive: pathname === "/",
        },
        {
            title: "Text To Speech",
            url: "/text-to-speech",
            icon: SpeechIcon,
            isActive: pathname === "/text-to-speech",
        },
        {
            title: "Transcribe",
            url: "/transcribe",
            icon: Text,
            isActive: pathname === "/transcribe",
        },
        {
            title: "BookReader",
            url: "/book-reader",
            icon: BookIcon,
            isActive: pathname === "/book-reader",
        },
        {
            title: "ChatWithVideo",
            url: "/chat-with-video",
            icon: VideoIcon,
            isActive: pathname === "/settings",
        },
        {
            title: "ChatWithWeb",
            url: "/chat-with-web",
            icon: GlobeIcon,
            isActive: pathname === "/settings",
        }
        ,
        {
            title: "DataChat",
            url: "/data-chat",
            icon: ChartBarIcon,
            isActive: pathname === "/settings",
        }
        , {
            title: "Settings",
            url: "/settings",
            icon: Settings2,
            isActive: pathname === "/settings",
        }
    ]

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader>
                <div className="flex items-center gap-2 px-2 py-1.5 group-data-[collapsible=icon]:justify-center">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                        <Command className="size-4" />
                    </div>
                    <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                        <span className="font-semibold">Freeto</span>
                        <span className="text-xs text-muted-foreground">Free AI Tools</span>
                    </div>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={navItems} />
            </SidebarContent>
            <SidebarFooter>
                {user && (
                    <>
                        <CreditCounter />
                        <NavUser user={user} />
                    </>
                )}
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
