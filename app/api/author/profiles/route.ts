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

        const profiles = await prisma.authorProfile.findMany({
            where: { userId: user.id },
            select: {
                id: true,
                displayName: true,
            },
        });

        return NextResponse.json({ profiles });
    } catch (error) {
        console.error('Error fetching author profiles:', error);
        return NextResponse.json(
            { error: 'Failed to fetch author profiles' },
            { status: 500 }
        );
    }
}
