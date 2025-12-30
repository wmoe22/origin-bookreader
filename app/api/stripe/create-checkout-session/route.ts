import { CUSTOM_HOUR_RATE_CENTS, stripe, STRIPE_HOURS_PACKAGES, STRIPE_ULTRA_SUBSCRIPTION } from '@/lib/stripe'
import { createClient } from '@/utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { type, packageId, customHours } = body

        // Validate type
        if (!['hours', 'subscription'].includes(type)) {
            return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
        }

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        const successUrl = `${appUrl}/library?payment=success&session_id={CHECKOUT_SESSION_ID}`
        const cancelUrl = `${appUrl}/library?payment=cancelled`

        let sessionConfig: any = {
            mode: type === 'subscription' ? 'subscription' : 'payment',
            success_url: successUrl,
            cancel_url: cancelUrl,
            client_reference_id: user.id,
            metadata: {
                userId: user.id,
                type,
            },
        }

        if (type === 'hours') {
            let priceId: string
            let hours: number
            let minutes: number

            if (packageId === 'custom') {
                // Custom hours package
                if (!customHours || customHours < 1 || customHours > 100) {
                    return NextResponse.json({ error: 'Invalid custom hours' }, { status: 400 })
                }

                hours = customHours
                minutes = hours * 60
                const amount = Math.round(hours * CUSTOM_HOUR_RATE_CENTS)

                // Create a one-time price for custom hours
                const price = await stripe.prices.create({
                    unit_amount: amount,
                    currency: 'usd',
                    product_data: {
                        name: `${hours} Hours Listening Time`,
                        description: `Custom package - ${hours} hours of audiobook listening`,
                        metadata: {
                            hours: hours.toString(),
                        },
                    },
                })

                priceId = price.id
            } else {
                // Preset package (15hr or 30hr)
                const pkg = STRIPE_HOURS_PACKAGES[packageId as keyof typeof STRIPE_HOURS_PACKAGES]
                if (!pkg) {
                    return NextResponse.json({ error: 'Invalid package' }, { status: 400 })
                }

                priceId = pkg.priceId
                hours = pkg.hours
                minutes = pkg.minutes
            }

            sessionConfig.line_items = [
                {
                    price: priceId,
                    quantity: 1,
                },
            ]
            sessionConfig.metadata.hours = hours.toString()
            sessionConfig.metadata.minutes = minutes.toString()
        } else {
            // Ultra subscription
            sessionConfig.line_items = [
                {
                    price: STRIPE_ULTRA_SUBSCRIPTION.priceId,
                    quantity: 1,
                },
            ]
        }

        const session = await stripe.checkout.sessions.create(sessionConfig)

        return NextResponse.json({ url: session.url })
    } catch (error: any) {
        console.error('Stripe checkout error:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to create checkout session' },
            { status: 500 }
        )
    }
}
