import { stripe } from '@/lib/stripe'
import { createClient } from '@/utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
    try {
        const supabase = createClient()
        const { data: { user }, error } = await supabase.auth.getUser()

        if (error || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const url = new URL(req.url)
        const sessionId = url.searchParams.get('session_id')

        if (!sessionId) {
            return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId)

        if (session.metadata?.userId !== user.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        return NextResponse.json({
            status: session.payment_status,
            customerEmail: session.customer_details?.email,
            amountTotal: session.amount_total,
            credits: session.metadata?.credits
        })
    } catch (error) {
        console.error('Error verifying session:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}