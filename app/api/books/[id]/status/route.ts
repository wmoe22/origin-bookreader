import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params

        const book = await prisma.book.findFirst({
            where: {
                id,
                userId: user.id
            },
            select: {
                id: true,
                title: true,
                processingStatus: true,
                processingError: true,
                wordCount: true,
                totalMinutes: true
            }
        })

        if (!book) {
            return NextResponse.json({ error: "Book not found" }, { status: 404 })
        }

        return NextResponse.json(book)
    } catch (error) {
        console.error("Error fetching book status:", error)
        return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 })
    }
}
