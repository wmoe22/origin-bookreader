import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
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
                isForPublishing: true,
            },
            include: {
                publishedBook: true
            }
        });

        if (!book || !book.publishedBook) {
            return NextResponse.json({ error: 'Book or published version not found' }, { status: 404 });
        }

        // Only allow syncing if the published book is already published
        if (book.publishedBook.status !== 'PUBLISHED') {
            return NextResponse.json({
                error: 'Can only sync changes to published books'
            }, { status: 400 });
        }

        // Extract metadata from book
        const metadata = book.metadata as any || {};

        // Update the published book with current book data
        const updatedPublishedBook = await prisma.publishedBook.update({
            where: { id: book.publishedBook.id },
            data: {
                title: book.title,
                description: book.description || '',
                coverUrl: book.coverUrl || '',
                subtitle: metadata.subtitle,
                edition: metadata.edition,
                series: metadata.series,
                isbn: metadata.isbn,
                publishDate: metadata.publishDate ? new Date(metadata.publishDate) : null,
                language: metadata.language || 'en',
                targetAudience: metadata.targetAudience || 'ALL_AGES',
                matureContent: metadata.matureContent || false,
                displayMode: metadata.displayMode || 'AUDIO_ONLY',
                lastSyncedAt: new Date(),
            }
        });

        return NextResponse.json({
            success: true,
            publishedBook: updatedPublishedBook,
            message: 'Changes synced successfully'
        });
    } catch (error) {
        console.error('Error syncing published book:', error);
        return NextResponse.json(
            { error: 'Failed to sync changes' },
            { status: 500 }
        );
    }
}