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

        const { reason } = await request.json();

        const result = await prisma.$transaction(async (tx) => {
            // Update PublishedBook status
            const publishedBook = await tx.publishedBook.update({
                where: { id: params.id },
                data: {
                    status: 'REJECTED',
                    rejectionReason: reason || 'No reason provided',
                },
                include: { sourceBook: true }
            });

            // Update linked Book status
            if (publishedBook.sourceBookId) {
                await tx.book.update({
                    where: { id: publishedBook.sourceBookId },
                    data: { publishingStatus: 'REJECTED' }
                });
            }

            return publishedBook;
        });

        return NextResponse.json({
            success: true,
            message: 'Book rejected',
            publishedBook: result
        });
    } catch (error) {
        console.error('Error rejecting book:', error);
        return NextResponse.json(
            { error: 'Failed to reject book' },
            { status: 500 }
        );
    }
}