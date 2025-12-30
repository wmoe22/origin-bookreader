import { processBook } from "@/lib/book-processor"
import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function POST(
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

        // Verify book ownership
        const book = await prisma.book.findFirst({
            where: {
                id,
                userId: user.id
            }
        })

        if (!book) {
            return NextResponse.json({ error: "Book not found" }, { status: 404 })
        }

        // Trigger processing
        processBook(id).catch(error => {
            console.error('Processing error:', error)
        })

        return NextResponse.json({ message: "Processing started" })
    } catch (error) {
        console.error("Error triggering processing:", error)
        return NextResponse.json({ error: "Failed to start processing" }, { status: 500 })
    }
}
