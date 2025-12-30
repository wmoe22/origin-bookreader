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

        // Verify book ownership
        const book = await prisma.book.findFirst({
            where: { id: bookId, userId: user.id },
            include: { chapters: true }
        });

        if (!book) {
            return NextResponse.json({ error: 'Book not found' }, { status: 404 });
        }

        if (book.chapters.length === 0) {
            return NextResponse.json({
                error: 'Cannot publish book without chapters'
            }, { status: 400 });
        }

        // Update book status to published and move to user's library
        const updatedBook = await prisma.book.update({
            where: { id: bookId },
            data: {
                sourceType: 'PUBLISHED',
                processingStatus: 'COMPLETED',
            }
        });

        return NextResponse.json({
            success: true,
            book: updatedBook,
            message: 'Book published successfully'
        });

    } catch (error) {
        console.error('Book publish error:', error);
        return NextResponse.json(
            {
                error: 'Failed to publish book',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}