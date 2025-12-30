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

        // Get or create author profile
        let authorProfile = await prisma.authorProfile.findUnique({
            where: { userId: user.id }
        })

        if (!authorProfile) {
            return NextResponse.json({ books: [], stats: null })
        }

        // Get published books
        const books = await prisma.publishedBook.findMany({
            where: { authorProfileId: authorProfile.id },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                title: true,
                subtitle: true,
                coverUrl: true,
                status: true,
                totalListens: true,
                totalMinutes: true,
                listPrice: true,
                createdAt: true,
                publishedAt: true,
            }
        })

        // Calculate stats
        const stats = {
            totalBooks: books.length,
            totalListens: books.reduce((sum, book) => sum + book.totalListens, 0),
            totalEarnings: books.reduce((sum, book) => {
                // Simple calculation: $1.10 per 100 listens for PER_LISTENER
                return sum + (book.totalListens * 0.011)
            }, 0),
            pendingReviews: books.filter(book => book.status === 'PENDING').length,
        }

        return NextResponse.json({ books, stats })
    } catch (error) {
        console.error("Error fetching author dashboard:", error)
        return NextResponse.json({ error: "Failed to fetch dashboard" }, { status: 500 })
    }
}
