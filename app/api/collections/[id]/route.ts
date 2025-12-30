import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function PATCH(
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
        const { name, color, icon } = await request.json()

        // Check if collection exists and belongs to user
        const collection = await prisma.collection.findFirst({
            where: { id, userId: user.id }
        })

        if (!collection) {
            return NextResponse.json({ error: "Collection not found" }, { status: 404 })
        }

        // Prevent editing default collections
        if (collection.type !== 'CUSTOM') {
            return NextResponse.json({ error: "Cannot edit default collections" }, { status: 400 })
        }

        const updated = await prisma.collection.update({
            where: { id },
            data: {
                name: name || collection.name,
                color,
                icon
            }
        })

        return NextResponse.json(updated)
    } catch (error) {
        console.error("Error updating collection:", error)
        return NextResponse.json({ error: "Failed to update collection" }, { status: 500 })
    }
}

export async function DELETE(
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

        // Check if collection exists and belongs to user
        const collection = await prisma.collection.findFirst({
            where: { id, userId: user.id }
        })

        if (!collection) {
            return NextResponse.json({ error: "Collection not found" }, { status: 404 })
        }

        // Prevent deleting default collections
        if (collection.type !== 'CUSTOM') {
            return NextResponse.json({ error: "Cannot delete default collections" }, { status: 400 })
        }

        // Get the "Imports" collection to move books to
        const importsCollection = await prisma.collection.findFirst({
            where: { userId: user.id, type: 'IMPORTS' }
        })

        if (!importsCollection) {
            return NextResponse.json({ error: "Imports collection not found" }, { status: 500 })
        }

        // Move all books from this collection to Imports
        await prisma.book.updateMany({
            where: { collectionId: id },
            data: { collectionId: importsCollection.id }
        })

        // Delete the collection
        await prisma.collection.delete({
            where: { id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting collection:", error)
        return NextResponse.json({ error: "Failed to delete collection" }, { status: 500 })
    }
}
