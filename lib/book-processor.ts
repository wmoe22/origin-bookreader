import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { normalizeContent } from './content-normalizer';
import { calculateSpeechDuration } from './speech-duration';
import { cleanText, getWordCount } from './text-cleaner';
import { extractText } from './text-extraction';

export async function processBook(bookId: string) {
    try {
        // Update status to PROCESSING
        await prisma.book.update({
            where: { id: bookId },
            data: { processingStatus: 'PROCESSING' }
        });

        // Get book details
        const book = await prisma.book.findUnique({
            where: { id: bookId }
        });

        if (!book || !book.filePath || !book.fileType) {
            throw new Error('Book not found or missing file information');
        }

        // Download file from Supabase Storage
        const supabase = await createClient();
        const { data: fileData, error: downloadError } = await supabase.storage
            .from('books')
            .download(book.filePath);

        if (downloadError || !fileData) {
            throw new Error(`Failed to download file: ${downloadError?.message}`);
        }

        // Convert to buffer
        const buffer = Buffer.from(await fileData.arrayBuffer());

        // Extract text
        const rawText = await extractText(buffer, book.fileType);

        // Basic cleaning first
        const basicCleanedText = cleanText(rawText);

        // AI-powered normalization for enhanced readability
        console.log('Starting AI normalization...');
        const cleanedText = await normalizeContent(basicCleanedText);
        console.log('AI normalization complete');

        // Calculate word count
        const wordCount = getWordCount(cleanedText);

        // Calculate speech duration
        const totalMinutes = await calculateSpeechDuration(cleanedText);

        // Update book with processed data
        console.log('Updating book with processed data...');
        try {
            await prisma.book.update({
                where: { id: bookId },
                data: {
                    content: cleanedText,
                    wordCount,
                    totalMinutes,
                    processingStatus: 'COMPLETED',
                    processingError: null
                }
            });
            console.log('Book update successful');
        } catch (dbError) {
            console.error('Database update error:', dbError);
            // Try to reconnect and retry once
            try {
                await prisma.$connect();
                await prisma.book.update({
                    where: { id: bookId },
                    data: {
                        content: cleanedText,
                        wordCount,
                        totalMinutes,
                        processingStatus: 'COMPLETED',
                        processingError: null
                    }
                });
                console.log('Book update successful after reconnect');
            } catch (retryError) {
                console.error('Database retry failed:', retryError);
                throw retryError;
            }
        }

        console.log(`Book ${bookId} processed successfully: ${wordCount} words, ${totalMinutes} minutes`);

        return { success: true, wordCount, totalMinutes };
    } catch (error) {
        console.error(`Error processing book ${bookId}:`, error);

        // Update status to FAILED
        await prisma.book.update({
            where: { id: bookId },
            data: {
                processingStatus: 'FAILED',
                processingError: error instanceof Error ? error.message : 'Unknown error'
            }
        });

        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
}
