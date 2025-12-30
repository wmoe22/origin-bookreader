"use client";

import { usePreferences } from "@/contexts/preferences-context";
import { translateText } from "@/lib/languages";
import { useState } from "react";

// Translation cache
const cache = new Map<string, Map<string, string>>();

export function useTranslation() {
    const { language } = usePreferences();
    const [translations, setTranslations] = useState<Map<string, string>>(new Map());

    const t = (text: string): string => {
        // If English, return original
        if (language === 'en') return text;

        // Check cache first
        const langCache = cache.get(language);
        if (langCache?.has(text)) {
            return langCache.get(text)!;
        }

        // Check component state
        if (translations.has(text)) {
            return translations.get(text)!;
        }

        // Return original while translating
        return text;
    };

    const translate = async (text: string) => {
        if (language === 'en') return text;

        // Check cache
        let langCache = cache.get(language);
        if (!langCache) {
            langCache = new Map();
            cache.set(language, langCache);
        }

        if (langCache.has(text)) {
            return langCache.get(text)!;
        }

        try {
            const translated = await translateText(text, 'en', language);
            langCache.set(text, translated);
            setTranslations(new Map(langCache));
            return translated;
        } catch (error) {
            console.error('Translation error:', error);
            return text;
        }
    };

    const translateMultiple = async (texts: string[]) => {
        if (language === 'en') return;

        const promises = texts.map(text => translate(text));
        await Promise.all(promises);
    };

    return { t, translate, translateMultiple, language };
}
