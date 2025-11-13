"use client"

import { Button } from "@/components/ui/button"
import { Clock, Loader2, MessageCircle, Send } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

interface Message {
    id: string
    role: "user" | "assistant"
    content: string
    timestamp: Date
}

interface VideoChatInterfaceProps {
    docId: string
    videoTitle: string
}

export function VideoChatInterface({ docId, videoTitle }: VideoChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "assistant",
            content: `Hi! I'm ready to help you explore "${videoTitle}". You can ask me about:\n\n• Key points and main topics\n• Specific moments with timestamps\n• Summaries of different sections\n• Questions about the content\n• Chapter breakdowns and highlights\n\nWhat would you like to know?`,
            timestamp: new Date()
        }
    ])
    const [input, setInput] = useState("")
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
            role: "user",
            content: input.trim(),
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setInput("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/video/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    docId,
                    chatHistory: messages.slice(-10)
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || "Failed to get response")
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

                                if (data.type === 'text-delta') {
                                    setMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id
                                            ? { ...msg, content: msg.content + data.textDelta }
                                            : msg
                                    ))
                                }
                            } catch (parseError) {
                                // Ignore parsing errors for streaming data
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

    const suggestedQuestions = [
        "What are the main topics covered?",
        "Give me a summary of key points",
        "What are the most important timestamps?",
        "Break this into chapters"
    ]

    const handleSuggestedQuestion = (question: string) => {
        setInput(question)
    }

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b bg-background">
                <div className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Video Chat</h3>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                    Ask questions about the video content, get timestamps and summaries
                </p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                        <div
                            className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${message.role === "user"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                }`}
                        >
                            <div className="whitespace-pre-wrap">{message.content}</div>
                            <div className={`text-xs mt-1 opacity-70 flex items-center gap-1 ${message.role === "user" ? "text-primary-foreground/70" : "text-muted-foreground"
                                }`}>
                                <Clock className="h-3 w-3" />
                                {message.timestamp.toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </div>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                            <div className="flex items-center gap-2">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Analyzing video content...</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Suggested Questions */}
                {messages.length === 1 && !isLoading && (
                    <div className="space-y-2">
                        <p className="text-xs text-muted-foreground font-medium">Suggested questions:</p>
                        <div className="flex flex-wrap gap-2">
                            {suggestedQuestions.map((question, index) => (
                                <Button
                                    key={index}
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-7"
                                    onClick={() => handleSuggestedQuestion(question)}
                                >
                                    {question}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t bg-background">
                <div className="flex gap-2">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about the video content..."
                        className="flex-1 resize-none border rounded-md px-3 py-2 text-sm min-h-[40px] max-h-32 bg-background"
                        rows={1}
                        disabled={isLoading}
                    />
                    <Button
                        onClick={sendMessage}
                        disabled={!input.trim() || isLoading}
                        size="sm"
                        className="px-3 py-2"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    )
}