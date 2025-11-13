import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId') || 'anonymous'

        const { documentManager } = await import("@/lib/document-manager")
        const documents = await documentManager.getUserDocuments(userId)

        if (documents.length === 0) {
            return NextResponse.json({
                docId: null,
                message: "No documents found for user",
                success: true
            })
        }

        // Return the most recent document
        const recentDoc = documents[0]

        return NextResponse.json({
            docId: recentDoc.docId,
            title: recentDoc.title,
            status: recentDoc.status,
            createdAt: recentDoc.createdAt,
            success: true
        })
    } catch (error) {
        console.error("Error fetching recent document:", error)
        return NextResponse.json(
            { error: "Failed to fetch recent document" },
            { status: 500 }
        )
    }
}