/**
 * Text chunking utility for TTS
 * Splits text into ~20 second audio chunks (~50 words at 150 WPM)
 */

export interface TextChunk {
    index: number;
    text: string;
    startIndex: number;
    endIndex: number;
    wordCount: number;
    estimatedDuration: number; // in seconds
}

const WORDS_PER_MINUTE = 150;
const TARGET_CHUNK_DURATION = 20; // seconds
const WORDS_PER_CHUNK = Math.ceil((WORDS_PER_MINUTE / 60) * TARGET_CHUNK_DURATION); // ~50 words

export function splitTextIntoChunks(text: string): TextChunk[] {
    const chunks: TextChunk[] = [];

    // Split into sentences
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

    let currentChunk: string[] = [];
    let currentWordCount = 0;
    let startIndex = 0;
    let currentIndex = 0;

    for (const sentence of sentences) {
        const sentenceWords = sentence.trim().split(/\s+/).filter(w => w.length > 0);
        const sentenceWordCount = sentenceWords.length;

        // If adding this sentence exceeds target, save current chunk
        if (currentWordCount + sentenceWordCount > WORDS_PER_CHUNK && currentChunk.length > 0) {
            const chunkText = currentChunk.join(' ').trim();
            chunks.push({
                index: chunks.length,
                text: chunkText,
                startIndex,
                endIndex: currentIndex,
                wordCount: currentWordCount,
                estimatedDuration: (currentWordCount / WORDS_PER_MINUTE) * 60
            });

            currentChunk = [];
            currentWordCount = 0;
            startIndex = currentIndex;
        }

        currentChunk.push(sentence.trim());
        currentWordCount += sentenceWordCount;
        currentIndex += sentence.length;
    }

    // Add remaining text as final chunk
    if (currentChunk.length > 0) {
        const chunkText = currentChunk.join(' ').trim();
        chunks.push({
            index: chunks.length,
            text: chunkText,
            startIndex,
            endIndex: currentIndex,
            wordCount: currentWordCount,
            estimatedDuration: (currentWordCount / WORDS_PER_MINUTE) * 60
        });
    }

    return chunks;
}

export function findChunkByTextPosition(chunks: TextChunk[], position: number): number {
    for (let i = 0; i < chunks.length; i++) {
        if (position >= chunks[i].startIndex && position < chunks[i].endIndex) {
            return i;
        }
    }
    return 0;
}

export function findChunkByWordIndex(chunks: TextChunk[], wordIndex: number): number {
    let totalWords = 0;
    for (let i = 0; i < chunks.length; i++) {
        totalWords += chunks[i].wordCount;
        if (wordIndex < totalWords) {
            return i;
        }
    }
    return chunks.length - 1;
}

export function paginateText(text: string, wordsPerPage: number = 500): string[] {
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const pages: string[] = [];

    for (let i = 0; i < words.length; i += wordsPerPage) {
        pages.push(words.slice(i, i + wordsPerPage).join(' '));
    }

    return pages;
}
