"use server"

import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"

export async function syncUserToDatabase() {
    const supabase = await createClient()

    const { data: { user: authUser }, error } = await supabase.auth.getUser()

    if (error || !authUser) {
        return { success: false, error: "Not authenticated" }
    }

    try {
        // Check if user exists
        let user = await prisma.user.findUnique({
            where: { id: authUser.id }
        })

        if (!user) {
            // Create new user with default values
            user = await prisma.user.create({
                data: {
                    id: authUser.id,
                    email: authUser.email!,
                    name: authUser.user_metadata?.name || authUser.email?.split('@')[0],
                    avatarUrl: authUser.user_metadata?.avatar_url,
                    plan: "FREE",
                    credits: 540, // 9 hours for free users
                }
            })

            // Create default collections
            await prisma.collection.createMany({
                data: [
                    { userId: user.id, name: "Imports", type: "IMPORTS" },
                    { userId: user.id, name: "Links", type: "LINKS" },
                    { userId: user.id, name: "Books", type: "BOOKS" },
                    { userId: user.id, name: "Text", type: "TEXT" },
                ]
            })
        }

        return { success: true, user }
    } catch (error) {
        console.error("Error syncing user:", error)
        return { success: false, error: "Failed to sync user" }
    }
}

export async function getUserWithCollections() {
    const supabase = await createClient()

    const { data: { user: authUser }, error } = await supabase.auth.getUser()

    if (error || !authUser) {
        return null
    }

    const user = await prisma.user.findUnique({
        where: { id: authUser.id },
        include: {
            collections: {
                orderBy: { createdAt: 'asc' }
            }
        }
    })

    return user
}
