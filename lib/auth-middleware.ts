import { createClient } from '@/utils/supabase/server'
import { NextRequest } from 'next/server'
import { UserService, type UserData } from './user-service'

export interface AuthResult {
    success: boolean
    user?: UserData
    supabaseUser?: any
    error?: string
    code?: 'UNAUTHORIZED' | 'SYNC_FAILED'
}

/**
 * Middleware to authenticate user and sync with database
 * Use this in API routes that require authentication
 */
export async function authenticateAndSyncUser(request?: NextRequest): Promise<AuthResult> {
    try {
        const supabase = createClient()

        // Get user from Supabase Auth
        const { data: { user: supabaseUser }, error: authError } = await supabase.auth.getUser()

        if (authError || !supabaseUser) {
            return {
                success: false,
                error: 'Authentication required. Please sign in to continue.',
                code: 'UNAUTHORIZED'
            }
        }

        // Sync user with our database
        try {
            const dbUser = await UserService.syncUser(supabaseUser)

            return {
                success: true,
                user: dbUser,
                supabaseUser
            }
        } catch (syncError) {
            console.error('User sync failed:', syncError)

            return {
                success: false,
                error: 'Failed to sync user data. Please try again.',
                code: 'SYNC_FAILED'
            }
        }
    } catch (error) {
        console.error('Authentication middleware error:', error)

        return {
            success: false,
            error: 'Authentication failed. Please try again.',
            code: 'UNAUTHORIZED'
        }
    }
}

/**
 * Check if user has enough credits for an operation
 */
export async function checkCredits(userId: string, requiredCredits: number): Promise<{
    hasEnough: boolean
    available: number
    breakdown: {
        total: number
        purchased: number
        dailyFree: number
        dailyUsed: number
    }
}> {
    try {
        const credits = await UserService.getAvailableCredits(userId)

        return {
            hasEnough: credits.total >= requiredCredits,
            available: credits.total,
            breakdown: credits
        }
    } catch (error) {
        console.error('Error checking credits:', error)
        return {
            hasEnough: false,
            available: 0,
            breakdown: { total: 0, purchased: 0, dailyFree: 0, dailyUsed: 0 }
        }
    }
}

/**
 * Create a standardized error response for insufficient credits
 */
export function createInsufficientCreditsResponse(
    required: number,
    available: number,
    breakdown: any
) {
    return {
        success: false,
        error: 'Not enough credits',
        message: `You need ${required} credit${required > 1 ? 's' : ''} to use this service, but you only have ${available} credit${available !== 1 ? 's' : ''} available.`,
        code: 'INSUFFICIENT_CREDITS',
        details: {
            required,
            available,
            shortfall: required - available,
            breakdown
        },
        suggestions: [
            'Purchase more credits from your account dashboard',
            'Try with a smaller file or shorter content',
            available === 0 && breakdown.dailyUsed >= 3
                ? 'Wait until tomorrow for your daily free credits to reset'
                : 'Check if you have any unused daily credits',
            'Contact support if you believe this is an error'
        ]
    }
}

/**
 * Create a standardized error response for authentication failures
 */
export function createAuthErrorResponse(message?: string) {
    return {
        success: false,
        error: 'Authentication required',
        message: message || 'Please sign in to use this service.',
        code: 'UNAUTHORIZED',
        suggestions: [
            'Sign in to your account',
            'Create a new account if you don\'t have one',
            'Check if your session has expired'
        ]
    }
}

export default {
    authenticateAndSyncUser,
    checkCredits,
    createInsufficientCreditsResponse,
    createAuthErrorResponse
}