'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { CollectionsContent } from '@/components/collections-content';
import { Input } from '@/components/ui/input';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Search } from 'lucide-react';

export default function CollectionsPage() {
    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger size={"icon"} />
                    <div className="flex items-center justify-between gap-4 flex-1">
                        <h1 className="text-lg font-semibold">Collections</h1>
                        <div className="flex-1 max-w-md relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search collections"
                                className="pl-9"
                            />
                        </div>
                    </div>
                </header>
                <CollectionsContent />
            </SidebarInset>
        </>
    );
}
