import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// Simple admin check - in production, you'd want proper role-based auth
const isAdmin = (email: string) => {
    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
    return adminEmails.includes(email);
};

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!isAdmin(user.email || '')) {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
        }

        const pendingBooks = await prisma.publishedBook.findMany({
            where: {
                status: 'PENDING'
            },
            include: {
                authorProfile: {
                    select: {
                        displayName: true,
                        user: {
                            select: {
                                email: true,
                                name: true
                            }
                        }
                    }
                },
                sourceBook: {
                    select: {
                        id: true,
                        metadata: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json({
            pendingBooks: pendingBooks.map(book => ({
                id: book.id,
                title: book.title,
                subtitle: book.subtitle,
                description: book.description,
                coverUrl: book.coverUrl,
                author: book.authorProfile.displayName,
                userEmail: book.authorProfile.user.email,
                category: book.category,
                genres: book.genres,
                listPrice: book.listPrice,
                payoutType: book.payoutType,
                matureContent: book.matureContent,
                createdAt: book.createdAt,
                sourceBookId: book.sourceBook?.id,
            }))
        });
    } catch (error) {
        console.error('Error fetching pending books:', error);
        return NextResponse.json(
            { error: 'Failed to fetch pending books' },
            { status: 500 }
        );
    }
}