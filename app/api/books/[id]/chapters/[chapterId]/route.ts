import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; chapterId: string }> }
) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: bookId, chapterId } = await params;
        const { title, content } = await request.json();

        // Verify book ownership
        const book = await prisma.book.findFirst({
            where: { id: bookId, userId: user.id }
        });

        if (!book) {
            return NextResponse.json({ error: 'Book not found' }, { status: 404 });
        }

        // Update chapter
        const updatedChapter = await prisma.chapter.update({
            where: { id: chapterId },
            data: {
                title,
                content,
            }
        });

        return NextResponse.json({
            success: true,
            chapter: updatedChapter
        });

    } catch (error) {
        console.error('Chapter update error:', error);
        return NextResponse.json(
            {
                error: 'Failed to update chapter',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; chapterId: string }> }
) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: bookId, chapterId } = await params;

        // Verify book ownership
        const book = await prisma.book.findFirst({
            where: { id: bookId, userId: user.id }
        });

        if (!book) {
            return NextResponse.json({ error: 'Book not found' }, { status: 404 });
        }

        // Delete chapter
        await prisma.chapter.delete({
            where: { id: chapterId }
        });

        return NextResponse.json({
            success: true,
            message: 'Chapter deleted successfully'
        });

    } catch (error) {
        console.error('Chapter delete error:', error);
        return NextResponse.json(
            {
                error: 'Failed to delete chapter',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}