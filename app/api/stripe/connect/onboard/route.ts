import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { userId } = await req.json();

        if (!userId) {
            return NextResponse.json(
                { error: 'User ID is required' },
                { status: 400 }
            );
        }

        // Get or create author profile
        let authorProfile = await prisma.authorProfile.findUnique({
            where: { userId },
            include: { user: true }
        });

        if (!authorProfile) {
            return NextResponse.json(
                { error: 'Author profile not found' },
                { status: 404 }
            );
        }

        // If already has Stripe account, create login link
        if (authorProfile.stripeAccountId) {
            const loginLink = await stripe.accounts.createLoginLink(
                authorProfile.stripeAccountId
            );
            return NextResponse.json({ url: loginLink.url });
        }

        // Create new Stripe Connect account
        const account = await stripe.accounts.create({
            type: 'express',
            country: 'US',
            email: authorProfile.user.email,
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
            },
            business_type: 'individual',
            metadata: {
                userId: userId,
                authorProfileId: authorProfile.id,
            },
        });

        // Save Stripe account ID
        await prisma.authorProfile.update({
            where: { id: authorProfile.id },
            data: { stripeAccountId: account.id },
        });

        // Create account link for onboarding
        const accountLink = await stripe.accountLinks.create({
            account: account.id,
            refresh_url: `${process.env.NEXT_PUBLIC_APP_URL}/publish?stripe=refresh`,
            return_url: `${process.env.NEXT_PUBLIC_APP_URL}/publish?stripe=success`,
            type: 'account_onboarding',
        });

        return NextResponse.json({ url: accountLink.url });
    } catch (error) {
        console.error('Stripe Connect onboarding error:', error);
        return NextResponse.json(
            { error: 'Failed to create Stripe Connect account' },
            { status: 500 }
        );
    }
}
