"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Clock, FileText, XCircle } from "lucide-react"

interface PublishingStatusBadgeProps {
    status: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'REJECTED' | null
    className?: string
}

export function PublishingStatusBadge({ status, className }: PublishingStatusBadgeProps) {
    if (!status || status === 'DRAFT') {
        return (
            <Badge variant="outline" className={className}>
                <FileText className="h-3 w-3 mr-1" />
                Draft
            </Badge>
        )
    }

    switch (status) {
        case 'PENDING':
            return (
                <Badge variant="secondary" className={`bg-yellow-100 text-yellow-800 ${className}`}>
                    <Clock className="h-3 w-3 mr-1" />
                    Under Review
                </Badge>
            )
        case 'PUBLISHED':
            return (
                <Badge variant="default" className={`bg-green-100 text-green-800 ${className}`}>
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Published
                </Badge>
            )
        case 'REJECTED':
            return (
                <Badge variant="destructive" className={className}>
                    <XCircle className="h-3 w-3 mr-1" />
                    Rejected
                </Badge>
            )
        default:
            return null
    }
}