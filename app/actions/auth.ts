"use server";

import { prisma } from "@/lib/prisma";
import { createClient } from "@/utils/supabase/server";

export async function syncUserToDatabase() {
    const supabase = await createClient();

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return { error: "Not authenticated" };
    }

    try {
        // Check if user exists in our database
        const existingUser = await prisma.user.findUnique({
            where: { id: user.id },
        });

        if (!existingUser) {
            // Create new user in our database
            await prisma.user.create({
                data: {
                    id: user.id,
                    email: user.email!,
                    full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
                    role: "GUEST",
                },
            });
        }

        return { success: true };
    } catch (error) {
        console.error("Error syncing user:", error);
        return { error: "Failed to sync user" };
    }
}

export async function getCurrentUser() {
    const supabase = await createClient();

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return null;
    }

    try {
        const dbUser = await prisma.user.findUnique({
            where: { id: user.id },
        });

        return dbUser;
    } catch (error) {
        console.error("Error fetching user:", error);
        return null;
    }
}
