'use client';

import { PublishWizard } from '@/components/publish-wizard';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

interface PublishSubmitProps {
    params: Promise<{ id: string }>;
}

export default function PublishSubmit({ params }: PublishSubmitProps) {
    const { id } = use(params);

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b px-6 py-4">
                <div className="flex items-center gap-4">
                    <SidebarTrigger />
                    <Link href={`/publish/${id}`}>
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Editor
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-lg font-semibold">Prepare for Publishing</h1>
                        <p className="text-sm text-muted-foreground">
                            Complete the publishing workflow to submit your book
                        </p>
                    </div>
                </div>
            </header>

            <div className="container mx-auto py-8">
                <PublishWizard bookId={id} />
            </div>
        </div>
    );
}