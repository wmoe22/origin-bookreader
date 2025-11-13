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

        const url = new URL(req.url)
        const limit = parseInt(url.searchParams.get('limit') || '50')
        const offset = parseInt(url.searchParams.get('offset') || '0')

        const transactions = await CreditService.getCreditHistory(user.id, limit, offset)
        return NextResponse.json({ transactions })
    } catch (error) {
        console.error('Error fetching credit history:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}