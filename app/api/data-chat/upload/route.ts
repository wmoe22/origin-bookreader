import { DataProcessor } from "@/lib/data-processor"
import { prisma } from "@/lib/database"
import { createClient } from "@/utils/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get("file") as File

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            )
        }

        // Validate file type
        const supportedTypes = [
            'text/csv',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ]

        if (!supportedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: `Unsupported file type: ${file.type}. Please upload CSV or Excel files.` },
                { status: 400 }
            )
        }

        // Validate file size (10MB limit)
        const maxSize = 10 * 1024 * 1024 // 10MB
        if (file.size > maxSize) {
            return NextResponse.json(
                { error: "File too large. Maximum size is 10MB." },
                { status: 400 }
            )
        }

        console.log("Processing file:", file.name, file.type, file.size)

        const buffer = Buffer.from(await file.arrayBuffer())
        let processedData

        // Process based on file type
        try {
            if (file.type === 'text/csv') {
                processedData = await DataProcessor.processCSV(buffer)
            } else {
                processedData = await DataProcessor.processExcel(buffer)
            }
        } catch (processingError) {
            console.error("File processing error:", processingError)
            return NextResponse.json(
                {
                    error: "Failed to process file",
                    details: processingError instanceof Error ? processingError.message : "Unknown processing error"
                },
                { status: 400 }
            )
        }

        // Validate processed data
        if (processedData.rowCount === 0) {
            return NextResponse.json(
                { error: "No data rows found in file" },
                { status: 400 }
            )
        }

        if (processedData.columnCount === 0) {
            return NextResponse.json(
                { error: "No columns found in file" },
                { status: 400 }
            )
        }

        // For now, allow anonymous usage - TODO: integrate with auth
        const supabase = await createClient();
        const user = await supabase.auth.getUser();

        const userId = user.data.user?.id;

        // Create dataset record
        const expiresAt = new Date()
        expiresAt.setHours(expiresAt.getHours() + 24) // Expire after 24 hours

        const dataset = await prisma.dataset.create({
            data: {
                userId,
                filename: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                originalName: file.name,
                fileSize: file.size,
                mimeType: file.type,
                rowCount: processedData.rowCount,
                columnCount: processedData.columnCount,
                status: 'PROCESSING',
                expiresAt
            }
        })

        // Create columns
        const columns = await Promise.all(
            processedData.columns.map(col =>
                prisma.datasetColumn.create({
                    data: {
                        datasetId: dataset.id,
                        name: col.name,
                        index: col.index,
                        dataType: col.dataType,
                        stats: col.stats
                    }
                })
            )
        )

        // Create rows and cells in batches to avoid memory issues
        const batchSize = 100
        const totalBatches = Math.ceil(processedData.rows.length / batchSize)

        for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
            const startIndex = batchIndex * batchSize
            const endIndex = Math.min(startIndex + batchSize, processedData.rows.length)
            const batchRows = processedData.rows.slice(startIndex, endIndex)

            // Create rows for this batch
            const rows = await Promise.all(
                batchRows.map((_, rowIndex) =>
                    prisma.datasetRow.create({
                        data: {
                            datasetId: dataset.id,
                            index: startIndex + rowIndex
                        }
                    })
                )
            )

            // Create cells for this batch
            const cellsData = []
            for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
                const row = rows[rowIndex]
                const rowData = batchRows[rowIndex]

                for (let colIndex = 0; colIndex < columns.length; colIndex++) {
                    const column = columns[colIndex]
                    const value = rowData[colIndex] || null

                    cellsData.push({
                        rowId: row.id,
                        columnId: column.id,
                        value
                    })
                }
            }

            // Batch insert cells
            if (cellsData.length > 0) {
                await prisma.datasetCell.createMany({
                    data: cellsData
                })
            }
        }

        // Update dataset status to ready
        await prisma.dataset.update({
            where: { id: dataset.id },
            data: { status: 'READY' }
        })

        // Generate chart suggestions
        const chartSuggestions = DataProcessor.generateChartSuggestions(processedData.columns)

        // Get sample data for preview
        const sampleData = DataProcessor.getSampleData(processedData, 10)

        console.log(`Successfully processed dataset ${dataset.id}: ${processedData.rowCount} rows, ${processedData.columnCount} columns`)

        return NextResponse.json({
            success: true,
            dataset: {
                id: dataset.id,
                filename: dataset.filename,
                rowCount: dataset.rowCount,
                columnCount: dataset.columnCount,
                columns: processedData.columns,
                sampleData,
                chartSuggestions
            }
        })

    } catch (error) {
        console.error("Upload API error:", error)
        return NextResponse.json(
            {
                error: "Failed to process upload",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}