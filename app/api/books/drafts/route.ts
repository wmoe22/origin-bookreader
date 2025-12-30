import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch publishing books for the user
        const publishingBooks = await prisma.book.findMany({
            where: {
                userId: user.id,
                isForPublishing: true
            },
            include: {
                _count: {
                    select: {
                        chapters: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const formattedBooks = publishingBooks.map(book => ({
            id: book.id,
            title: book.title,
            status: book.publishingStatus,
            wordCount: book.wordCount || 0,
            chaptersCount: book._count.chapters,
            createdAt: book.createdAt.toISOString(),
        }));

        return NextResponse.json({
            success: true,
            books: formattedBooks
        });

    } catch (error) {
        console.error('Error fetching draft books:', error);
        return NextResponse.json(
            {
                error: 'Failed to fetch draft books',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}