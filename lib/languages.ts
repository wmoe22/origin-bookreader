// Language utilities

export const SUPPORTED_LANGUAGES = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'es', name: 'Spanish', nativeName: 'Español' },
    { code: 'fr', name: 'French', nativeName: 'Français' },
    { code: 'de', name: 'German', nativeName: 'Deutsch' },
    { code: 'it', name: 'Italian', nativeName: 'Italiano' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語' },
    { code: 'ko', name: 'Korean', nativeName: '한국어' },
    { code: 'zh', name: 'Chinese', nativeName: '中文' },
    { code: 'th', name: 'Thai', nativeName: 'ไทย' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
    { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
];

export function getLanguageName(code: string): string {
    const language = SUPPORTED_LANGUAGES.find(l => l.code === code);
    return language?.name || 'English';
}

export function getLanguageNativeName(code: string): string {
    const language = SUPPORTED_LANGUAGES.find(l => l.code === code);
    return language?.nativeName || 'English';
}

// Translation cache to avoid repeated API calls
const translationCache = new Map<string, string>();

export async function translateText(
    text: string,
    sourceLang: string,
    targetLang: string
): Promise<string> {
    // Return original if same language or empty text
    if (sourceLang === targetLang || !text.trim()) return text;

    // Check cache
    const cacheKey = `${text}:${sourceLang}:${targetLang}`;
    if (translationCache.has(cacheKey)) {
        return translationCache.get(cacheKey)!;
    }

    try {
        // Use client-side API route to avoid CORS issues
        const response = await fetch('/api/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text,
                sourceLang,
                targetLang,
            }),
        });

        if (!response.ok) {
            throw new Error('Translation API failed');
        }

        const result = await response.json();
        const translatedText = result.translatedText || text;

        // Cache the result
        translationCache.set(cacheKey, translatedText);

        return translatedText;
    } catch (error) {
        console.error('Translation error:', error);
        return text; // Return original text on error
    }
}

// Batch translate multiple texts
export async function translateBatch(
    texts: string[],
    sourceLang: string,
    targetLang: string
): Promise<string[]> {
    if (sourceLang === targetLang) return texts;

    const promises = texts.map(text => translateText(text, sourceLang, targetLang));
    return Promise.all(promises);
}
