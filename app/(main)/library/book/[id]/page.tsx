'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { BookReader } from '@/components/book-reader';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

interface BookPageProps {
    params: Promise<{ id: string }>;
}

export default function BookPage({ params }: BookPageProps) {
    const { id } = use(params);

    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center gap-2">
                    <SidebarTrigger size="icon" />
                    <Link href="/library">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Library
                        </Button>
                    </Link>
                </header>
                <BookReader bookId={id} />
            </SidebarInset>
        </>
    );
}
