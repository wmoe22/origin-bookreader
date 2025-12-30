import { processBook } from "@/lib/book-processor"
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
        const { title, description, sourceType, filePath, fileType, content, sourceUrl, wordCount, totalMinutes, processingStatus } = body

        // Get the Imports collection
        const importsCollection = await prisma.collection.findFirst({
            where: {
                userId: user.id,
                type: "IMPORTS"
            }
        })

        // Create book record
        const book = await prisma.book.create({
            data: {
                userId: user.id,
                collectionId: importsCollection?.id,
                title,
                description,
                sourceType,
                filePath,
                fileType,
                content,
                sourceUrl,
                wordCount: wordCount || 0,
                totalMinutes: totalMinutes || 0,
                processingStatus: processingStatus || ((filePath && fileType) ? 'PENDING' : 'COMPLETED')
            }
        })

        // Only trigger background processing if content wasn't processed during upload
        if (filePath && fileType && ['PDF', 'DOCX', 'TXT'].includes(fileType.toUpperCase()) && !content) {
            processBook(book.id).catch(error => {
                console.error('Background processing error:', error)
            })
        }

        return NextResponse.json(book)
    } catch (error) {
        console.error("Error creating book:", error)
        return NextResponse.json({ error: "Failed to create book" }, { status: 500 })
    }
}

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const collectionId = searchParams.get('collectionId')
        const isArchived = searchParams.get('archived') === 'true'

        const books = await prisma.book.findMany({
            where: {
                userId: user.id,
                ...(collectionId && { collectionId }),
                isArchived,
            },
            include: {
                collection: true,
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json(books)
    } catch (error) {
        console.error("Error fetching books:", error)
        return NextResponse.json({ error: "Failed to fetch books" }, { status: 500 })
    }
}
