'use client'

import { ThemeToggle } from "@/components/theme-toggle"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs'

export function AppHeader() {
    const { breadcrumbs } = useBreadcrumbs()

    return (
        <header className="flex h-16 shrink-0 border-b border items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 relative">
            {/* Left side - Sidebar trigger and breadcrumbs */}
            <div className="flex items-center gap-2 px-4">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                <Breadcrumb>
                    <BreadcrumbList>
                        {breadcrumbs.map((item: any, index: number) => (
                            <div key={index} className="flex items-center">
                                {index > 0 && <BreadcrumbSeparator className="mx-2" />}
                                <BreadcrumbItem>
                                    {item.href ? (
                                        <BreadcrumbLink href={item.href}>
                                            {item.label}
                                        </BreadcrumbLink>
                                    ) : (
                                        <BreadcrumbPage>{item.label}</BreadcrumbPage>
                                    )}
                                </BreadcrumbItem>
                            </div>
                        ))}
                    </BreadcrumbList>
                </Breadcrumb>
            </div>

            {/* Center content */}

            {/* Right side - Theme toggle */}
            <div className="flex items-center gap-2 px-4 ml-auto">
                <ThemeToggle />
            </div>
        </header>
    )
}