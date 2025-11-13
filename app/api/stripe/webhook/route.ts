import { CreditService } from '@/lib/credit-service'
import { stripe } from '@/lib/stripe'
import { PrismaClient } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'

const prisma = new PrismaClient()

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
    try {
        const body = await req.text()
        const signature = req.headers.get('stripe-signature')!

        let event: any

        try {
            event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
        } catch (err) {
            console.error('Webhook signature verification failed:', err)
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
        }

        switch (event.type) {
            case 'checkout.session.completed':
                await handleCheckoutCompleted(event.data.object)
                break
            case 'payment_intent.succeeded':
                await handlePaymentSucceeded(event.data.object)
                break
            case 'payment_intent.payment_failed':
                await handlePaymentFailed(event.data.object)
                break
            default:
                console.log(`Unhandled event type: ${event.type}`)
        }

        return NextResponse.json({ received: true })
    } catch (error) {
        console.error('Webhook error:', error)
        return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
    }
}

async function handleCheckoutCompleted(session: any) {
    try {
        const { userId, purchaseId, credits } = session.metadata

        if (!userId || !purchaseId || !credits) {
            console.error('Missing metadata in checkout session')
            return
        }

        // Update purchase status
        await prisma.purchase.update({
            where: { id: purchaseId },
            data: {
                status: 'COMPLETED',
                stripePaymentId: session.payment_intent
            }
        })

        // Add credits to user account
        await CreditService.addCredits({
            userId,
            type: 'PURCHASE',
            amount: parseInt(credits),
            description: `Credit purchase - ${session.metadata.packageName || 'Package'}`,
            metadata: {
                stripeSessionId: session.id,
                stripePaymentId: session.payment_intent
            }
        })

        console.log(`Successfully processed purchase for user ${userId}: ${credits} credits`)
    } catch (error) {
        console.error('Error handling checkout completion:', error)
    }
}

async function handlePaymentSucceeded(paymentIntent: any) {
    try {
        // Additional handling if needed
        console.log('Payment succeeded:', paymentIntent.id)
    } catch (error) {
        console.error('Error handling payment success:', error)
    }
}

async function handlePaymentFailed(paymentIntent: any) {
    try {
        // Find and update purchase status
        const purchase = await prisma.purchase.findFirst({
            where: { stripePaymentId: paymentIntent.id }
        })

        if (purchase) {
            await prisma.purchase.update({
                where: { id: purchase.id },
                data: { status: 'FAILED' }
            })
        }

        console.log('Payment failed:', paymentIntent.id)
    } catch (error) {
        console.error('Error handling payment failure:', error)
    }
}