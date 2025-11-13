"use client"

import { Card } from "@/components/ui/card"
import { Calendar, CheckCircle, Hash, Type } from "lucide-react"

interface DataPreviewProps {
    dataset: {
        id: string
        filename: string
        rowCount: number
        columnCount: number
        columns: Array<{
            name: string
            dataType: string
            stats: any
        }>
        sampleData: {
            headers: string[]
            rows: string[][]
        }
    }
}

export function DataPreview({ dataset }: DataPreviewProps) {
    const getTypeIcon = (dataType: string) => {
        switch (dataType) {
            case 'NUMBER':
                return <Hash className="h-3 w-3" />
            case 'DATE':
                return <Calendar className="h-3 w-3" />
            case 'BOOLEAN':
                return <CheckCircle className="h-3 w-3" />
            default:
                return <Type className="h-3 w-3" />
        }
    }

    const getTypeColor = (dataType: string) => {
        switch (dataType) {
            case 'NUMBER':
                return 'bg-blue-100 text-blue-800 border-blue-200'
            case 'DATE':
                return 'bg-green-100 text-green-800 border-green-200'
            case 'BOOLEAN':
                return 'bg-purple-100 text-purple-800 border-purple-200'
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }

    const formatStats = (column: any) => {
        const { stats, dataType } = column
        if (!stats) return null

        const parts = []

        if (stats.uniqueCount !== undefined) {
            parts.push(`${stats.uniqueCount} unique`)
        }

        if (dataType === 'NUMBER' && stats.min !== undefined) {
            parts.push(`${stats.min} - ${stats.max}`)
            if (stats.avg !== undefined) {
                parts.push(`avg: ${stats.avg.toFixed(2)}`)
            }
        }

        if (stats.nullCount > 0) {
            parts.push(`${stats.nullCount} missing`)
        }

        return parts.join(', ')
    }

    return (
        <div className="space-y-6">
            {/* Dataset Overview */}


            <Card className="p-4">
                <div className="overflow-x-auto">
                    <table className="w-full h-full text-sm">
                        <thead>
                            <tr className="border-b">
                                {dataset.sampleData.headers.map((header, index) => (
                                    <th key={index} className="text-left p-2 font-medium text-muted-foreground">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {dataset.sampleData.rows.map((row, rowIndex) => (
                                <tr key={rowIndex} className="border-b border-muted/30">
                                    {row.map((cell, cellIndex) => (
                                        <td key={cellIndex} className="p-2 max-w-32 truncate">
                                            {cell || <span className="text-muted-foreground italic">empty</span>}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {dataset.rowCount > 10 && (
                    <p className="text-xs text-muted-foreground mt-2">
                        Showing 10 of {dataset.rowCount.toLocaleString()} total rows
                    </p>
                )}
            </Card>{/* 
            <Card className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-semibold">{dataset.filename}</h3>
                        <p className="text-sm text-muted-foreground">
                            {dataset.rowCount.toLocaleString()} rows × {dataset.columnCount} columns
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        <span className="text-sm font-medium">Ready for analysis</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <h4 className="text-sm font-medium text-muted-foreground">Columns</h4>
                    <div className="grid gap-2">
                        {dataset.columns.map((column, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className={`text-xs ${getTypeColor(column.dataType)}`}>
                                        <span className="flex items-center gap-1">
                                            {getTypeIcon(column.dataType)}
                                            {column.dataType}
                                        </span>
                                    </Badge>
                                    <span className="font-medium">{column.name}</span>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {formatStats(column)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </Card> */}


        </div>
    )
}