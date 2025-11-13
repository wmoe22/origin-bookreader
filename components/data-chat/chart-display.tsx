"use client"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart3, ChartScatter, Loader2, PieChart as PieIcon, TrendingUp } from "lucide-react";
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis, YAxis
} from 'recharts';
import { toast } from 'sonner';

interface ChartDisplayProps {
    datasetId: string
    suggestions: Array<{
        type: 'bar' | 'line' | 'scatter' | 'pie'
        title: string
        xAxis: string
        yAxis: string
        description: string
    }>
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ffb347']

export function ChartDisplay({ datasetId, suggestions }: ChartDisplayProps) {
    const [activeChart, setActiveChart] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(false)

    const generateChart = async (suggestion: any) => {
        setIsLoading(true)

        try {
            const response = await fetch('/api/data-chat/chart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    datasetId,
                    chartType: suggestion.type,
                    xAxis: suggestion.xAxis,
                    yAxis: suggestion.yAxis,
                    limit: 50
                }),
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Failed to generate chart')
            }

            if (result.success) {
                setActiveChart({
                    ...suggestion,
                    data: result.chartData,
                    config: result.config
                })
            } else {
                throw new Error(result.error || 'Chart generation failed')
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Chart generation failed'
            toast.error(errorMessage)
            console.error('Chart generation error:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const getChartIcon = (type: string) => {
        switch (type) {
            case 'bar':
                return <BarChart3 className="h-4 w-4" />
            case 'line':
                return <TrendingUp className="h-4 w-4" />
            case 'scatter':
                return <ChartScatter className="h-4 w-4" />
            case 'pie':
                return <PieIcon className="h-4 w-4" />
            default:
                return <BarChart3 className="h-4 w-4" />
        }
    }

    const renderChart = () => {
        if (!activeChart || !activeChart.data) return null

        const { type, data, config } = activeChart

        switch (type) {
            case 'bar':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="value" fill="#8884d8" />
                        </BarChart>
                    </ResponsiveContainer>
                )

            case 'line':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            {/* Assuming data has 'x' and 'y' for line chart */}
                            <XAxis dataKey="x" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="y" stroke="#8884d8" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                )

            case 'scatter':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <ScatterChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            {/* Assuming data has 'x' and 'y' for scatter chart */}
                            <XAxis type="number" dataKey="x" name={config?.xAxisLabel || 'X-Axis'} />
                            <YAxis type="number" dataKey="y" name={config?.yAxisLabel || 'Y-Axis'} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Legend />
                            <Scatter fill="#8884d8" />
                        </ScatterChart>
                    </ResponsiveContainer>
                )

            case 'pie':
                return (
                    <ResponsiveContainer width="100%" height={400}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, value }) => `${name}: ${value}`}
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {data.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value, name, props) => [`${value}`, props.payload.name]} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                )

            default:
                return <div className="text-center text-muted-foreground">Unsupported chart type</div>
        }
    }

    return (
        <div className="space-y-6">
            {/* Chart Suggestions */}
            <Card className="p-4">
                <h3 className="text-lg font-semibold ">Suggested Visualizations</h3>
                <div className="grid gap-3 md:grid-cols-1 lg:grid-cols-2">
                    {suggestions.map((suggestion, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-3 border rounded-lg transition-colors 
                               hover:bg-muted/50 cursor-pointer"
                            onClick={() => !isLoading && generateChart(suggestion)}
                        >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <div className="flex-shrink-0 mt-1">{getChartIcon(suggestion.type)}</div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-medium text-sm truncate">{suggestion.title}</h4>
                                        <Badge variant="secondary" className="text-xs flex-shrink-0">
                                            {suggestion.type}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground truncate">{suggestion.description}</p>
                                </div>
                            </div>

                            <Button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    generateChart(suggestion)
                                }}
                                disabled={isLoading}
                                size="sm"
                                variant="outline"
                                className="ml-2 flex-shrink-0"
                            >
                                {isLoading && activeChart?.title === suggestion.title ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                    'View'
                                )}
                            </Button>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Active Chart */}
            {activeChart ? (
                <Card className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 border-b pb-4">
                        <div>
                            <h3 className="text-xl font-bold mb-1">{activeChart.title}</h3>
                            <p className="text-sm text-muted-foreground">{activeChart.description}</p>
                        </div>
                        <Badge variant="outline" className="mt-2 sm:mt-0 text-base py-1 px-3 flex-shrink-0">
                            {activeChart.type.toUpperCase()} CHART
                        </Badge>
                    </div>

                    <div className="w-full h-[500px]">
                        {renderChart()}
                    </div>
                </Card>
            ) : (
                <Card className="p-6 h-full flex items-center justify-center min-h-[400px]">
                    <div className="text-center text-muted-foreground space-y-2">
                        <BarChart3 className="w-8 h-8 mx-auto" />
                        <p className="text-lg font-medium">Select a Visualization</p>
                        <p className="text-sm">Click on a suggested visualization above to display the chart here.</p>
                    </div>
                </Card>
            )}
        </div>
    )
}