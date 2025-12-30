import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function POST() {
    try {
        const supabase = await createClient()
        const { data: { user: authUser }, error } = await supabase.auth.getUser()

        if (error || !authUser) {
            return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 })
        }

        // Check if user exists
        let user = await prisma.user.findUnique({
            where: { id: authUser.id },
            include: {
                collections: true
            }
        })

        if (!user) {
            // User doesn't exist yet - the SQL trigger should create it
            // Wait a moment and try again
            await new Promise(resolve => setTimeout(resolve, 1000))

            user = await prisma.user.findUnique({
                where: { id: authUser.id },
                include: {
                    collections: true
                }
            })

            // If still not found, the trigger might have failed
            if (!user) {
                console.error("User not found after trigger should have created it")
                return NextResponse.json({
                    success: false,
                    message: "User creation failed. Please contact support."
                }, { status: 500 })
            }
        }

        return NextResponse.json({
            success: true,
            synced: true,
            user
        })
    } catch (error) {
        console.error("Error syncing user:", error)
        return NextResponse.json({
            success: false,
            message: "Failed to sync user"
        }, { status: 500 })
    }
}

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user: authUser }, error } = await supabase.auth.getUser()

        if (error || !authUser) {
            return NextResponse.json({ success: false, synced: false }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { id: authUser.id },
            include: {
                collections: true
            }
        })

        if (!user) {
            return NextResponse.json({ success: true, synced: false })
        }

        return NextResponse.json({
            success: true,
            synced: true,
            user
        })
    } catch (error) {
        console.error("Error checking sync status:", error)
        return NextResponse.json({
            success: false,
            synced: false
        }, { status: 500 })
    }
}
