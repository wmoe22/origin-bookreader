'use client';

import { AppSidebar } from '@/components/app-sidebar';
import { LibraryContent } from '@/components/library-content';
import { PaymentSuccessDialog } from '@/components/payment-success-dialog';
import { Input } from '@/components/ui/input';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function LibraryPage() {
    const searchParams = useSearchParams();
    const [successDialogOpen, setSuccessDialogOpen] = useState(false);
    const [paymentData, setPaymentData] = useState<{
        hoursAdded?: number;
        totalHours?: number;
        isSubscription?: boolean;
    }>({});

    useEffect(() => {
        const payment = searchParams.get('payment');
        const sessionId = searchParams.get('session_id');

        if (payment === 'success' && sessionId) {
            // Fetch session details to show success dialog
            fetchPaymentDetails(sessionId);
        } else if (payment === 'cancelled') {
            toast.error('Payment was cancelled');
            // Clean up URL
            window.history.replaceState({}, '', '/library');
        }
    }, [searchParams]);

    const fetchPaymentDetails = async (sessionId: string) => {
        try {
            // You can create an API endpoint to fetch session details
            // For now, we'll just show a generic success message
            setSuccessDialogOpen(true);

            // Clean up URL
            window.history.replaceState({}, '', '/library');

            // Refresh user data after a short delay
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (error) {
            console.error('Error fetching payment details:', error);
            toast.success('Payment successful! Your account has been updated.');
        }
    };

    return (
        <>
            <AppSidebar />
            <SidebarInset>
                <header className="border-b px-6 py-4 flex items-center  gap-2">
                    <SidebarTrigger size={"icon"} />
                    <div className="flex items-center justify-between gap-4 flex-1">
                        <h1 className="text-lg font-semibold">Library</h1>
                        <div className="flex-1 max-w-md relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search library"
                                className="pl-9"
                            />
                        </div>
                    </div>
                </header>
                <LibraryContent />
            </SidebarInset>

            <PaymentSuccessDialog
                open={successDialogOpen}
                onOpenChange={setSuccessDialogOpen}
                hoursAdded={paymentData.hoursAdded}
                totalHours={paymentData.totalHours}
                isSubscription={paymentData.isSubscription}
            />
        </>
    );
}
