'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';

const Homepage = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background">
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-bold">Welcome to Freeto</h1>
                <p className="text-muted-foreground">Free AI Tools</p>
                <div className="flex gap-4 justify-center mt-8">
                    <Button asChild>
                        <Link href="/library">Go to Library</Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/dashboard">Dashboard</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default Homepage;
