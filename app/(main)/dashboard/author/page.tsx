'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { AuthorDashboard } from '@/components/author-dashboard';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

export default function AuthorDashboardPage() {
    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger size={"icon"} />
                    <h1 className="text-lg font-semibold">Author Dashboard</h1>
                </header>
                <div className="flex-1 overflow-auto">
                    <AuthorDashboard />
                </div>
            </SidebarInset>
        </>
    );
}
