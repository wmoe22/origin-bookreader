import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '');

export interface Chapter {
    title: string;
    content: string;
    startIndex: number;
    endIndex: number;
}

export async function generateChapters(text: string): Promise<Chapter[]> {
    try {
        // First, try to detect existing chapter markers
        const existingChapters = detectExistingChapters(text);

        if (existingChapters.length > 1) {
            return existingChapters;
        }

        // If no clear chapters found, use AI to generate logical chapters
        return await generateChaptersWithAI(text);
    } catch (error) {
        console.error('Chapter generation error:', error);
        // Fallback: create chapters based on length
        return createChaptersByLength(text);
    }
}

function detectExistingChapters(text: string): Chapter[] {
    const chapters: Chapter[] = [];

    // Common chapter patterns
    const chapterPatterns = [
        /^(Chapter\s+\d+|CHAPTER\s+\d+|Ch\.\s*\d+)/gm,
        /^(Part\s+\d+|PART\s+\d+)/gm,
        /^(\d+\.\s+[A-Z][^.]*)/gm, // Numbered sections
        /^([A-Z][A-Z\s]{2,})/gm // All caps titles
    ];

    let matches: RegExpMatchArray[] = [];

    for (const pattern of chapterPatterns) {
        const patternMatches = Array.from(text.matchAll(pattern));
        if (patternMatches.length > 1) {
            matches = patternMatches;
            break;
        }
    }

    if (matches.length < 2) {
        return [];
    }

    for (let i = 0; i < matches.length; i++) {
        const match = matches[i];
        const startIndex = match.index || 0;
        const endIndex = i < matches.length - 1 ? (matches[i + 1].index || text.length) : text.length;

        const chapterContent = text.slice(startIndex, endIndex).trim();
        const title = match[0].trim();

        if (chapterContent.length > 100) { // Minimum chapter length
            chapters.push({
                title,
                content: chapterContent,
                startIndex,
                endIndex
            });
        }
    }

    return chapters;
}

async function generateChaptersWithAI(text: string): Promise<Chapter[]> {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // Split text into manageable chunks for analysis
        const maxChunkSize = 8000; // Characters
        const textChunks = [];

        for (let i = 0; i < text.length; i += maxChunkSize) {
            textChunks.push(text.slice(i, i + maxChunkSize));
        }

        const prompt = `
Analyze this text and identify logical chapter breaks. Return a JSON array of chapters with the following structure:
[
  {
    "title": "Chapter title or description",
    "startPosition": "approximate character position where chapter starts",
    "summary": "brief summary of chapter content"
  }
]

Guidelines:
- Create 5-15 chapters depending on content length
- Look for natural narrative breaks, topic changes, or scene transitions
- Generate descriptive titles that reflect the content
- Ensure chapters are reasonably balanced in length
- If the text is very short, create fewer chapters

Text to analyze:
${text.slice(0, 4000)}...

Please provide only the JSON array, no additional text.
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const aiChapters = JSON.parse(response.text());

        // Convert AI suggestions to actual chapters
        const chapters: Chapter[] = [];

        for (let i = 0; i < aiChapters.length; i++) {
            const aiChapter = aiChapters[i];
            const startIndex = i === 0 ? 0 : Math.floor((text.length / aiChapters.length) * i);
            const endIndex = i === aiChapters.length - 1 ? text.length : Math.floor((text.length / aiChapters.length) * (i + 1));

            chapters.push({
                title: aiChapter.title || `Chapter ${i + 1}`,
                content: text.slice(startIndex, endIndex).trim(),
                startIndex,
                endIndex
            });
        }

        return chapters;
    } catch (error) {
        console.error('AI chapter generation failed:', error);
        return createChaptersByLength(text);
    }
}

function createChaptersByLength(text: string): Chapter[] {
    const chapters: Chapter[] = [];
    const targetChapterLength = 3000; // Characters per chapter
    const minChapterLength = 1000;

    let currentIndex = 0;
    let chapterNumber = 1;

    while (currentIndex < text.length) {
        let endIndex = Math.min(currentIndex + targetChapterLength, text.length);

        // Try to find a natural break point (paragraph, sentence)
        if (endIndex < text.length) {
            const nextParagraph = text.indexOf('\n\n', endIndex);
            const nextSentence = text.indexOf('. ', endIndex);

            if (nextParagraph !== -1 && nextParagraph - currentIndex < targetChapterLength + 500) {
                endIndex = nextParagraph;
            } else if (nextSentence !== -1 && nextSentence - currentIndex < targetChapterLength + 200) {
                endIndex = nextSentence + 1;
            }
        }

        const chapterContent = text.slice(currentIndex, endIndex).trim();

        if (chapterContent.length >= minChapterLength || currentIndex === 0) {
            chapters.push({
                title: `Chapter ${chapterNumber}`,
                content: chapterContent,
                startIndex: currentIndex,
                endIndex
            });
            chapterNumber++;
        }

        currentIndex = endIndex;
    }

    return chapters;
}