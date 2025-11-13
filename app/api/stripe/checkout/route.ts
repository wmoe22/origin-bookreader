import { stripe, STRIPE_PLANS, StripePlan } from '@/lib/stripe'
import { createClient } from '@/utils/supabase/server'
import { PrismaClient } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
    try {
        const supabase = createClient()
        const { data: { user }, error } = await supabase.auth.getUser()

        if (error || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { plan } = await req.json() as { plan: StripePlan }

        if (!plan || !STRIPE_PLANS[plan]) {
            return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
        }

        const selectedPlan = STRIPE_PLANS[plan]

        // Get or create Stripe customer
        let stripeCustomerId: string

        const existingUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { stripeCustomerId: true }
        })

        if (existingUser?.stripeCustomerId) {
            stripeCustomerId = existingUser.stripeCustomerId
        } else {
            const customer = await stripe.customers.create({
                email: user.email || '',
                metadata: {
                    userId: user.id,
                },
            })

            stripeCustomerId = customer.id

            await prisma.user.update({
                where: { id: user.id },
                data: { stripeCustomerId }
            })
        }

        // Create purchase record
        const purchase = await prisma.purchase.create({
            data: {
                userId: user.id,
                packageName: selectedPlan.name,
                credits: selectedPlan.credits,
                amount: selectedPlan.price / 100, // Convert cents to dollars
                status: 'PENDING'
            }
        })

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            customer: stripeCustomerId,
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `${selectedPlan.name} Credit Package`,
                            description: `${selectedPlan.credits} credits for text-to-speech, transcription, and book uploads`,
                        },
                        unit_amount: selectedPlan.price,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/credits?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?tab=billing&canceled=true`,
            metadata: {
                userId: user.id,
                purchaseId: purchase.id,
                credits: selectedPlan.credits.toString(),
            },
        })

        // Update purchase with session ID
        await prisma.purchase.update({
            where: { id: purchase.id },
            data: { stripeSessionId: session.id }
        })

        return NextResponse.json({ sessionId: session.id, url: session.url })
    } catch (error) {
        console.error('Error creating checkout session:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}