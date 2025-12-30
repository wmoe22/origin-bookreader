/* 'use client'

import { AppHeader } from "@/components/app-header";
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
        <>
            <AppHeader />
            {children}
        </>
    );
} */