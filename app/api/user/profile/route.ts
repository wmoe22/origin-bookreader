import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()


        console.log("user here", user, "authError", authError)
        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const dbUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: {
                id: true,
                name: true,
                email: true,
                plan: true,
                credits: true,
                notificationsEnabled: true,
                autoImportEnabled: true,
                referralCode: true,
            }
        })

        if (!dbUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        return NextResponse.json(dbUser)
    } catch (error) {
        console.error("Error fetching user profile:", error)
        return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
    }
}

export async function PATCH(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await request.json()
        const { name, notificationsEnabled, autoImportEnabled } = body

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: {
                ...(name !== undefined && { name }),
                ...(notificationsEnabled !== undefined && { notificationsEnabled }),
                ...(autoImportEnabled !== undefined && { autoImportEnabled }),
            },
            select: {
                id: true,
                name: true,
                email: true,
                plan: true,
                credits: true,
                notificationsEnabled: true,
                autoImportEnabled: true,
                referralCode: true,
            }
        })

        return NextResponse.json(updatedUser)
    } catch (error) {
        console.error("Error updating user profile:", error)
        return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
    }
}
