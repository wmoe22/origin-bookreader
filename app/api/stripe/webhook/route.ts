import { stripe } from '@/lib/stripe'
import { PrismaClient } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
    const body = await req.text()
    const signature = req.headers.get('stripe-signature')

    if (!signature) {
        return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
    if (!webhookSecret) {
        console.error('STRIPE_WEBHOOK_SECRET is not set')
        return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (error: any) {
        console.error('Webhook signature verification failed:', error.message)
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    try {
        switch (event.type) {
            case 'checkout.session.completed':
                await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session)
                break

            case 'customer.subscription.created':
            case 'customer.subscription.updated':
                await handleSubscriptionUpdate(event.data.object as Stripe.Subscription)
                break

            case 'customer.subscription.deleted':
                await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
                break

            default:
                console.log(`Unhandled event type: ${event.type}`)
        }

        return NextResponse.json({ received: true })
    } catch (error: any) {
        console.error('Webhook handler error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId || session.client_reference_id
    const type = session.metadata?.type

    if (!userId) {
        console.error('No userId in session metadata')
        return
    }

    // Check for duplicate processing (idempotency)
    const existingTransaction = await (prisma as any).transaction.findUnique({
        where: { stripeSessionId: session.id },
    })

    if (existingTransaction) {
        console.log(`Transaction already processed for session ${session.id}`)
        return
    }

    if (type === 'hours') {
        // Hours purchase
        const minutes = parseInt(session.metadata?.minutes || '0')
        const hours = parseInt(session.metadata?.hours || '0')

        if (minutes > 0) {
            // Update user credits
            await prisma.user.update({
                where: { id: userId },
                data: {
                    credits: {
                        increment: minutes,
                    },
                },
            })
            // Create transaction record
            await prisma.transaction.create({
                data: {
                    userId,
                    type: 'HOURS_PURCHASE',
                    status: 'COMPLETED',
                    amount: (session.amount_total || 0) / 100, // Convert cents to dollars
                    currency: session.currency || 'usd',
                    hoursAdded: minutes,
                    stripeSessionId: session.id,
                    stripePaymentId: session.payment_intent as string,
                    metadata: {
                        hours,
                        minutes,
                    },
                },
            })

            console.log(`Added ${minutes} minutes to user ${userId}`)
        }
    } else if (type === 'subscription') {
        // Ultra subscription
        const subscriptionId = session.subscription as string

        if (subscriptionId) {
            // Update user plan
            await prisma.user.update({
                where: { id: userId },
                data: {
                    plan: 'ULTRA',
                },
            })

            // Get subscription details
            const subscription = await stripe.subscriptions.retrieve(subscriptionId)

            // Create subscription record
            await (prisma as any).subscription.create({
                data: {
                    userId,
                    status: 'ACTIVE',
                    stripeSubscriptionId: subscriptionId,
                    stripePriceId: subscription.items.data[0].price.id,
                    currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
                    currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
                },
            })

            // Create transaction record
            await (prisma as any).transaction.create({
                data: {
                    userId,
                    type: 'SUBSCRIPTION',
                    status: 'COMPLETED',
                    amount: (session.amount_total || 0) / 100,
                    currency: session.currency || 'usd',
                    stripeSessionId: session.id,
                    stripePaymentId: session.payment_intent as string,
                    metadata: {
                        subscriptionId,
                    },
                },
            })

            console.log(`Activated Ultra subscription for user ${userId}`)
        }
    }
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
    const userId = subscription.metadata?.userId

    if (!userId) {
        console.error('No userId in subscription metadata')
        return
    }

    await (prisma as any).subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
            status: subscription.status === 'active' ? 'ACTIVE' : 'PAST_DUE',
            currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
            currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
            cancelAtPeriodEnd: (subscription as any).cancel_at_period_end,
        },
    })
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    const userId = subscription.metadata?.userId

    if (!userId) {
        console.error('No userId in subscription metadata')
        return
    }

    // Update subscription status
    await (prisma as any).subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
        },
    })

    // Downgrade user to FREE plan
    await prisma.user.update({
        where: { id: userId },
        data: {
            plan: 'FREE',
        },
    })

    console.log(`Cancelled subscription for user ${userId}`)
}
