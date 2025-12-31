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

        // Use database transaction to ensure data consistency
        const result = await prisma.$transaction(async (tx) => {
            // 1. Create or update author profile
            let existingProfile = await tx.authorProfile.findUnique({
                where: { userId: user.id }
            })

            if (!existingProfile) {
                existingProfile = await tx.authorProfile.create({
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
                existingProfile = await tx.authorProfile.update({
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

            // 2. Create PublishedBook record (PENDING status)
            const publishedBook = await tx.publishedBook.create({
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
                    status: 'PENDING', // Waiting for admin approval
                    copyrightType: publishing?.copyrightType || 'OWNED',
                    payoutType: publishing?.payoutType || 'NONE',
                    listPrice: publishing?.listPrice || 0,
                    lastSyncedAt: new Date(),
                }
            })

            // 3. Create Book record linked to PublishedBook
            const bookRecord = await tx.book.create({
                data: {
                    userId: user.id,
                    title: book.title,
                    description: book.description || '',
                    coverUrl: book.coverUrl || '',
                    sourceType: 'PUBLISHED',
                    isForPublishing: true,
                    publishingStatus: 'PENDING',
                    publishedBookId: publishedBook.id,
                    metadata: {
                        authorName: book.authorName,
                        publisher: book.publisher,
                        subtitle: book.subtitle,
                        edition: book.edition,
                        series: book.series,
                        seriesVolume: book.seriesVolume,
                        ...distribution,
                        ...publishing
                    }
                }
            })

            // 4. Update PublishedBook with sourceBookId
            await tx.publishedBook.update({
                where: { id: publishedBook.id },
                data: { sourceBookId: bookRecord.id }
            })

            return { publishedBook, bookRecord }
        })

        return NextResponse.json({
            success: true,
            bookId: result.bookRecord.id,
            publishedBookId: result.publishedBook.id,
            status: 'PENDING'
        })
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