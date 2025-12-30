export function cleanText(rawText: string): string {
    let text = rawText;

    // Remove common header/footer patterns
    text = text.replace(/Page \d+ of \d+/gi, '');
    text = text.replace(/^\d+\s*$/gm, ''); // Standalone page numbers

    // Remove footnote markers and reference numbers
    text = text.replace(/\[\d+\]/g, '');
    text = text.replace(/\(\d+\)/g, '');

    // Remove citation patterns
    text = text.replace(/\([A-Z][a-z]+(?:\s+et\s+al\.)?,?\s+\d{4}\)/g, '');
    text = text.replace(/\([A-Z][a-z]+,\s+\d{4}\)/g, '');

    // Remove common metadata patterns
    text = text.replace(/Chapter \d+/gi, '');
    text = text.replace(/Section \d+(\.\d+)*/gi, '');

    // Normalize whitespace
    text = text.replace(/\t/g, ' '); // Replace tabs with spaces
    text = text.replace(/ {2,}/g, ' '); // Multiple spaces to single
    text = text.replace(/\n{3,}/g, '\n\n'); // Multiple newlines to double

    // Remove special characters that don't contribute to speech
    text = text.replace(/[•◦▪▫■□●○]/g, ''); // Bullet points
    text = text.replace(/[─━│┃┄┅┆┇┈┉┊┋]/g, ''); // Box drawing chars

    // Fix common OCR errors
    text = text.replace(/\bl\b/g, 'I'); // Lowercase L to I in context
    text = text.replace(/\b0\b/g, 'O'); // Zero to O in context

    // Clean up line breaks while preserving paragraphs
    text = text.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n');

    // Final trim
    text = text.trim();

    return text;
}

export function getWordCount(text: string): number {
    return text.split(/\s+/).filter(word => word.length > 0).length;
}
