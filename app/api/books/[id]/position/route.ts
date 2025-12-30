import { getReadingPosition, saveReadingPosition } from "@/lib/tts-service"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params
        const position = await getReadingPosition(id, user.id)

        return NextResponse.json(position || { chunkIndex: 0, secondsInChunk: 0 })
    } catch (error) {
        console.error("Get position error:", error)
        return NextResponse.json({ error: "Failed to get position" }, { status: 500 })
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params
        const { chunkIndex, secondsInChunk } = await request.json()

        await saveReadingPosition(id, user.id, chunkIndex, secondsInChunk)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Save position error:", error)
        return NextResponse.json({ error: "Failed to save position" }, { status: 500 })
    }
}
