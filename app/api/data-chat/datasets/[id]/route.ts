import { DataProcessor } from "@/lib/data-processor"
import { prisma } from "@/lib/database"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params

        if (!id) {
            return NextResponse.json(
                { error: "Dataset ID is required" },
                { status: 400 }
            )
        }

        // Get dataset with columns
        const dataset = await prisma.dataset.findUnique({
            where: { id },
            include: {
                columns: {
                    orderBy: { index: 'asc' }
                },
                rows: {
                    take: 10, // Get first 10 rows for sample data
                    orderBy: { index: 'asc' },
                    include: {
                        cells: {
                            include: {
                                column: true
                            },
                            orderBy: { column: { index: 'asc' } }
                        }
                    }
                }
            }
        })

        if (!dataset) {
            return NextResponse.json(
                { error: "Dataset not found" },
                { status: 404 }
            )
        }

        // Check if dataset has expired
        if (new Date() > dataset.expiresAt) {
            return NextResponse.json(
                { error: "Dataset has expired" },
                { status: 410 }
            )
        }

        // Build column information
        const columns = dataset.columns.map(col => ({
            name: col.name,
            index: col.index,
            dataType: col.dataType,
            stats: col.stats
        }))

        // Build sample data
        const headers = columns.map(col => col.name)
        const sampleRows = dataset.rows.map(row => {
            return headers.map(header => {
                const cell = row.cells.find(c => c.column.name === header)
                return cell?.value || ''
            })
        })

        // Generate chart suggestions
        const chartSuggestions = DataProcessor.generateChartSuggestions(columns as any)

        const responseData = {
            id: dataset.id,
            filename: dataset.filename,
            originalName: dataset.originalName,
            rowCount: dataset.rowCount,
            columnCount: dataset.columnCount,
            fileSize: dataset.fileSize,
            mimeType: dataset.mimeType,
            status: dataset.status,
            createdAt: dataset.createdAt,
            expiresAt: dataset.expiresAt,
            columns,
            sampleData: {
                headers,
                rows: sampleRows
            },
            chartSuggestions
        }

        return NextResponse.json({
            success: true,
            dataset: responseData
        })

    } catch (error) {
        console.error("Dataset fetch error:", error)
        return NextResponse.json(
            {
                error: "Failed to fetch dataset",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}