import Papa from 'papaparse'
import * as XLSX from 'xlsx'

export interface ProcessedData {
    headers: string[]
    rows: string[][]
    rowCount: number
    columnCount: number
    columns: ColumnInfo[]
}

export interface ColumnInfo {
    name: string
    index: number
    dataType: 'STRING' | 'NUMBER' | 'DATE' | 'BOOLEAN'
    stats: ColumnStats
}

export interface ColumnStats {
    uniqueCount: number
    nullCount: number
    min?: number | string
    max?: number | string
    avg?: number
    sum?: number
    mostCommon?: string
}

export class DataProcessor {
    /**
     * Process CSV file buffer
     */
    static async processCSV(buffer: Buffer): Promise<ProcessedData> {
        const text = buffer.toString('utf-8')

        return new Promise((resolve, reject) => {
            Papa.parse(text, {
                header: false,
                skipEmptyLines: true,
                complete: (results) => {
                    try {
                        if (results.errors.length > 0) {
                            console.warn('CSV parsing warnings:', results.errors)
                        }

                        const data = results.data as string[][]
                        if (data.length === 0) {
                            throw new Error('No data found in CSV file')
                        }

                        const headers = data[0]
                        const rows = data.slice(1)

                        const processed = this.analyzeData(headers, rows)
                        resolve(processed)
                    } catch (error) {
                        reject(error)
                    }
                },
                error: (error) => {
                    reject(new Error(`CSV parsing failed: ${error.message}`))
                }
            })
        })
    }

    /**
     * Process Excel file buffer
     */
    static async processExcel(buffer: Buffer): Promise<ProcessedData> {
        try {
            const workbook = XLSX.read(buffer, { type: 'buffer' })

            // Use first sheet
            const sheetName = workbook.SheetNames[0]
            if (!sheetName) {
                throw new Error('No sheets found in Excel file')
            }

            const worksheet = workbook.Sheets[sheetName]
            const jsonData = XLSX.utils.sheet_to_json(worksheet, {
                header: 1,
                defval: '',
                raw: false // Convert everything to strings
            }) as string[][]

            if (jsonData.length === 0) {
                throw new Error('No data found in Excel file')
            }

            const headers = jsonData[0]
            const rows = jsonData.slice(1)

            return this.analyzeData(headers, rows)
        } catch (error) {
            throw new Error(`Excel processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
    }

    /**
     * Analyze data and infer column types and statistics
     */
    private static analyzeData(headers: string[], rows: string[][]): ProcessedData {
        const columnCount = headers.length
        const rowCount = rows.length

        // Initialize column info
        const columns: ColumnInfo[] = headers.map((header, index) => ({
            name: header || `Column ${index + 1}`,
            index,
            dataType: 'STRING' as const,
            stats: {
                uniqueCount: 0,
                nullCount: 0
            }
        }))

        // Analyze each column
        for (let colIndex = 0; colIndex < columnCount; colIndex++) {
            const columnValues = rows.map(row => row[colIndex] || '').filter(val => val.trim() !== '')
            const nonEmptyValues = columnValues.filter(val => val !== '')

            columns[colIndex].stats.nullCount = rowCount - nonEmptyValues.length
            columns[colIndex].stats.uniqueCount = new Set(nonEmptyValues).size

            if (nonEmptyValues.length > 0) {
                // Infer data type and calculate stats
                const typeAnalysis = this.inferColumnType(nonEmptyValues)
                columns[colIndex].dataType = typeAnalysis.type
                columns[colIndex].stats = { ...columns[colIndex].stats, ...typeAnalysis.stats }
            }
        }

        return {
            headers,
            rows,
            rowCount,
            columnCount,
            columns
        }
    }

    /**
     * Infer column data type and calculate statistics
     */
    private static inferColumnType(values: string[]): { type: ColumnInfo['dataType'], stats: Partial<ColumnStats> } {
        const stats: Partial<ColumnStats> = {}

        // Check if all values are numbers
        const numericValues = values.map(val => {
            const num = parseFloat(val.replace(/,/g, '')) // Remove commas
            return isNaN(num) ? null : num
        }).filter(val => val !== null) as number[]

        if (numericValues.length === values.length) {
            // All numeric
            stats.min = Math.min(...numericValues)
            stats.max = Math.max(...numericValues)
            stats.avg = numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length
            stats.sum = numericValues.reduce((sum, val) => sum + val, 0)
            return { type: 'NUMBER', stats }
        }

        // Check if all values are dates
        const dateValues = values.map(val => {
            const date = new Date(val)
            return isNaN(date.getTime()) ? null : date
        }).filter(val => val !== null)

        if (dateValues.length === values.length && values.length > 0) {
            const dates = dateValues as Date[]
            stats.min = new Date(Math.min(...dates.map(d => d.getTime()))).toISOString()
            stats.max = new Date(Math.max(...dates.map(d => d.getTime()))).toISOString()
            return { type: 'DATE', stats }
        }

        // Check if all values are booleans
        const booleanValues = values.filter(val =>
            ['true', 'false', '1', '0', 'yes', 'no', 'y', 'n'].includes(val.toLowerCase())
        )

        if (booleanValues.length === values.length) {
            return { type: 'BOOLEAN', stats }
        }

        // Default to string
        const valueCounts = values.reduce((acc, val) => {
            acc[val] = (acc[val] || 0) + 1
            return acc
        }, {} as Record<string, number>)

        const mostCommonEntry = Object.entries(valueCounts).sort(([, a], [, b]) => b - a)[0]
        stats.mostCommon = mostCommonEntry?.[0]

        return { type: 'STRING', stats }
    }

    /**
     * Get sample data for preview (first 10 rows)
     */
    static getSampleData(data: ProcessedData, limit: number = 10): { headers: string[], rows: string[][] } {
        return {
            headers: data.headers,
            rows: data.rows.slice(0, limit)
        }
    }

    /**
     * Generate chart suggestions based on column types
     */
    static generateChartSuggestions(columns: ColumnInfo[]): ChartSuggestion[] {
        const suggestions: ChartSuggestion[] = []

        const numericColumns = columns.filter(col => col.dataType === 'NUMBER')
        const stringColumns = columns.filter(col => col.dataType === 'STRING')
        const dateColumns = columns.filter(col => col.dataType === 'DATE')

        // Bar chart for categorical data
        stringColumns.forEach(col => {
            if (col.stats.uniqueCount && col.stats.uniqueCount <= 20) {
                suggestions.push({
                    type: 'bar',
                    title: `Distribution of ${col.name}`,
                    xAxis: col.name,
                    yAxis: 'Count',
                    description: `Shows the frequency of each value in ${col.name}`
                })
            }
        })

        // Line chart for time series
        if (dateColumns.length > 0 && numericColumns.length > 0) {
            dateColumns.forEach(dateCol => {
                numericColumns.forEach(numCol => {
                    suggestions.push({
                        type: 'line',
                        title: `${numCol.name} over ${dateCol.name}`,
                        xAxis: dateCol.name,
                        yAxis: numCol.name,
                        description: `Shows how ${numCol.name} changes over time`
                    })
                })
            })
        }

        // Scatter plot for numeric correlations
        if (numericColumns.length >= 2) {
            for (let i = 0; i < numericColumns.length - 1; i++) {
                for (let j = i + 1; j < numericColumns.length; j++) {
                    suggestions.push({
                        type: 'scatter',
                        title: `${numericColumns[i].name} vs ${numericColumns[j].name}`,
                        xAxis: numericColumns[i].name,
                        yAxis: numericColumns[j].name,
                        description: `Shows the relationship between ${numericColumns[i].name} and ${numericColumns[j].name}`
                    })
                }
            }
        }

        return suggestions.slice(0, 6) // Limit to 6 suggestions
    }
}

export interface ChartSuggestion {
    type: 'bar' | 'line' | 'scatter' | 'pie'
    title: string
    xAxis: string
    yAxis: string
    description: string
}