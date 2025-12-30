'use client'

import { Book, Collection } from '@prisma/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

type BookWithCollection = Book & {
    collection: Collection | null
}

export function useBooksQuery(userId?: string, isArchived: boolean = false) {
    return useQuery({
        queryKey: ['books', userId, isArchived],
        queryFn: async () => {
            const params = new URLSearchParams()
            if (isArchived) params.append('archived', 'true')

            const response = await fetch(`/api/books?${params}`)
            if (!response.ok) throw new Error('Failed to fetch books')
            return response.json() as Promise<BookWithCollection[]>
        },
        enabled: !!userId,
    })
}

export function useCollectionsQuery(userId?: string) {
    return useQuery({
        queryKey: ['collections', userId],
        queryFn: async () => {
            const response = await fetch('/api/collections')
            if (!response.ok) throw new Error('Failed to fetch collections')
            return response.json()
        },
        enabled: !!userId,
    })
}

export function useUpdateBookMutation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ bookId, data }: { bookId: string; data: any }) => {
            const response = await fetch(`/api/books/${bookId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })
            if (!response.ok) throw new Error('Failed to update book')
            return response.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['books'] })
            queryClient.invalidateQueries({ queryKey: ['collections'] })
        },
    })
}

export function useDeleteBookMutation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (bookId: string) => {
            const response = await fetch(`/api/books/${bookId}`, {
                method: 'DELETE',
            })
            if (!response.ok) throw new Error('Failed to delete book')
            return response.json()
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['books'] })
            queryClient.invalidateQueries({ queryKey: ['collections'] })
            toast.success('Book deleted')
        },
        onError: () => {
            toast.error('Failed to delete book')
        },
    })
}
