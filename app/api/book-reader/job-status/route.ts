import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const jobId = searchParams.get('jobId')

        if (!jobId) {
            return NextResponse.json(
                { error: "Job ID is required" },
                { status: 400 }
            )
        }

        const { backgroundProcessor } = await import("@/lib/background-processor")
        const jobStatus = await backgroundProcessor.getJobStatus(jobId)

        if (!jobStatus) {
            return NextResponse.json(
                { error: "Job not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({
            jobId: jobStatus.id,
            status: jobStatus.status,
            createdAt: jobStatus.createdAt,
            completedAt: jobStatus.completedAt,
            error: jobStatus.error,
            success: true
        })
    } catch (error) {
        console.error("Error checking job status:", error)
        return NextResponse.json(
            { error: "Failed to check job status" },
            { status: 500 }
        )
    }
}