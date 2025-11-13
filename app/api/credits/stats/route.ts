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

        const stats = await CreditService.getCreditStats(user.id)
        return NextResponse.json(stats)
    } catch (error) {
        console.error('Error fetching credit stats:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}