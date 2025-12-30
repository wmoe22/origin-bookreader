'use client';

import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

export default function ReferralRedirectPage({ params }: { params: Promise<{ code: string }> }) {
    const { code } = use(params);
    const router = useRouter();

    useEffect(() => {
        // Redirect to sign-up with referral code
        router.replace(`/sign-up?ref=${code}`);
    }, [code, router]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
    );
}
