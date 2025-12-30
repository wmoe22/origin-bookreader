import { generateChapters } from '@/lib/chapter-generator';
import { prisma } from '@/lib/prisma';
import { extractText } from '@/lib/text-extraction';
import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Get file type from extension
        const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
        const fileTypeMap: Record<string, string> = {
            'pdf': 'PDF',
            'docx': 'DOCX',
            'txt': 'TXT'
        };

        const fileType = fileTypeMap[fileExtension];

        if (!fileType) {
            return NextResponse.json({
                error: `Unsupported file type: ${fileExtension}. Please upload PDF, DOCX, or TXT files.`
            }, { status: 400 });
        }

        // Convert file to buffer and extract text
        const buffer = Buffer.from(await file.arrayBuffer());
        const extractedText = await extractText(buffer, fileType);

        if (!extractedText || extractedText.trim().length === 0) {
            return NextResponse.json({
                error: 'Could not extract text from file'
            }, { status: 400 });
        }

        // Generate chapters using AI
        const chapters = await generateChapters(extractedText);

        // Calculate word count and estimated reading time
        const wordCount = extractedText.split(/\s+/).length;
        const estimatedMinutes = Math.ceil(wordCount / 200); // Average reading speed

        // Create book record for publishing workflow
        const book = await prisma.book.create({
            data: {
                title: file.name.replace(/\.[^/.]+$/, ''), // Remove file extension
                content: extractedText,
                wordCount,
                totalMinutes: estimatedMinutes,
                userId: user.id,
                sourceType: 'UPLOAD',
                isForPublishing: true, // Mark as publishing book
                publishingStatus: 'DRAFT',
                processingStatus: 'COMPLETED',
                chapters: {
                    create: chapters.map((chapter, index) => ({
                        title: chapter.title,
                        content: chapter.content,
                        orderIndex: index + 1,
                    }))
                }
            },
            include: {
                chapters: true
            }
        });

        return NextResponse.json({
            success: true,
            bookId: book.id,
            title: book.title,
            wordCount: book.wordCount,
            chaptersCount: chapters.length,
            message: 'Book uploaded and processed successfully'
        });

    } catch (error) {
        console.error('Book publish error:', error);
        return NextResponse.json(
            {
                error: 'Failed to process book',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}