/**
 * AI-powered content normalization using OpenRouter with Groq fallback
 * Cleans up messy extracted text and enhances readability
 */

import Groq from 'groq-sdk';
import OpenAI from 'openai';

const openrouter = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY,
});

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const CHUNK_SIZE = 5000; // Process in chunks to avoid token limits

export async function normalizeContent(rawContent: string): Promise<string> {
    try {
        // Split content into manageable chunks
        const chunks = splitIntoChunks(rawContent, CHUNK_SIZE);
        const normalizedChunks: string[] = [];

        console.log(`Normalizing ${chunks.length} chunks...`);

        for (let i = 0; i < chunks.length; i++) {
            console.log(`Processing chunk ${i + 1}/${chunks.length}`);

            const normalized = await normalizeChunk(chunks[i]);
            normalizedChunks.push(normalized);

            // Small delay to avoid rate limits
            if (i < chunks.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        return normalizedChunks.join('\n\n');
    } catch (error) {
        console.error('Content normalization error:', error);
        // Return original content if normalization fails
        return rawContent;
    }
}

async function normalizeChunk(chunk: string): Promise<string> {
    const systemPrompt = `You are a text normalization expert. Clean up messy extracted text from PDFs/documents and make it highly readable.

Tasks:
1. Fix broken sentences and paragraphs
2. Remove duplicate text and artifacts like "[object Object]"
3. Fix spacing and line breaks
4. Correct obvious OCR errors
5. Maintain proper paragraph structure
6. Remove page numbers, headers, footers if they interrupt flow
7. Keep all actual content - don't summarize or remove information
8. Preserve the original tone and style
9. Fix punctuation and capitalization errors
10. Format as clean markdown with proper headings (# ## ###), lists, and paragraphs

CRITICAL: Return ONLY plain text/markdown. NO JSON, NO objects, NO metadata. Just the cleaned readable text.`;

    // Try OpenRouter first
    try {
        console.log('Trying OpenRouter...');
        const response = await openrouter.chat.completions.create({
            model: 'tngtech/tng-r1t-chimera:free',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `Clean up this text:\n\n${chunk}` }
            ],
            temperature: 0.3,
            max_tokens: 8000,
        });

        const normalized = response.choices[0]?.message?.content?.trim();

        if (normalized && !normalized.includes('[object Object]') && !(normalized.includes('{') && normalized.includes('}'))) {
            console.log('OpenRouter success');
            return normalized;
        }

        console.warn('OpenRouter returned invalid response, trying Groq...');
    } catch (error) {
        console.error('OpenRouter error:', error);
        console.log('Falling back to Groq...');
    }

    // Fallback to Groq
    try {
        const response = await groq.chat.completions.create({
            model: 'qwen/qwen3-32b',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `Clean up this text:\n\n${chunk}` }
            ],
            temperature: 0.3,
            max_tokens: 8000,
        });

        const normalized = response.choices[0]?.message?.content?.trim();

        if (normalized && !normalized.includes('[object Object]') && !(normalized.includes('{') && normalized.includes('}'))) {
            console.log('Groq success');
            return normalized;
        }

        console.warn('Groq returned invalid response, using original chunk');
    } catch (error) {
        console.error('Groq error:', error);
    }

    // If both fail, return original
    console.warn('Both AI services failed, using original chunk');
    return chunk;
}

function splitIntoChunks(text: string, chunkSize: number): string[] {
    const chunks: string[] = [];
    const paragraphs = text.split(/\n\n+/);
    let currentChunk = '';

    for (const paragraph of paragraphs) {
        if ((currentChunk + paragraph).length > chunkSize && currentChunk.length > 0) {
            chunks.push(currentChunk.trim());
            currentChunk = paragraph;
        } else {
            currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
        }
    }

    if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
    }

    return chunks;
}

// Quick normalization for smaller texts (< 4000 chars)
export async function quickNormalize(text: string): Promise<string> {
    if (text.length <= CHUNK_SIZE) {
        return normalizeChunk(text);
    }
    return normalizeContent(text);
}
