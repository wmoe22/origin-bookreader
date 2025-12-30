"use client"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Archive, ArchiveRestore, FolderOpen, MoreHorizontal, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface BookActionsMenuProps {
    bookId: string
    isArchived: boolean
    currentCollectionId?: string
    collections: Array<{ id: string; name: string; type: string }>
    onUpdate?: () => void
}

export function BookActionsMenu({
    bookId,
    isArchived,
    currentCollectionId,
    collections,
    onUpdate
}: BookActionsMenuProps) {
    const [loading, setLoading] = useState(false)

    const handleArchive = async () => {
        setLoading(true)
        try {
            const response = await fetch(`/api/books/${bookId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isArchived: !isArchived })
            })

            if (!response.ok) throw new Error('Failed to update book')

            toast.success(isArchived ? 'Book restored' : 'Book archived')
            onUpdate?.()
        } catch (error) {
            console.error('Error archiving book:', error)
            toast.error('Failed to update book')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this book? This action cannot be undone.')) {
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`/api/books/${bookId}`, {
                method: 'DELETE'
            })

            if (!response.ok) throw new Error('Failed to delete book')

            toast.success('Book deleted')
            onUpdate?.()
        } catch (error) {
            console.error('Error deleting book:', error)
            toast.error('Failed to delete book')
        } finally {
            setLoading(false)
        }
    }

    const handleMoveToCollection = async (collectionId: string) => {
        setLoading(true)
        try {
            const response = await fetch(`/api/books/${bookId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ collectionId })
            })

            if (!response.ok) throw new Error('Failed to move book')

            const collection = collections.find(c => c.id === collectionId)
            toast.success(`Moved to ${collection?.name}`)
            onUpdate?.()
        } catch (error) {
            console.error('Error moving book:', error)
            toast.error('Failed to move book')
        } finally {
            setLoading(false)
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" disabled={loading}>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                        <FolderOpen className="h-4 w-4 mr-2" />
                        Move to Collection
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                        {collections.map((collection) => (
                            <DropdownMenuItem
                                key={collection.id}
                                onClick={() => handleMoveToCollection(collection.id)}
                                disabled={collection.id === currentCollectionId}
                            >
                                {collection.name}
                                {collection.id === currentCollectionId && ' (current)'}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={handleArchive}>
                    {isArchived ? (
                        <>
                            <ArchiveRestore className="h-4 w-4 mr-2" />
                            Restore
                        </>
                    ) : (
                        <>
                            <Archive className="h-4 w-4 mr-2" />
                            Archive
                        </>
                    )}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
