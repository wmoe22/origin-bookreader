import { prisma } from '@/lib/database'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: params.id },
            select: {
                credits: true,
                dailyCreditsUsed: true,
                lastCreditReset: true,
            },
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        // Reset daily credits if it's a new day
        const today = new Date().toDateString()
        const lastReset = user.lastCreditReset.toDateString()

        if (today !== lastReset) {
            const updatedUser = await prisma.user.update({
                where: { id: params.id },
                data: {
                    dailyCreditsUsed: 0,
                    lastCreditReset: new Date(),
                },
                select: {
                    credits: true,
                    dailyCreditsUsed: true,
                    lastCreditReset: true,
                },
            })
            return NextResponse.json(updatedUser)
        }

        return NextResponse.json(user)
    } catch (error) {
        console.error('Error fetching user credits:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}