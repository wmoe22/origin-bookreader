import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const collections = await prisma.collection.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'asc' },
            include: {
                _count: {
                    select: { books: true }
                }
            }
        })

        return NextResponse.json(collections)
    } catch (error) {
        console.error("Error fetching collections:", error)
        return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { name, color, icon } = await request.json()

        if (!name) {
            return NextResponse.json({ error: "Name is required" }, { status: 400 })
        }

        const collection = await prisma.collection.create({
            data: {
                userId: user.id,
                name,
                type: 'CUSTOM',
                color,
                icon
            }
        })

        return NextResponse.json(collection)
    } catch (error) {
        console.error("Error creating collection:", error)
        return NextResponse.json({ error: "Failed to create collection" }, { status: 500 })
    }
}
