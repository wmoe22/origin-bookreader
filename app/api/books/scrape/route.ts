import { prisma } from "@/lib/prisma"
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { url } = await request.json()

        if (!url) {
            return NextResponse.json({ error: "URL is required" }, { status: 400 })
        }

        // TODO: Integrate with Firecrawl API
        // For now, create a placeholder book
        const linksCollection = await prisma.collection.findFirst({
            where: {
                userId: user.id,
                type: "LINKS"
            }
        })

        const book = await prisma.book.create({
            data: {
                userId: user.id,
                collectionId: linksCollection?.id,
                title: new URL(url).hostname,
                description: `Content from ${url}`,
                sourceType: "LINK",
                sourceUrl: url,
            }
        })

        return NextResponse.json(book)
    } catch (error) {
        console.error("Error scraping link:", error)
        return NextResponse.json({ error: "Failed to scrape link" }, { status: 500 })
    }
}
