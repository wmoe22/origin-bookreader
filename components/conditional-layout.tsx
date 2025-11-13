'use client'

import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { BreadcrumbProvider } from '@/hooks/use-breadcrumbs';
import { usePathname } from "next/navigation";

interface ConditionalLayoutProps {
    children: React.ReactNode;
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
    const pathname = usePathname();

    // Pages that should NOT have the sidebar (authentication pages)
    const noSidebarPages = ['/login', '/sign-up', '/otp'];

    const shouldShowSidebar = !noSidebarPages.some(page => pathname.startsWith(page));

    if (!shouldShowSidebar) {
        return <>{children}</>;
    }

    return (
        <BreadcrumbProvider>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    <AppHeader />
                    {children}
                </SidebarInset>
            </SidebarProvider>
        </BreadcrumbProvider>
    );
}