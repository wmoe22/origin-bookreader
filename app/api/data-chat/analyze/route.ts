import { prisma } from "@/lib/database"
import { google } from '@ai-sdk/google'
import { streamText } from 'ai'
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
    try {
        const { datasetId, query, analysisType } = await request.json()

        if (!datasetId || !query) {
            return NextResponse.json(
                { error: "Dataset ID and query are required" },
                { status: 400 }
            )
        }

        // Get dataset with columns and sample data
        const dataset = await prisma.dataset.findUnique({
            where: { id: datasetId },
            include: {
                columns: {
                    orderBy: { index: 'asc' }
                },
                rows: {
                    take: 20, // Get first 20 rows for context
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

        if (dataset.status !== 'READY') {
            return NextResponse.json(
                { error: "Dataset is not ready for analysis" },
                { status: 400 }
            )
        }

        // Build dataset context for AI
        const datasetContext = buildDatasetContext(dataset)

        // Create analysis prompt based on type
        const systemPrompt = createAnalysisPrompt(analysisType, datasetContext)

        console.log(`Starting AI analysis for dataset ${datasetId}: "${query}"`)

        // Stream AI response
        const result = await streamText({
            model: google('gemini-1.5-flash'),
            system: systemPrompt,
            messages: [
                {
                    role: 'user',
                    content: query
                }
            ],
            temperature: 0.3,
            maxTokens: 2000,
        })

        // Return streaming response
        return result.toDataStreamResponse()

    } catch (error) {
        console.error("Analysis API error:", error)
        return NextResponse.json(
            {
                error: "Failed to analyze data",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        )
    }
}

function buildDatasetContext(dataset: any): string {
    const { columns, rows, rowCount, columnCount } = dataset

    // Build column information
    const columnInfo = columns.map((col: any) => {
        const stats = col.stats || {}
        let statsText = `Type: ${col.dataType}`

        if (col.dataType === 'NUMBER' && stats.min !== undefined) {
            statsText += `, Range: ${stats.min} - ${stats.max}, Average: ${stats.avg?.toFixed(2)}`
        }

        if (stats.uniqueCount !== undefined) {
            statsText += `, Unique values: ${stats.uniqueCount}`
        }

        if (stats.nullCount !== undefined && stats.nullCount > 0) {
            statsText += `, Missing values: ${stats.nullCount}`
        }

        return `- ${col.name}: ${statsText}`
    }).join('\n')

    // Build sample data
    const headers = columns.map((col: any) => col.name)
    const sampleRows = rows.slice(0, 10).map((row: any) => {
        const rowData = headers.map(header => {
            const cell = row.cells.find((c: any) => c.column.name === header)
            return cell?.value || ''
        })
        return rowData.join(' | ')
    })

    return `
Dataset: ${dataset.filename}
Total Rows: ${rowCount}
Total Columns: ${columnCount}

Columns:
${columnInfo}

Sample Data (first 10 rows):
${headers.join(' | ')}
${sampleRows.join('\n')}
`
}

function createAnalysisPrompt(analysisType: string, datasetContext: string): string {
    const basePrompt = `You are a data analyst AI assistant. You have access to a dataset with the following information:

${datasetContext}

Your role is to provide insightful, accurate analysis based on the data structure and sample provided. Always:
1. Reference specific columns and data patterns you observe
2. Provide actionable insights and recommendations
3. Suggest relevant visualizations when appropriate
4. Be honest about limitations based on the sample data shown
5. Use clear, non-technical language when possible`

    switch (analysisType) {
        case 'summary':
            return `${basePrompt}

Focus on providing a comprehensive summary of the dataset including:
- Key characteristics and patterns
- Data quality observations
- Interesting findings or anomalies
- Potential use cases for this data`

        case 'trends':
            return `${basePrompt}

Focus on identifying trends and patterns in the data:
- Time-based trends if date columns exist
- Correlations between numeric columns
- Distribution patterns in categorical data
- Growth or decline patterns`

        case 'insights':
            return `${basePrompt}

Focus on generating business insights and recommendations:
- What story does this data tell?
- What decisions could be made based on this data?
- What additional data might be helpful?
- What are the key takeaways for stakeholders?`

        case 'visualization':
            return `${basePrompt}

Focus on recommending specific visualizations:
- What charts would best represent this data?
- Which columns should be used for X and Y axes?
- What insights would each visualization reveal?
- Provide specific chart configuration suggestions`

        case 'custom':
        default:
            return `${basePrompt}

Provide analysis based on the specific question asked. Be thorough and reference the actual data structure and values when making your analysis.`
    }
}