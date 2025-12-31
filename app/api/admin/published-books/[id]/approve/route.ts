import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

const isAdmin = (email: string) => {
    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
    return adminEmails.includes(email);
};

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user || !isAdmin(user.email || '')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const result = await prisma.$transaction(async (tx) => {
            // Update PublishedBook status
            const publishedBook = await tx.publishedBook.update({
                where: { id: params.id },
                data: {
                    status: 'PUBLISHED',
                    publishedAt: new Date(),
                },
                include: { sourceBook: true }
            });

            // Update linked Book status
            if (publishedBook.sourceBookId) {
                await tx.book.update({
                    where: { id: publishedBook.sourceBookId },
                    data: { publishingStatus: 'PUBLISHED' }
                });
            }

            return publishedBook;
        });

        return NextResponse.json({
            success: true,
            message: 'Book approved and published',
            publishedBook: result
        });
    } catch (error) {
        console.error('Error approving book:', error);
        return NextResponse.json(
            { error: 'Failed to approve book' },
            { status: 500 }
        );
    }
}