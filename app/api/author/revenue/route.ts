import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    try {
        const userId = req.nextUrl.searchParams.get('userId');

        if (!userId) {
            return NextResponse.json(
                { error: 'User ID is required' },
                { status: 400 }
            );
        }

        const authorProfile = await prisma.authorProfile.findUnique({
            where: { userId },
        });

        if (!authorProfile?.stripeAccountId) {
            return NextResponse.json({
                currentPeriod: {
                    revenue: 0,
                    payout: 0,
                },
                allTime: {
                    revenue: 0,
                    payouts: 0,
                    unitsSold: 0,
                    taxAndFees: 0,
                },
                payouts: [],
            });
        }

        // Get current period (this month)
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startTimestamp = Math.floor(startOfMonth.getTime() / 1000);

        // Fetch balance transactions for current period
        const currentPeriodTransactions = await stripe.balanceTransactions.list(
            {
                created: { gte: startTimestamp },
                limit: 100,
            },
            {
                stripeAccount: authorProfile.stripeAccountId,
            }
        );

        // Calculate current period metrics
        let currentRevenue = 0;
        let currentPayout = 0;

        currentPeriodTransactions.data.forEach((txn) => {
            if (txn.type === 'charge' || txn.type === 'payment') {
                currentRevenue += txn.amount;
                currentPayout += txn.net;
            }
        });

        // Fetch all-time balance transactions
        const allTransactions = await stripe.balanceTransactions.list(
            { limit: 100 },
            { stripeAccount: authorProfile.stripeAccountId }
        );

        // Calculate all-time metrics
        let allTimeRevenue = 0;
        let allTimePayouts = 0;
        let allTimeFees = 0;
        let unitsSold = 0;

        allTransactions.data.forEach((txn) => {
            if (txn.type === 'charge' || txn.type === 'payment') {
                allTimeRevenue += txn.amount;
                allTimePayouts += txn.net;
                allTimeFees += txn.fee;
                unitsSold += 1;
            }
        });

        // Fetch payout history
        const payouts = await stripe.payouts.list(
            { limit: 10 },
            { stripeAccount: authorProfile.stripeAccountId }
        );

        const payoutHistory = payouts.data.map((payout) => ({
            id: payout.id,
            amount: payout.amount / 100,
            currency: payout.currency,
            status: payout.status,
            arrivalDate: payout.arrival_date,
            created: payout.created,
        }));

        return NextResponse.json({
            currentPeriod: {
                revenue: currentRevenue / 100,
                payout: currentPayout / 100,
            },
            allTime: {
                revenue: allTimeRevenue / 100,
                payouts: allTimePayouts / 100,
                unitsSold,
                taxAndFees: allTimeFees / 100,
            },
            payouts: payoutHistory,
        });
    } catch (error) {
        console.error('Revenue fetch error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch revenue data' },
            { status: 500 }
        );
    }
}
