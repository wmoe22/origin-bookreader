"use client"

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface Book {
    id: string
    title: string
    description?: string
    coverUrl?: string
    sourceType: string
    fileType?: string
    totalMinutes: number
    currentPosition: number
    createdAt: string
    isArchived: boolean
    collection?: {
        id?: string
        name: string
        type: string
    }
}

export function useBooksRealtime(userId: string | undefined, isArchived: boolean = false) {
    const [books, setBooks] = useState<Book[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        if (!userId) {
            setBooks([])
            setLoading(false)
            return
        }

        fetchBooks()

        // Subscribe to realtime changes
        const channel = supabase
            .channel('books-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'books',
                    filter: `userId=eq.${userId}`
                },
                (payload) => {
                    console.log('Book change received:', payload)

                    if (payload.eventType === 'INSERT') {
                        const newBook = payload.new as any
                        if (newBook.isArchived === isArchived) {
                            fetchBooks() // Refetch to get collection data
                            toast.success('New book added to library!')
                        }
                    } else if (payload.eventType === 'UPDATE') {
                        const updatedBook = payload.new as any
                        setBooks(prev => prev.map(book =>
                            book.id === updatedBook.id ? { ...book, ...updatedBook } : book
                        ))
                    } else if (payload.eventType === 'DELETE') {
                        const deletedBook = payload.old as any
                        setBooks(prev => prev.filter(book => book.id !== deletedBook.id))
                        toast.info('Book removed from library')
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [userId, isArchived])

    const fetchBooks = async () => {
        if (!userId) return

        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (isArchived) {
                params.append('archived', 'true')
            }

            const response = await fetch(`/api/books?${params}`)
            if (!response.ok) throw new Error('Failed to fetch books')

            const data = await response.json()
            setBooks(data)
        } catch (error) {
            console.error('Error fetching books:', error)
            toast.error('Failed to load library')
        } finally {
            setLoading(false)
        }
    }

    return { books, loading, refetch: fetchBooks }
}
