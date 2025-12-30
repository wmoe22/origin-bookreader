'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { PublishWizard } from '@/components/publish-wizard';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

export default function PublishPage() {
    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger size={"icon"} />
                    <h1 className="text-lg font-semibold">Publish a Book</h1>
                </header>
                <div className="flex-1 overflow-auto p-6">
                    <PublishWizard />
                </div>
            </SidebarInset>
        </>
    );
}
