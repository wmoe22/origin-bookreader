import { UserService } from '@/lib/user-service'
import { createClient } from '@/utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        // Get the authenticated user from Supabase
        const supabase = createClient()
        const { data: { user: supabaseUser }, error: authError } = await supabase.auth.getUser()

        if (authError || !supabaseUser) {
            return NextResponse.json({
                success: false,
                error: 'Authentication required',
                message: 'Please sign in to sync your account.',
                code: 'UNAUTHORIZED'
            }, { status: 401 })
        }

        // Sync user to our database
        try {
            const dbUser = await UserService.syncUser(supabaseUser)

            console.log(`User synced successfully: ${dbUser.id} (${dbUser.email})`)

            return NextResponse.json({
                success: true,
                message: 'User synced successfully',
                user: {
                    id: dbUser.id,
                    email: dbUser.email,
                    credits: dbUser.credits,
                    dailyCreditsUsed: dbUser.dailyCreditsUsed,
                    lastCreditReset: dbUser.lastCreditReset
                }
            })
        } catch (syncError) {
            console.error('User sync failed:', syncError)

            return NextResponse.json({
                success: false,
                error: 'Sync failed',
                message: 'Failed to sync user data. Please try again.',
                code: 'SYNC_FAILED',
                details: syncError instanceof Error ? syncError.message : 'Unknown error'
            }, { status: 500 })
        }
    } catch (error) {
        console.error('Auth sync error:', error)

        return NextResponse.json({
            success: false,
            error: 'Internal server error',
            message: 'Something went wrong. Please try again.',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}

// Also support GET for checking sync status
export async function GET(request: NextRequest) {
    try {
        const supabase = createClient()
        const { data: { user: supabaseUser }, error: authError } = await supabase.auth.getUser()

        if (authError || !supabaseUser) {
            return NextResponse.json({
                success: false,
                synced: false,
                message: 'Not authenticated'
            })
        }

        // Check if user exists in our database
        const dbUser = await UserService.getUser(supabaseUser.id)

        return NextResponse.json({
            success: true,
            synced: !!dbUser,
            user: dbUser ? {
                id: dbUser.id,
                email: dbUser.email,
                credits: dbUser.credits,
                dailyCreditsUsed: dbUser.dailyCreditsUsed,
                lastCreditReset: dbUser.lastCreditReset
            } : null
        })
    } catch (error) {
        console.error('Auth sync check error:', error)

        return NextResponse.json({
            success: false,
            synced: false,
            error: 'Failed to check sync status'
        })
    }
}