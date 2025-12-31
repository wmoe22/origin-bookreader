"use client"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Edit, ExternalLink, MoreHorizontal, RefreshCw, Send } from "lucide-react"
import Link from "next/link"

interface PublishingActionsProps {
    bookId: string
    publishingStatus: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'REJECTED' | null
    hasUnsyncedChanges?: boolean
    onSync?: () => void
    onResubmit?: () => void
}

export function PublishingActions({
    bookId,
    publishingStatus,
    hasUnsyncedChanges,
    onSync,
    onResubmit
}: PublishingActionsProps) {

    if (!publishingStatus || publishingStatus === 'DRAFT') {
        return (
            <Link href={`/publish/${bookId}/submit`}>
                <Button size="sm" className="gap-2">
                    <Send className="h-4 w-4" />
                    Submit for Publishing
                </Button>
            </Link>
        )
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                    <Link href={`/publish/${bookId}`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Book
                    </Link>
                </DropdownMenuItem>

                {publishingStatus === 'PUBLISHED' && (
                    <>
                        <DropdownMenuItem asChild>
                            <Link href={`/books/${bookId}`} target="_blank">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                View Public Page
                            </Link>
                        </DropdownMenuItem>

                        {hasUnsyncedChanges && onSync && (
                            <DropdownMenuItem onClick={onSync}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Sync Changes
                            </DropdownMenuItem>
                        )}
                    </>
                )}

                {publishingStatus === 'REJECTED' && onResubmit && (
                    <DropdownMenuItem onClick={onResubmit}>
                        <Send className="h-4 w-4 mr-2" />
                        Resubmit for Review
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}