"use client"

import { Skeleton } from "@/components/ui/skeleton"

export function BookLibrarySkeleton() {
    return (
        <div className="h-full flex flex-col bg-background border-r">
            {/* Header Skeleton */}
            <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-3">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-4 w-12" />
                </div>
                <Skeleton className="h-8 w-full" />
            </div>

            {/* Book List Skeleton */}
            <div className="flex-1 overflow-auto p-2 space-y-2">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-3 rounded-lg border">
                        <div className="flex items-start gap-3">
                            <Skeleton className="w-8 h-8 rounded-md" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-3 w-12" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-2/3" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function BookViewerSkeleton() {
    return (
        <div className="h-full w-full flex flex-col">
            {/* Content Skeleton */}
            <div className="flex-1 overflow-auto p-4">
                <div className="w-full h-full">
                    <div className="bg-white dark:bg-gray-900 shadow-sm border rounded-lg p-6 md:p-8 h-full w-full">
                        <div className="space-y-4">
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />
                            <div className="space-y-2 mt-6">
                                {[...Array(8)].map((_, i) => (
                                    <Skeleton key={i} className="h-4 w-full" />
                                ))}
                            </div>
                            <div className="space-y-2 mt-6">
                                {[...Array(6)].map((_, i) => (
                                    <Skeleton key={i} className="h-4 w-full" />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Skeleton */}
            <div className="flex items-center justify-between p-4 border-t bg-background flex-shrink-0">
                <Skeleton className="h-9 w-20" />
                <div className="flex items-center gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="h-9 w-16" />
            </div>
        </div>
    )
}

export function BookHeaderSkeleton() {
    return (
        <div className="bg-background border rounded-lg p-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-48" />
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                    </div>
                    <Skeleton className="h-8 w-8" />
                </div>
            </div>
        </div>
    )
}