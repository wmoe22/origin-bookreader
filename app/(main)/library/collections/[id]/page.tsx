'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { CollectionBooksContent } from '@/components/collection-books-content';
import { Input } from '@/components/ui/input';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Search } from 'lucide-react';
import { use } from 'react';

export default function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger size={"icon"} />
                    <div className="flex items-center justify-between gap-4 flex-1">
                        <h1 className="text-lg font-semibold">Collection</h1>
                        <div className="flex-1 max-w-md relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search books"
                                className="pl-9"
                            />
                        </div>
                    </div>
                </header>
                <CollectionBooksContent collectionId={id} />
            </SidebarInset>
        </>
    );
}
