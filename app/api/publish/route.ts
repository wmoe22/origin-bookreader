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

        const body = await request.json()
        const { authorProfile, book, distribution, publishing } = body

        // Validate required fields
        if (!authorProfile?.displayName || !book?.title || !book?.authorName) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            )
        }

        // Check if user has author profile, create or update
        let existingProfile = await prisma.authorProfile.findUnique({
            where: { userId: user.id }
        })

        if (!existingProfile) {
            existingProfile = await prisma.authorProfile.create({
                data: {
                    userId: user.id,
                    displayName: authorProfile.displayName,
                    bio: authorProfile.bio,
                    avatarUrl: authorProfile.avatarUrl,
                    websiteUrl: authorProfile.websiteUrl,
                    isVerified: false
                }
            })
        } else {
            existingProfile = await prisma.authorProfile.update({
                where: { userId: user.id },
                data: {
                    displayName: authorProfile.displayName,
                    bio: authorProfile.bio,
                    avatarUrl: authorProfile.avatarUrl,
                    websiteUrl: authorProfile.websiteUrl,
                }
            })
        }

        // Use selected author profile or the user's profile
        const authorProfileId = book.selectedAuthorProfileId || existingProfile.id

        // Create published book with new data structure
        const publishedBook = await prisma.publishedBook.create({
            data: {
                authorProfileId: authorProfileId,
                title: book.title,
                subtitle: book.subtitle,
                coverUrl: book.coverUrl || '',
                description: book.description || '',
                edition: book.edition,
                series: book.series,
                isbn: distribution?.isbn,
                publishDate: distribution?.publishDate ? new Date(distribution.publishDate) : null,
                language: distribution?.language || 'en',
                category: book.category || 'FICTION',
                genres: book.genres || [],
                targetAudience: distribution?.targetAudience || 'ALL_AGES',
                matureContent: distribution?.matureContent || false,
                displayMode: distribution?.displayMode || 'AUDIO_ONLY',
                status: 'PENDING',
                copyrightType: publishing?.copyrightType || 'OWNED',
                payoutType: publishing?.payoutType || 'NONE',
                listPrice: publishing?.listPrice || 0,
            }
        })

        return NextResponse.json({ success: true, bookId: publishedBook.id })
    } catch (error) {
        console.error("Error publishing book:", error)
        return NextResponse.json(
            {
                error: "Failed to publish book",
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}
