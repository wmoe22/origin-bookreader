"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { BarChart3, Lightbulb, Loader2, MessageCircle, Send, Sparkles, TrendingUp } from "lucide-react"
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: Date
    analysisType?: string
}

interface AnalysisChatProps {
    datasetId: string
    datasetName: string
}

const ANALYSIS_TYPES = [
    { value: 'custom', label: 'Custom Analysis', icon: MessageCircle, description: 'Ask any question about your data' },
    { value: 'summary', label: 'Data Summary', icon: BarChart3, description: 'Get an overview of your dataset' },
    { value: 'trends', label: 'Find Trends', icon: TrendingUp, description: 'Identify patterns and trends' },
    { value: 'insights', label: 'Business Insights', icon: Lightbulb, description: 'Generate actionable insights' },
    { value: 'visualization', label: 'Chart Suggestions', icon: Sparkles, description: 'Get visualization recommendations' }
]

export function AnalysisChat({ datasetId, datasetName }: AnalysisChatProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: `Hi! I'm ready to help you analyze "${datasetName}". You can ask me questions about your data, request summaries, find trends, or get visualization suggestions. What would you like to explore?`,
            timestamp: new Date()
        }
    ])
    const [input, setInput] = useState('')
    const [analysisType, setAnalysisType] = useState('custom')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
            timestamp: new Date(),
            analysisType
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            const response = await fetch('/api/data-chat/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    datasetId,
                    query: userMessage.content,
                    analysisType
                }),
            })

            if (!response.ok) {
                throw new Error('Failed to get analysis')
            }

            // Handle streaming response
            const reader = response.body?.getReader()
            const decoder = new TextDecoder()

            let assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: '',
                timestamp: new Date()
            }

            // Add empty assistant message that we'll update
            setMessages(prev => [...prev, assistantMessage])

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read()
                    if (done) break

                    const chunk = decoder.decode(value)
                    const lines = chunk.split('\n')

                    for (const line of lines) {
                        if (line.startsWith('0:')) {
                            try {
                                const data = JSON.parse(line.slice(2))

                                if (data.type === 'text-delta' && data.textDelta) {
                                    // Update the assistant message with new text
                                    setMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id
                                            ? { ...msg, content: msg.content + data.textDelta }
                                            : msg
                                    ))
                                }
                            } catch (parseError) {
                                console.error("Error parsing streaming data:", parseError)
                            }
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Error sending message:", error)
            toast.error("Failed to analyze data. Please try again.")

            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: "I'm sorry, I encountered an error analyzing your data. Please try asking your question again.",
                timestamp: new Date()
            }

            setMessages(prev => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    const handleQuickAnalysis = (type: string, question: string) => {
        setAnalysisType(type)
        setInput(question)
    }

    const selectedAnalysisType = ANALYSIS_TYPES.find(type => type.value === analysisType)

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b">
                <div className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-primary" />
                    <h2 className="font-semibold">Data Analysis Chat</h2>
                </div>
            </div>
            {/* 
            <div className="p-4 border-b bg-muted/20">
                <p className="text-sm font-medium mb-3">Quick Analysis</p>
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAnalysis('summary', 'Give me a comprehensive summary of this dataset')}
                        className="justify-start text-left h-auto p-3"
                    >
                        <div>
                            <div className="font-medium">Data Summary</div>
                            <div className="text-xs text-muted-foreground">Overview & key stats</div>
                        </div>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAnalysis('trends', 'What trends and patterns can you identify in this data?')}
                        className="justify-start text-left h-auto p-3"
                    >
                        <div>
                            <div className="font-medium">Find Trends</div>
                            <div className="text-xs text-muted-foreground">Patterns & correlations</div>
                        </div>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAnalysis('insights', 'What business insights and recommendations can you provide?')}
                        className="justify-start text-left h-auto p-3"
                    >
                        <div>
                            <div className="font-medium">Business Insights</div>
                            <div className="text-xs text-muted-foreground">Actionable recommendations</div>
                        </div>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAnalysis('visualization', 'What visualizations would best represent this data?')}
                        className="justify-start text-left h-auto p-3"
                    >
                        <div>
                            <div className="font-medium">Chart Ideas</div>
                            <div className="text-xs text-muted-foreground">Visualization suggestions</div>
                        </div>
                    </Button>
                </div>
            </div> */}

            {/* Messages */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                        <div
                            className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${message.role === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                                }`}
                        >
                            <div className="whitespace-pre-wrap">{message.content}</div>
                            <div className={`text-xs mt-1 opacity-70 flex items-center justify-between ${message.role === "user" ? "text-primary-foreground/70" : "text-muted-foreground"
                                }`}>
                                <span>
                                    {message.timestamp.toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </span>
                                {message.role === "user" && message.analysisType && message.analysisType !== 'custom' && (
                                    <Badge variant="secondary" className="text-xs ml-2">
                                        {ANALYSIS_TYPES.find(t => t.value === message.analysisType)?.label}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                            <div className="flex items-center gap-2">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Analyzing your data...</span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t space-y-3">
                {/* <div className="flex gap-2">
                    <Select value={analysisType} onValueChange={setAnalysisType}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {ANALYSIS_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                    <div className="flex items-center gap-2">
                                        <type.icon className="h-4 w-4" />
                                        {type.label}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div> */}

                <div className="flex gap-2">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={selectedAnalysisType?.description || "Ask about your data..."}
                        className="flex-1 resize-none min-h-[40px] max-h-32"
                        rows={1}
                        disabled={isLoading}
                    />
                    <Button
                        onClick={sendMessage}
                        disabled={!input.trim() || isLoading}
                        size="sm"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    )
}