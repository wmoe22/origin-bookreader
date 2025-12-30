import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { code } = await request.json()

        if (!code) {
            return NextResponse.json({ error: "Code is required" }, { status: 400 })
        }

        // Find the redeem code
        const redeemCode = await prisma.redeemCode.findUnique({
            where: { code: code.trim().toUpperCase() }
        })

        if (!redeemCode) {
            return NextResponse.json({ error: "Invalid code" }, { status: 404 })
        }

        // Check if expired
        if (redeemCode.expiresAt && new Date() > redeemCode.expiresAt) {
            return NextResponse.json({ error: "Code has expired" }, { status: 400 })
        }

        // Check if max uses reached
        if (redeemCode.currentUses >= redeemCode.maxUses) {
            return NextResponse.json({ error: "Code has been fully redeemed" }, { status: 400 })
        }

        // Check if user already redeemed this code
        const existingRedemption = await prisma.redeemedCode.findUnique({
            where: {
                userId_redeemCodeId: {
                    userId: user.id,
                    redeemCodeId: redeemCode.id
                }
            }
        })

        if (existingRedemption) {
            return NextResponse.json({ error: "You have already redeemed this code" }, { status: 400 })
        }

        // Redeem the code
        await prisma.$transaction(async (tx) => {
            // Create redemption record
            await tx.redeemedCode.create({
                data: {
                    userId: user.id,
                    redeemCodeId: redeemCode.id
                }
            })

            // Update code usage
            await tx.redeemCode.update({
                where: { id: redeemCode.id },
                data: { currentUses: { increment: 1 } }
            })

            // Apply the reward
            if (redeemCode.type === 'HOURS') {
                await tx.user.update({
                    where: { id: user.id },
                    data: { credits: { increment: redeemCode.value || 0 } }
                })
            } else if (redeemCode.type === 'BOOK' && redeemCode.bookId) {
                // TODO: Add book to user's library
            }
        })

        const message = redeemCode.type === 'HOURS'
            ? `Successfully redeemed ${Math.floor((redeemCode.value || 0) / 60)} hours!`
            : 'Book added to your library!'

        return NextResponse.json({ success: true, message })
    } catch (error) {
        console.error("Error redeeming code:", error)
        return NextResponse.json({ error: "Failed to redeem code" }, { status: 500 })
    }
}
