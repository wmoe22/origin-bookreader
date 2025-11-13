import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export type CreditActionType = 'PURCHASE' | 'TEXT_TO_SPEECH' | 'SPEECH_TO_TEXT' | 'BOOK_UPLOAD' | 'REFUND' | 'BONUS'

interface CreditTransaction {
    userId: string
    type: CreditActionType
    amount: number
    description: string
    metadata?: any
}

export class CreditService {
    static async getUserCredits(userId: string): Promise<number> {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { credits: true }
        })
        return user?.credits || 0
    }

    static async hasEnoughCredits(userId: string, requiredCredits: number): Promise<boolean> {
        const currentCredits = await this.getUserCredits(userId)
        return currentCredits >= requiredCredits
    }

    static async deductCredits(transaction: CreditTransaction): Promise<{ success: boolean; newBalance: number; error?: string }> {
        try {
            const result = await prisma.$transaction(async (tx) => {
                // Check current balance
                const user = await tx.user.findUnique({
                    where: { id: transaction.userId },
                    select: { credits: true }
                })

                if (!user) {
                    throw new Error('User not found')
                }

                const newBalance = user.credits + transaction.amount // amount is negative for deductions

                if (newBalance < 0) {
                    throw new Error('Insufficient credits')
                }

                // Update user credits
                const updatedUser = await tx.user.update({
                    where: { id: transaction.userId },
                    data: { credits: newBalance }
                })

                // Log the transaction
                await tx.creditTransaction.create({
                    data: {
                        userId: transaction.userId,
                        type: transaction.type,
                        amount: transaction.amount,
                        description: transaction.description,
                        metadata: transaction.metadata
                    }
                })

                return updatedUser.credits
            })

            return { success: true, newBalance: result }
        } catch (error) {
            return {
                success: false,
                newBalance: await this.getUserCredits(transaction.userId),
                error: error instanceof Error ? error.message : 'Unknown error'
            }
        }
    }

    static async addCredits(transaction: CreditTransaction): Promise<{ success: boolean; newBalance: number; error?: string }> {
        // Ensure amount is positive for adding credits
        const positiveTransaction = { ...transaction, amount: Math.abs(transaction.amount) }
        return this.deductCredits(positiveTransaction)
    }

    static async getCreditHistory(userId: string, limit: number = 50, offset: number = 0) {
        return prisma.creditTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
            select: {
                id: true,
                type: true,
                amount: true,
                description: true,
                metadata: true,
                createdAt: true
            }
        })
    }

    static async getCreditStats(userId: string) {
        const [currentCredits, totalUsed, totalPurchased] = await Promise.all([
            this.getUserCredits(userId),
            prisma.creditTransaction.aggregate({
                where: {
                    userId,
                    amount: { lt: 0 } // Negative amounts are usage
                },
                _sum: { amount: true }
            }),
            prisma.creditTransaction.aggregate({
                where: {
                    userId,
                    amount: { gt: 0 } // Positive amounts are purchases
                },
                _sum: { amount: true }
            })
        ])

        return {
            currentCredits,
            totalUsed: Math.abs(totalUsed._sum.amount || 0),
            totalPurchased: totalPurchased._sum.amount || 0
        }
    }
}