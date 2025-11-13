"use client"

import { Button } from "@/components/ui/button"
import { Brain, CreditCard, Loader2, MessageCircle, Send, Zap } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

interface Message {
    id: string
    role: "user" | "assistant"
    content: string
    timestamp: Date
    contextUsed?: "vector" | "fallback"
    contextLength?: number
}

interface BookChatProps {
    bookContent: string
}

type TabType = 'chat' | 'mindmap' | 'quizzes' | 'audio' | 'flashcard'

export function BookChat({ bookContent }: BookChatProps) {
    const [activeTab, setActiveTab] = useState<TabType>('chat')
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "assistant",
            content: "Hi! I'm here to help you understand and discuss this book. Ask me anything about the content, characters, themes, or any specific passages you'd like to explore.",
            timestamp: new Date()
        }
    ])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const tabs = [
        { id: 'chat', label: 'Chat', icon: MessageCircle },
        { id: 'mindmap', label: 'Mind Map', icon: Brain },
        { id: 'quizzes', label: 'Quizzes', icon: Zap },
        { id: 'flashcard', label: 'Flashcards', icon: CreditCard },
    ] as const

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
            role: "user",
            content: input.trim(),
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setInput("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/book-reader/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    bookContent,
                    chatHistory: messages.slice(-10) // Send last 10 messages for context
                }),
            })

            if (!response.ok) {
                throw new Error("Failed to get response")
            }

            // Handle streaming response
            const reader = response.body?.getReader()
            const decoder = new TextDecoder()

            let assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "",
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
                        if (line.startsWith('data: ')) {
                            try {
                                const data = JSON.parse(line.slice(6))

                                if (data.error) {
                                    throw new Error(data.error)
                                }

                                if (data.text) {
                                    // Update the assistant message with new text
                                    setMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id
                                            ? { ...msg, content: msg.content + data.text }
                                            : msg
                                    ))
                                }

                                if (data.done) {
                                    // Update final metadata
                                    setMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id
                                            ? {
                                                ...msg,
                                                contextUsed: data.contextUsed,
                                                contextLength: msg.content.length
                                            }
                                            : msg
                                    ))
                                    break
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
            toast.error("Failed to send message. Please try again.")

            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: "I'm sorry, I encountered an error. Please try asking your question again.",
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

    const renderTabContent = () => {
        switch (activeTab) {
            case 'chat':
                return (
                    <>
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
                                            {message.role === "assistant" && message.contextUsed && (
                                                <span className="flex items-center gap-1">
                                                    <span className={`w-2 h-2 rounded-full ${message.contextUsed === "vector" ? "bg-green-500" : "bg-yellow-500"}`}></span>
                                                    {message.contextUsed === "vector" ? "RAG" : "Fallback"}
                                                </span>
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
                                            <span>Thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t">
                            <div className="flex gap-2">
                                <textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask about the book..."
                                    className="flex-1 resize-none border rounded-md px-3 py-2 text-sm min-h-[40px] max-h-32"
                                    rows={1}
                                    disabled={isLoading}
                                />
                                <button
                                    onClick={sendMessage}
                                    disabled={!input.trim() || isLoading}
                                    className="px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Send className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </>
                )

            default:
                const currentTab = tabs.find(tab => tab.id === activeTab)
                const Icon = currentTab?.icon || Brain
                return (
                    <div className="flex-1 flex items-center justify-center p-8">
                        <div className="text-center">
                            <Icon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-medium mb-2">
                                {currentTab?.label || 'Feature'}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                                Generate AI-powered {currentTab?.label.toLowerCase()} based on your book content
                            </p>
                            <Button size="lg" className="px-8">
                                <Zap className="h-4 w-4 mr-2" />
                                Generate
                            </Button>
                        </div>
                    </div>
                )
        }
    }

    return (
        <div className="h-full flex flex-col">
            {/* Header with Tabs */}
            <div className="border-b">
                <div className="flex border-b">
                    {tabs.map((tab) => {
                        const Icon = tab.icon
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-primary text-primary bg-primary/5'
                                    : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                    }`}
                            >
                                <Icon className="h-4 w-4" />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Tab Content */}
            {renderTabContent()}
        </div>
    )
}