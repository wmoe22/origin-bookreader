import { prisma } from "@/lib/database"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
    try {
        const { datasetId, chartType, xAxis, yAxis, limit = 50 } = await request.json()

        if (!datasetId || !chartType || !xAxis) {
            return NextResponse.json(
                { error: "Dataset ID, chart type, and X axis are required" },
                { status: 400 }
            )
        }

        // Get dataset with columns
        const dataset = await prisma.dataset.findUnique({
            where: { id: datasetId },
            include: {
                columns: {
                    orderBy: { index: 'asc' }
                }
            }
        })

        if (!dataset) {
            return NextResponse.json(
                { error: "Dataset not found" },
                { status: 404 }
            )
        }

        // Find the columns
        const xColumn = dataset.columns.find(col => col.name === xAxis)
        const yColumn = yAxis ? dataset.columns.find(col => col.name === yAxis) : null

        if (!xColumn) {
            return NextResponse.json(
                { error: `Column '${xAxis}' not found` },
                { status: 400 }
            )
        }

        if (yAxis && !yColumn) {
            return NextResponse.json(
                { error: `Column '${yAxis}' not found` },
                { status: 400 }
            )
        }

        // Generate chart data based on type
        let chartData

        switch (chartType) {
            case 'bar':
                chartData = await generateBarChartData(datasetId, xColumn, limit)
                break
            case 'line':
                chartData = await generateLineChartData(datasetId, xColumn, yColumn, limit)
                break
            case 'scatter':
                chartData = await generateScatterChartData(datasetId, xColumn, yColumn, limit)
                break
            case 'pie':
                chartData = await generatePieChartData(datasetId, xColumn, limit)
                break
            default:
                return NextResponse.json(
                    { error: `Unsupported chart type: ${chartType}` },
                    { status: 400 }
                )
        }

        return NextResponse.json({
            success: true,
            chartData,
            config: {
                type: chartType,
                xAxis,
                yAxis,
                title: generateChartTitle(chartType, xAxis, yAxis)
            }
        })

    } catch (error) {
        console.error("Chart API error:", error)
        return NextResponse.json(
            {
                error: "Failed to generate chart data",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}

async function generateBarChartData(datasetId: string, xColumn: any, limit: number) {
    // Get all values for the X column and count frequencies
    const cells = await prisma.datasetCell.findMany({
        where: {
            columnId: xColumn.id,
            row: {
                datasetId: datasetId
            }
        },
        include: {
            row: true
        },
        orderBy: {
            row: { index: 'asc' }
        }
    })

    // Count frequencies
    const frequencies: Record<string, number> = {}
    cells.forEach(cell => {
        const value = cell.value || 'null'
        frequencies[value] = (frequencies[value] || 0) + 1
    })

    // Convert to chart data and limit results
    const data = Object.entries(frequencies)
        .sort(([, a], [, b]) => b - a) // Sort by frequency descending
        .slice(0, limit)
        .map(([name, value]) => ({ name, value }))

    return data
}

async function generateLineChartData(datasetId: string, xColumn: any, yColumn: any, limit: number) {
    if (!yColumn) {
        throw new Error('Y column is required for line charts')
    }

    // Get data for both columns
    const rows = await prisma.datasetRow.findMany({
        where: { datasetId },
        include: {
            cells: {
                where: {
                    OR: [
                        { columnId: xColumn.id },
                        { columnId: yColumn.id }
                    ]
                },
                include: {
                    column: true
                }
            }
        },
        orderBy: { index: 'asc' },
        take: limit
    })

    const data = rows.map(row => {
        const xCell = row.cells.find(cell => cell.columnId === xColumn.id)
        const yCell = row.cells.find(cell => cell.columnId === yColumn.id)

        let xValue = xCell?.value || ''
        let yValue = parseFloat(yCell?.value || '0')

        // Handle date parsing for x-axis
        if (xColumn.dataType === 'DATE') {
            const date = new Date(xValue)
            xValue = isNaN(date.getTime()) ? xValue : date.toISOString().split('T')[0]
        }

        return {
            x: xValue,
            y: isNaN(yValue) ? 0 : yValue
        }
    }).filter(item => item.x && !isNaN(item.y))

    return data
}

async function generateScatterChartData(datasetId: string, xColumn: any, yColumn: any, limit: number) {
    if (!yColumn) {
        throw new Error('Y column is required for scatter plots')
    }

    // Both columns should be numeric for scatter plots
    if (xColumn.dataType !== 'NUMBER' || yColumn.dataType !== 'NUMBER') {
        throw new Error('Both X and Y columns must be numeric for scatter plots')
    }

    const rows = await prisma.datasetRow.findMany({
        where: { datasetId },
        include: {
            cells: {
                where: {
                    OR: [
                        { columnId: xColumn.id },
                        { columnId: yColumn.id }
                    ]
                },
                include: {
                    column: true
                }
            }
        },
        orderBy: { index: 'asc' },
        take: limit
    })

    const data = rows.map(row => {
        const xCell = row.cells.find(cell => cell.columnId === xColumn.id)
        const yCell = row.cells.find(cell => cell.columnId === yColumn.id)

        const x = parseFloat(xCell?.value || '0')
        const y = parseFloat(yCell?.value || '0')

        return { x, y }
    }).filter(item => !isNaN(item.x) && !isNaN(item.y))

    return data
}

async function generatePieChartData(datasetId: string, xColumn: any, limit: number) {
    // Same as bar chart but formatted for pie chart
    const barData = await generateBarChartData(datasetId, xColumn, limit)

    // Calculate total for percentages
    const total = barData.reduce((sum, item) => sum + item.value, 0)

    return barData.map(item => ({
        name: item.name,
        value: item.value,
        percentage: ((item.value / total) * 100).toFixed(1)
    }))
}

function generateChartTitle(chartType: string, xAxis: string, yAxis?: string): string {
    switch (chartType) {
        case 'bar':
            return `Distribution of ${xAxis}`
        case 'line':
            return `${yAxis} over ${xAxis}`
        case 'scatter':
            return `${xAxis} vs ${yAxis}`
        case 'pie':
            return `${xAxis} Distribution`
        default:
            return `${xAxis} Chart`
    }
}