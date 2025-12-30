"use client"

import { RedeemBookDialog } from "@/components/redeem-book-dialog"
import { ReferFriendDialog } from "@/components/refer-friend-dialog"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail } from "@/components/ui/sidebar"
import { UpgradeToUltraDialog } from "@/components/upgrade-to-ultra-dialog"
import { UserWidget } from "@/components/user-widget"
import { useCollectionsQuery } from "@/hooks/use-books-query"
import { useAuthStore } from "@/store/auth-store"
import {
    BookOpen,
    Clock,
    Command,
    Compass,
    FolderOpen,
    Gift,
    HelpCircle,
    Home,
    LayoutDashboard,
    Library,
    Settings,
    Sparkles,
    Upload,
    Users
} from "lucide-react"
import { usePathname } from "next/navigation"
import type * as React from "react"
import { useState } from "react"
import { UploadBookDialog } from "./upload-book-dialog"

interface Collection {
    id: string;
    name: string;
    type: string;
    color?: string;
    _count?: { books: number };
}

function CollectionsList() {
    const { user } = useAuthStore()
    const { data: collections = [] } = useCollectionsQuery(user?.id)

    // Show only custom collections in sidebar (limit to 5)
    const customCollections = collections
        .filter((c: Collection) => c.type === 'CUSTOM')
        .slice(0, 5)

    if (customCollections.length === 0) return null

    return (
        <SidebarGroup>
            <SidebarGroupLabel>Collections</SidebarGroupLabel>
            <SidebarMenu className="flex flex-col group-data-[collapsible=icon]:items-center justify-center">
                {customCollections.map((collection: Collection) => (
                    <SidebarMenuItem key={collection.id} className="px-2">
                        <SidebarMenuButton asChild>
                            <a href={`/library/collections/${collection.id}`} className="flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center">
                                <div
                                    className="h-2 w-2  rounded-full"
                                    style={{ backgroundColor: collection.color || 'hsl(var(--primary))' }}
                                />
                                <span className="group-data-[collapsible=icon]:hidden">{collection.name}</span>
                                {collection._count && collection._count.books > 0 && (
                                    <span className="ml-auto text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                                        {collection._count.books}
                                    </span>
                                )}
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
                {collections.filter((c: Collection) => c.type === 'CUSTOM').length > 5 && (
                    <SidebarMenuItem className="px-2">
                        <SidebarMenuButton asChild>
                            <a href="/library/collections" className="text-muted-foreground">
                                <span className="group-data-[collapsible=icon]:hidden">View all collections...</span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                )}
            </SidebarMenu>
        </SidebarGroup>
    )
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user } = useAuthStore()
    const pathname = usePathname()
    const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false)
    const [referDialogOpen, setReferDialogOpen] = useState(false)
    const [redeemDialogOpen, setRedeemDialogOpen] = useState(false)
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
    const [publishDialogOpen, setPublishDialogOpen] = useState(false)


    const navItems = [
        {
            title: "Home",
            url: "/",
            icon: Home,
            isActive: pathname === "/",
        },
        {
            title: "Dashboard",
            url: "/dashboard",
            icon: LayoutDashboard,
            isActive: pathname === "/dashboards",
        },

    ]

    const libraryNavItems = [
        {
            title: "Upload",
            url: "/library/upload",
            icon: Upload,
            onClick: () => setUploadDialogOpen(true),
        },
        {
            title: "Explore",
            url: "/library/explore",
            icon: Compass,
        },
        {
            title: "Library",
            url: "/library",
            icon: Library,
        },
        {
            title: "Collections",
            url: "/library/collections",
            icon: FolderOpen,
        },
        {
            title: "Voice Settings",
            url: "/library/voices",
            icon: Settings,
        },
    ]

    const libraryFooterItems = [
        {
            title: "Get more hours",
            url: "/library/hours",
            icon: Clock,
            onClick: () => setUpgradeDialogOpen(true),
        },
        {
            title: "Upgrade to Ultra",
            url: "/library/upgrade",
            icon: Sparkles,
            highlight: true,
            onClick: () => setUpgradeDialogOpen(true),
        },
        {
            title: "Publish a book",
            url: "/library/publish",
            icon: BookOpen,
        },
        {
            title: "Redeem a book",
            url: "/library/redeem",
            icon: Gift,
            onClick: () => setRedeemDialogOpen(true),
        },
        {
            title: "Refer a friend",
            url: "/library/refer",
            icon: Users,
            onClick: () => setReferDialogOpen(true),
        },
        {
            title: "Help",
            url: "/library/help",
            icon: HelpCircle,
        },
    ]

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader>
                <div className="flex items-center gap-2 px-2 py-1.5 group-data-[collapsible=icon]:justify-center">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                        <Command className="size-4" />
                    </div>
                    <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                        <span className="font-semibold">ElevenReader</span>
                        <span className="text-xs text-muted-foreground"></span>
                    </div>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarMenu className="flex flex-col group-data-[collapsible=icon]:items-center justify-center">
                        {libraryNavItems.map((item) => (
                            <SidebarMenuItem key={item.title} className="px-2 ">
                                <SidebarMenuButton
                                    asChild={!item.onClick}
                                    isActive={pathname === item.url}
                                    onClick={item.onClick}
                                >
                                    {item.onClick ? (
                                        <div className="cursor-pointer gap-2 flex items-center">
                                            <item.icon size={15} />
                                            <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                                        </div>
                                    ) : (
                                        <a href={item.url} className="gap-2 flex items-center cursor-pointer">
                                            <item.icon size={15} />
                                            <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                                        </a>
                                    )}
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
                <CollectionsList />
            </SidebarContent>
            <SidebarFooter>
                <SidebarGroup>
                    <SidebarMenu className="flex flex-col group-data-[collapsible=icon]:items-center justify-center">
                        {libraryFooterItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild={!item.onClick}
                                    className={item.highlight ? 'text-blue-500' : ''}
                                    onClick={item.onClick}
                                >
                                    {item.onClick ? (
                                        <div className="cursor-pointer gap-2 flex items-center">
                                            <item.icon size={15} />
                                            <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                                        </div>
                                    ) : (
                                        <a href={item.url} className="flex items-center gap-2 cursor-pointers">
                                            <item.icon size={15} />
                                            <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                                        </a>
                                    )}
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                    <div className="m-4 gap-4  flex items-center justify-center px-2">
                        <UserWidget />
                    </div>
                </SidebarGroup>
            </SidebarFooter>
            <SidebarRail />

            <UpgradeToUltraDialog
                open={upgradeDialogOpen}
                onOpenChange={setUpgradeDialogOpen}
            />
            <ReferFriendDialog
                open={referDialogOpen}
                onOpenChange={setReferDialogOpen}
            />
            <RedeemBookDialog
                open={redeemDialogOpen}
                onOpenChange={setRedeemDialogOpen}
            />
            <UploadBookDialog
                open={uploadDialogOpen}
                onOpenChange={setUploadDialogOpen}
            />
        </Sidebar>
    )
}
