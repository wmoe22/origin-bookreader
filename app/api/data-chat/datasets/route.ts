import { prisma } from "@/lib/database"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        // Get all non-expired datasets, ordered by most recent first
        const datasets = await prisma.dataset.findMany({
            where: {
                expiresAt: {
                    gt: new Date() // Only non-expired datasets
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
            select: {
                id: true,
                filename: true,
                originalName: true,
                rowCount: true,
                columnCount: true,
                fileSize: true,
                mimeType: true,
                status: true,
                createdAt: true,
                expiresAt: true
            }
        })

        return NextResponse.json({
            success: true,
            datasets
        })

    } catch (error) {
        console.error("Datasets list error:", error)
        return NextResponse.json(
            {
                error: "Failed to fetch datasets",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}