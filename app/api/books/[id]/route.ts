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
            where: { id, userId: user.id },
            include: {
                collection: true,
                chapters: {
                    orderBy: { orderIndex: 'asc' }
                }
            }
        })

        if (!book) {
            return NextResponse.json({ error: "Book not found" }, { status: 404 })
        }

        return NextResponse.json(book)
    } catch (error) {
        console.error("Error fetching book:", error)
        return NextResponse.json({ error: "Failed to fetch book" }, { status: 500 })
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await request.json()
        const { isArchived, collectionId, currentPosition, totalMinutes } = body

        // Verify book belongs to user
        const book = await prisma.book.findFirst({
            where: { id: params.id, userId: user.id }
        })

        if (!book) {
            return NextResponse.json({ error: "Book not found" }, { status: 404 })
        }

        // Update book
        const updatedBook = await prisma.book.update({
            where: { id: params.id },
            data: {
                ...(isArchived !== undefined && { isArchived }),
                ...(collectionId !== undefined && { collectionId }),
                ...(currentPosition !== undefined && { currentPosition }),
                ...(totalMinutes !== undefined && { totalMinutes }),
            },
            include: {
                collection: true
            }
        })

        return NextResponse.json(updatedBook)
    } catch (error) {
        console.error("Error updating book:", error)
        return NextResponse.json({ error: "Failed to update book" }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Verify book belongs to user
        const book = await prisma.book.findFirst({
            where: { id: params.id, userId: user.id }
        })

        if (!book) {
            return NextResponse.json({ error: "Book not found" }, { status: 404 })
        }

        // Delete from storage if it's an uploaded file
        if (book.filePath) {
            const { error: storageError } = await supabase.storage
                .from('books')
                .remove([book.filePath])

            if (storageError) {
                console.error('Error deleting file from storage:', storageError)
            }
        }

        // Delete book from database
        await prisma.book.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting book:", error)
        return NextResponse.json({ error: "Failed to delete book" }, { status: 500 })
    }
}
