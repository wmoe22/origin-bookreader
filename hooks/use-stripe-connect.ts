import { useAuthStore } from '@/store/auth-store';
import axios from 'axios';
import { useEffect, useState } from 'react';

interface StripeConnectStatus {
    connected: boolean;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted?: boolean;
    accountId?: string;
}

interface RevenueData {
    currentPeriod: {
        revenue: number;
        payout: number;
    };
    allTime: {
        revenue: number;
        payouts: number;
        unitsSold: number;
        taxAndFees: number;
    };
    payouts: Array<{
        id: string;
        amount: number;
        currency: string;
        status: string;
        arrivalDate: number;
        created: number;
    }>;
}

export function useStripeConnect() {
    const { user } = useAuthStore();
    const [status, setStatus] = useState<StripeConnectStatus>({
        connected: false,
        chargesEnabled: false,
        payoutsEnabled: false,
    });
    const [revenue, setRevenue] = useState<RevenueData | null>(null);
    const [loading, setLoading] = useState(true);
    const [connecting, setConnecting] = useState(false);

    useEffect(() => {
        if (user?.id) {
            fetchStatus();
            fetchRevenue();
        }
    }, [user?.id]);

    const fetchStatus = async () => {
        try {
            const response = await axios.get('/api/stripe/connect/status', {
                params: { userId: user?.id },
            });
            setStatus(response.data);
        } catch (error) {
            console.error('Failed to fetch Stripe status:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRevenue = async () => {
        try {
            const response = await axios.get('/api/author/revenue', {
                params: { userId: user?.id },
            });
            setRevenue(response.data);
        } catch (error) {
            console.error('Failed to fetch revenue:', error);
        }
    };

    const connectStripe = async () => {
        setConnecting(true);
        try {
            const response = await axios.post('/api/stripe/connect/onboard', {
                userId: user?.id,
            });

            if (response.data.url) {
                window.location.href = response.data.url;
            }
        } catch (error) {
            console.error('Failed to connect Stripe:', error);
            setConnecting(false);
        }
    };

    const refresh = () => {
        fetchStatus();
        fetchRevenue();
    };

    return {
        status,
        revenue,
        loading,
        connecting,
        connectStripe,
        refresh,
    };
}
