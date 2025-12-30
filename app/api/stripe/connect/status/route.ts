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
                connected: false,
                chargesEnabled: false,
                payoutsEnabled: false,
            });
        }

        // Get Stripe account details
        const account = await stripe.accounts.retrieve(
            authorProfile.stripeAccountId
        );

        return NextResponse.json({
            connected: true,
            chargesEnabled: account.charges_enabled,
            payoutsEnabled: account.payouts_enabled,
            detailsSubmitted: account.details_submitted,
            accountId: account.id,
        });
    } catch (error) {
        console.error('Stripe Connect status error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch Stripe account status' },
            { status: 500 }
        );
    }
}
