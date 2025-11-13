import { prisma } from '@/lib/database';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { filename, fileUrl, creditsUsed } = await request.json()
        const supabase = createClient();
        // Get user from Supabase auth
        const authHeader = request.headers.get('authorization')
        if (!authHeader) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.replace('Bearer ', '')
        const { data: { user }, error: authError } = await supabase.auth.getUser(token)

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Check if user exists in database, create if not
        let dbUser = await prisma.user.findUnique({
            where: { id: user.id },
        })

        if (!dbUser) {
            dbUser = await prisma.user.create({
                data: {
                    id: user.id,
                    email: user.email!,
                },
            })
        }

        // Check if user has enough credits
        const today = new Date().toDateString()
        const lastReset = dbUser.lastCreditReset.toDateString()

        let availableCredits = dbUser.credits
        let dailyCreditsUsed = dbUser.dailyCreditsUsed

        if (today !== lastReset) {
            dailyCreditsUsed = 0
        }

        const dailyCreditsAvailable = Math.max(0, 3 - dailyCreditsUsed)
        const totalAvailable = availableCredits + dailyCreditsAvailable

        if (totalAvailable < creditsUsed) {
            return NextResponse.json({
                success: false,
                error: 'Not enough credits',
                message: `You need ${creditsUsed} credits to transcribe this file, but you only have ${totalAvailable} credits available.`,
                code: 'INSUFFICIENT_CREDITS',
                details: {
                    required: creditsUsed,
                    available: totalAvailable,
                    shortfall: creditsUsed - totalAvailable,
                    breakdown: {
                        purchasedCredits: availableCredits,
                        dailyFreeCredits: dailyCreditsAvailable,
                        dailyCreditsUsed: dailyCreditsUsed
                    }
                },
                suggestions: [
                    'Purchase more credits from your account dashboard',
                    'Try transcribing a shorter audio file',
                    'Wait until tomorrow for your daily free credits to reset',
                    'Check if you have any unused credits from previous purchases'
                ]
            }, { status: 200 }); // Use 200 instead of 400 for better UX
        }

        // Deduct credits
        let newCredits = availableCredits
        let newDailyUsed = dailyCreditsUsed
        let creditsToDeduct = creditsUsed

        if (dailyCreditsAvailable > 0) {
            const dailyToUse = Math.min(creditsToDeduct, dailyCreditsAvailable)
            newDailyUsed += dailyToUse
            creditsToDeduct -= dailyToUse
        }

        if (creditsToDeduct > 0) {
            newCredits -= creditsToDeduct
        }

        // Update user credits
        await prisma.user.update({
            where: { id: user.id },
            data: {
                credits: newCredits,
                dailyCreditsUsed: newDailyUsed,
                lastCreditReset: today !== lastReset ? new Date() : dbUser.lastCreditReset,
            },
        })

        // Create transcription record
        const transcription = await prisma.transcription.create({
            data: {
                userId: user.id,
                filename,
                fileUrl,
                creditsUsed,
                status: 'PENDING',
            },
        })

        // TODO: Trigger actual transcription processing here
        // This would typically involve calling Deepgram API or similar service

        return NextResponse.json(transcription)
    } catch (error) {
        console.error('Error creating transcription:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function GET(request: NextRequest) {
    try {
        // Get user from Supabase auth
        const authHeader = request.headers.get('authorization')
        const supabase = createClient();
        if (!authHeader) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.replace('Bearer ', '')
        const { data: { user }, error: authError } = await supabase.auth.getUser(token)

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const transcriptions = await prisma.transcription.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' },
        })

        return NextResponse.json(transcriptions)
    } catch (error) {
        console.error('Error fetching transcriptions:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}