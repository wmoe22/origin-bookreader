import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        const { DocumentService } = await import("@/lib/database")

        // Test database connection
        const testUserId = 'test-user-123'
        const documents = await DocumentService.getUserDocuments(testUserId)

        return NextResponse.json({
            success: true,
            message: "Database connection successful",
            documentCount: documents.length,
            documents: documents.slice(0, 5) // Return first 5 documents
        })
    } catch (error) {
        console.error("Database test error:", error)
        return NextResponse.json(
            {
                success: false,
                error: "Database connection failed",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}