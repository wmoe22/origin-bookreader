import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: bookId } = await params;
        const { title, content, order } = await request.json();

        // Verify book ownership
        const book = await prisma.book.findFirst({
            where: { id: bookId, userId: user.id }
        });

        if (!book) {
            return NextResponse.json({ error: 'Book not found' }, { status: 404 });
        }

        // Create new chapter
        const newChapter = await prisma.chapter.create({
            data: {
                bookId,
                title,
                content,
                orderIndex: order,
            }
        });

        return NextResponse.json({
            success: true,
            chapter: newChapter
        });

    } catch (error) {
        console.error('Chapter creation error:', error);
        return NextResponse.json(
            {
                error: 'Failed to create chapter',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}