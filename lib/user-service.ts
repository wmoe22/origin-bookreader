import type { User as SupabaseUser } from '@supabase/supabase-js'
import { prisma } from './database'

export interface UserData {
    id: string
    email: string
    credits?: number
    dailyCreditsUsed?: number
    lastCreditReset?: Date
    stripeCustomerId?: string
}

export class UserService {
    /**
     * Sync user from Supabase Auth to our database
     * Creates user if doesn't exist, updates if exists
     */
    static async syncUser(supabaseUser: SupabaseUser): Promise<UserData> {
        try {
            // Check if user exists in our database
            let dbUser = await prisma.user.findUnique({
                where: { id: supabaseUser.id }
            })

            if (!dbUser) {
                // Create new user with default credits
                console.log(`Creating new user: ${supabaseUser.email}`)

                dbUser = await prisma.user.create({
                    data: {
                        id: supabaseUser.id,
                        email: supabaseUser.email!,
                        credits: 10, // Start with 10 free credits
                        dailyCreditsUsed: 0,
                        lastCreditReset: new Date()
                    }
                })

                console.log(`User created successfully: ${dbUser.id}`)
            } else {
                // Update existing user if email changed
                if (dbUser.email !== supabaseUser.email) {
                    console.log(`Updating user email: ${dbUser.id}`)

                    dbUser = await prisma.user.update({
                        where: { id: supabaseUser.id },
                        data: { email: supabaseUser.email! }
                    })
                }

                // Reset daily credits if it's a new day
                const today = new Date().toDateString()
                const lastReset = dbUser.lastCreditReset.toDateString()

                if (today !== lastReset) {
                    console.log(`Resetting daily credits for user: ${dbUser.id}`)

                    dbUser = await prisma.user.update({
                        where: { id: supabaseUser.id },
                        data: {
                            dailyCreditsUsed: 0,
                            lastCreditReset: new Date()
                        }
                    })
                }
            }

            return {
                id: dbUser.id,
                email: dbUser.email,
                credits: dbUser.credits,
                dailyCreditsUsed: dbUser.dailyCreditsUsed,
                lastCreditReset: dbUser.lastCreditReset,
                stripeCustomerId: dbUser.stripeCustomerId || undefined
            }
        } catch (error) {
            console.error('Error syncing user:', error)
            throw new Error('Failed to sync user data')
        }
    }

    /**
     * Get user from database by ID
     */
    static async getUser(userId: string): Promise<UserData | null> {
        try {
            const dbUser = await prisma.user.findUnique({
                where: { id: userId }
            })

            if (!dbUser) return null

            return {
                id: dbUser.id,
                email: dbUser.email,
                credits: dbUser.credits,
                dailyCreditsUsed: dbUser.dailyCreditsUsed,
                lastCreditReset: dbUser.lastCreditReset,
                stripeCustomerId: dbUser.stripeCustomerId || undefined
            }
        } catch (error) {
            console.error('Error getting user:', error)
            return null
        }
    }

    /**
     * Update user credits
     */
    static async updateCredits(userId: string, credits: number): Promise<UserData> {
        try {
            const dbUser = await prisma.user.update({
                where: { id: userId },
                data: { credits }
            })

            return {
                id: dbUser.id,
                email: dbUser.email,
                credits: dbUser.credits,
                dailyCreditsUsed: dbUser.dailyCreditsUsed,
                lastCreditReset: dbUser.lastCreditReset,
                stripeCustomerId: dbUser.stripeCustomerId || undefined
            }
        } catch (error) {
            console.error('Error updating credits:', error)
            throw new Error('Failed to update credits')
        }
    }

    /**
     * Get user's available credits (purchased + daily free)
     */
    static async getAvailableCredits(userId: string): Promise<{
        total: number
        purchased: number
        dailyFree: number
        dailyUsed: number
    }> {
        try {
            const user = await this.getUser(userId)
            if (!user) {
                throw new Error('User not found')
            }

            // Reset daily credits if it's a new day
            const today = new Date().toDateString()
            const lastReset = user.lastCreditReset!.toDateString()

            let dailyUsed = user.dailyCreditsUsed!
            if (today !== lastReset) {
                dailyUsed = 0
                // Update in database
                await prisma.user.update({
                    where: { id: userId },
                    data: {
                        dailyCreditsUsed: 0,
                        lastCreditReset: new Date()
                    }
                })
            }

            const dailyFree = Math.max(0, 3 - dailyUsed) // 3 free credits per day
            const purchased = user.credits!
            const total = purchased + dailyFree

            return {
                total,
                purchased,
                dailyFree,
                dailyUsed
            }
        } catch (error) {
            console.error('Error getting available credits:', error)
            throw new Error('Failed to get available credits')
        }
    }

    /**
     * Deduct credits from user account
     */
    static async deductCredits(userId: string, amount: number, description: string, metadata?: any): Promise<{
        success: boolean
        newBalance: number
        creditsUsed: {
            fromDaily: number
            fromPurchased: number
        }
    }> {
        try {
            const availableCredits = await this.getAvailableCredits(userId)

            if (availableCredits.total < amount) {
                return {
                    success: false,
                    newBalance: availableCredits.total,
                    creditsUsed: { fromDaily: 0, fromPurchased: 0 }
                }
            }

            let creditsToDeduct = amount
            let dailyUsed = 0
            let purchasedUsed = 0

            // Use daily credits first
            if (availableCredits.dailyFree > 0) {
                const dailyToUse = Math.min(creditsToDeduct, availableCredits.dailyFree)
                dailyUsed = dailyToUse
                creditsToDeduct -= dailyToUse
            }

            // Use purchased credits if needed
            if (creditsToDeduct > 0) {
                purchasedUsed = creditsToDeduct
            }

            // Update user in database
            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: {
                    credits: availableCredits.purchased - purchasedUsed,
                    dailyCreditsUsed: availableCredits.dailyUsed + dailyUsed
                }
            })

            // Record the transaction
            await prisma.creditTransaction.create({
                data: {
                    userId,
                    type: 'BOOK_UPLOAD', // This should be dynamic based on the service
                    amount: -amount,
                    description,
                    metadata
                }
            })

            const newAvailableCredits = await this.getAvailableCredits(userId)

            return {
                success: true,
                newBalance: newAvailableCredits.total,
                creditsUsed: {
                    fromDaily: dailyUsed,
                    fromPurchased: purchasedUsed
                }
            }
        } catch (error) {
            console.error('Error deducting credits:', error)
            throw new Error('Failed to deduct credits')
        }
    }

    /**
     * Add credits to user account (for purchases)
     */
    static async addCredits(userId: string, amount: number, description: string, metadata?: any): Promise<UserData> {
        try {
            const user = await prisma.user.update({
                where: { id: userId },
                data: {
                    credits: { increment: amount }
                }
            })

            // Record the transaction
            await prisma.creditTransaction.create({
                data: {
                    userId,
                    type: 'PURCHASE',
                    amount,
                    description,
                    metadata
                }
            })

            return {
                id: user.id,
                email: user.email,
                credits: user.credits,
                dailyCreditsUsed: user.dailyCreditsUsed,
                lastCreditReset: user.lastCreditReset,
                stripeCustomerId: user.stripeCustomerId || undefined
            }
        } catch (error) {
            console.error('Error adding credits:', error)
            throw new Error('Failed to add credits')
        }
    }
}

export default UserService