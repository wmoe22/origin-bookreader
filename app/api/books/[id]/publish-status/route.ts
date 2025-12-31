import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const book = await prisma.book.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
            include: {
                publishedBook: {
                    select: {
                        id: true,
                        status: true,
                        rejectionReason: true,
                        lastSyncedAt: true,
                        publishedAt: true,
                        updatedAt: true,
                    }
                }
            }
        });

        if (!book) {
            return NextResponse.json({ error: 'Book not found' }, { status: 404 });
        }

        const hasChanges = book.publishedBook &&
            book.updatedAt > (book.publishedBook.lastSyncedAt || book.publishedBook.updatedAt);

        return NextResponse.json({
            bookId: book.id,
            publishingStatus: book.publishingStatus,
            publishedBook: book.publishedBook,
            hasUnsyncedChanges: hasChanges,
            isForPublishing: book.isForPublishing,
        });
    } catch (error) {
        console.error('Error fetching publish status:', error);
        return NextResponse.json(
            { error: 'Failed to fetch publish status' },
            { status: 500 }
        );
    }
}