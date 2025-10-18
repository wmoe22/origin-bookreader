import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { filename, fileUrl, creditsUsed } = await request.json()
        const cookieStore = await cookies();
        const supabase = createClient(cookieStore as any);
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
            return NextResponse.json(
                { error: 'Insufficient credits' },
                { status: 400 }
            )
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
        const cookieStore = await cookies();
        const supabase = createClient(cookieStore as any);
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