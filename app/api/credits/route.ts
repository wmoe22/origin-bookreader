import { CreditService } from '@/lib/credit-service'
import { createClient } from '@/utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
    try {
        const supabase = createClient()
        const { data: { user }, error } = await supabase.auth.getUser()

        if (error || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const credits = await CreditService.getUserCredits(user.id)
        return NextResponse.json({ credits })
    } catch (error) {
        console.error('Error fetching credits:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    try {
        const supabase = createClient()
        const { data: { user }, error } = await supabase.auth.getUser()

        if (error || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { type, amount, description, metadata } = await req.json()

        const result = await CreditService.deductCredits({
            userId: user.id,
            type,
            amount: -Math.abs(amount), // Ensure negative for deduction
            description,
            metadata
        })

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 400 })
        }

        return NextResponse.json({
            success: true,
            newBalance: result.newBalance
        })
    } catch (error) {
        console.error('Error processing credit transaction:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}