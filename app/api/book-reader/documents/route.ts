import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId') || 'anonymous'

        const { documentManager } = await import("@/lib/document-manager")
        const documents = await documentManager.getUserDocuments(userId)

        return NextResponse.json({
            documents,
            success: true
        })
    } catch (error) {
        console.error("Error fetching user documents:", error)
        return NextResponse.json(
            { error: "Failed to fetch documents" },
            { status: 500 }
        )
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const docId = searchParams.get('docId')
        const userId = searchParams.get('userId') || 'anonymous'

        if (!docId) {
            return NextResponse.json(
                { error: "Document ID is required" },
                { status: 400 }
            )
        }

        const { documentManager } = await import("@/lib/document-manager")

        // Check access
        const hasAccess = await documentManager.hasAccess(docId, userId)
        if (!hasAccess) {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            )
        }

        await documentManager.deleteDocument(docId, userId)

        return NextResponse.json({
            success: true,
            message: "Document deleted successfully"
        })
    } catch (error) {
        console.error("Error deleting document:", error)
        return NextResponse.json(
            { error: "Failed to delete document" },
            { status: 500 }
        )
    }
}