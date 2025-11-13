export type LanguageEntry = {
    name: string;
    codes: string[];
    description?: string;
};
// Helper function to map flat language strings to LanguageEntry format
export const mapFlatLanguages = (codes: string[]): LanguageEntry[] => {
    // This function assumes no specific 'name' or 'description' for the single code entries
    return codes.map(code => ({
        name: code, // Use the code as the name for simplicity in a flat list
        codes: [code]
    }));
};

// --- WHISPER LANGUAGE DATA (A long, flat list) ---
export const WHISPER_LANGUAGES: LanguageEntry[] = [
    { name: "English", codes: ["en"] },
    { name: "Chinese", codes: ["zh"] },
    { name: "German", codes: ["de"] },
    { name: "Spanish", codes: ["es"] },
    { name: "Russian", codes: ["ru"] },
    { name: "Korean", codes: ["ko"] },
    { name: "French", codes: ["fr"] },
    { name: "Japanese", codes: ["ja"] },
    { name: "Portuguese", codes: ["pt"] },
    { name: "Turkish", codes: ["tr"] },
    { name: "Polish", codes: ["pl"] },
    { name: "Catalan", codes: ["ca"] },
    { name: "Dutch", codes: ["nl"] },
    { name: "Arabic", codes: ["ar"] },
    { name: "Swedish", codes: ["sv"] },
    { name: "Italian", codes: ["it"] },
    { name: "Indonesian", codes: ["id"] },
    { name: "Hindi", codes: ["hi"] },
    { name: "Finnish", codes: ["fi"] },
    { name: "Vietnamese", codes: ["vi"] },
    { name: "Hebrew", codes: ["he"] },
    { name: "Ukrainian", codes: ["uk"] },
    { name: "Greek", codes: ["el"] },
    { name: "Malay", codes: ["ms"] },
    { name: "Czech", codes: ["cs"] },
    { name: "Romanian", codes: ["ro"] },
    { name: "Danish", codes: ["da"] },
    { name: "Hungarian", codes: ["hu"] },
    { name: "Tamil", codes: ["ta"] },
    { name: "Norwegian", codes: ["no"] },
    { name: "Thai", codes: ["th"] },
    { name: "Urdu", codes: ["ur"] },
    { name: "Croatian", codes: ["hr"] },
    { name: "Bulgarian", codes: ["bg"] },
    { name: "Lithuanian", codes: ["lt"] },
    { name: "Latin", codes: ["la"] },
    { name: "Maori", codes: ["mi"] },
    { name: "Malayalam", codes: ["ml"] },
    { name: "Welsh", codes: ["cy"] },
    { name: "Slovak", codes: ["sk"] },
    { name: "Telugu", codes: ["te"] },
    { name: "Persian", codes: ["fa"] },
    { name: "Latvian", codes: ["lv"] },
    { name: "Bengali", codes: ["bn"] },
    { name: "Serbian", codes: ["sr"] },
    { name: "Azerbaijani", codes: ["az"] },
    { name: "Slovenian", codes: ["sl"] },
    { name: "Kannada", codes: ["kn"] },
    { name: "Estonian", codes: ["et"] },
    { name: "Macedonian", codes: ["mk"] },
    { name: "Breton", codes: ["br"] },
    { name: "Basque", codes: ["eu"] },
    { name: "Icelandic", codes: ["is"] },
    { name: "Armenian", codes: ["hy"] },
    { name: "Nepali", codes: ["ne"] },
    { name: "Mongolian", codes: ["mn"] },
    { name: "Bosnian", codes: ["bs"] },
    { name: "Kazakh", codes: ["kk"] },
    { name: "Albanian", codes: ["sq"] },
    { name: "Swahili", codes: ["sw"] },
    { name: "Galician", codes: ["gl"] },
    { name: "Marathi", codes: ["mr"] },
    { name: "Punjabi", codes: ["pa"] },
    { name: "Sinhala", codes: ["si"] },
    { name: "Khmer", codes: ["km"] },
    { name: "Shona", codes: ["sn"] },
    { name: "Yoruba", codes: ["yo"] },
    { name: "Somali", codes: ["so"] },
    { name: "Afrikaans", codes: ["af"] },
    { name: "Occitan", codes: ["oc"] },
    { name: "Georgian", codes: ["ka"] },
    { name: "Belarusian", codes: ["be"] },
    { name: "Tajik", codes: ["tg"] },
    { name: "Sindhi", codes: ["sd"] },
    { name: "Gujarati", codes: ["gu"] },
    { name: "Amharic", codes: ["am"] },
    { name: "Yiddish", codes: ["yi"] },
    { name: "Lao", codes: ["lo"] },
    { name: "Uzbek", codes: ["uz"] },
    { name: "Faroese", codes: ["fo"] },
    { name: "Haitian Creole", codes: ["ht"] },
    { name: "Pashto", codes: ["ps"] },
    { name: "Turkmen", codes: ["tk"] },
    { name: "Nynorsk", codes: ["nn"] },
    { name: "Maltese", codes: ["mt"] },
    { name: "Sanskrit", codes: ["sa"] },
    { name: "Luxembourgish", codes: ["lb"] },
    { name: "Burmese", codes: ["my"] },
    { name: "Tibetan", codes: ["bo"] },
    { name: "Tagalog", codes: ["tl"] },
    { name: "Malagasy", codes: ["mg"] },
    { name: "Assamese", codes: ["as"] },
    { name: "Tatar", codes: ["tt"] },
    { name: "Hawaiian", codes: ["haw"] },
    { name: "Lingala", codes: ["ln"] },
    { name: "Hausa", codes: ["ha"] },
    { name: "Bashkir", codes: ["ba"] },
    { name: "Javanese", codes: ["jw"] },
    { name: "Sundanese", codes: ["su"] },
];


// --- NOVA-2 LANGUAGE DATA (Extensive) ---
export const NOVA_2_LANGUAGES: LanguageEntry[] = [
    { name: "Multilingual", codes: ["multi"], description: "(Spanish + English)" },
    { name: "Bulgarian", codes: ["bg"] },
    { name: "Catalan", codes: ["ca"] },
    { name: "Chinese (Mandarin, Simplified)", codes: ["zh", "zh-CN", "zh-Hans"] },
    { name: "Chinese (Mandarin, Traditional)", codes: ["zh-TW", "zh-Hant"] },
    { name: "Chinese (Cantonese, Traditional)", codes: ["zh-HK"] },
    { name: "Czech", codes: ["cs"] },
    { name: "Danish", codes: ["da", "da-DK"] },
    { name: "Dutch", codes: ["nl"] },
    { name: "English", codes: ["en", "en-US", "en-AU", "en-GB", "en-NZ", "en-IN"] },
    { name: "Estonian", codes: ["et"] },
    { name: "Finnish", codes: ["fi"] },
    { name: "Flemish", codes: ["nl-BE"] },
    { name: "French", codes: ["fr", "fr-CA"] },
    { name: "German", codes: ["de"] },
    { name: "German (Switzerland)", codes: ["de-CH"] },
    { name: "Greek", codes: ["el"] },
    { name: "Hindi", codes: ["hi"] },
    { name: "Hungarian", codes: ["hu"] },
    { name: "Indonesian", codes: ["id"] },
    { name: "Italian", codes: ["it"] },
    { name: "Japanese", codes: ["ja"] },
    { name: "Korean", codes: ["ko", "ko-KR"] },
    { name: "Latvian", codes: ["lv"] },
    { name: "Lithuanian", codes: ["lt"] },
    { name: "Malay", codes: ["ms"] },
    { name: "Norwegian", codes: ["no"] },
    { name: "Polish", codes: ["pl"] },
    { name: "Portuguese", codes: ["pt", "pt-BR", "pt-PT"] },
    { name: "Romanian", codes: ["ro"] },
    { name: "Russian", codes: ["ru"] },
    { name: "Slovak", codes: ["sk"] },
    { name: "Spanish", codes: ["es", "es-419"] },
    { name: "Swedish", codes: ["sv", "sv-SE"] },
    { name: "Thai", codes: ["th", "th-TH"] },
    { name: "Turkish", codes: ["tr"] },
    { name: "Ukrainian", codes: ["uk"] },
    { name: "Vietnamese", codes: ["vi"] },
];

// Helper to structure languages with a single code set for enhanced/base
export const structureSingleCodeLanguages = (codeList: string): LanguageEntry[] => {
    // Split the input string by spaces or commas, then map
    const entries = codeList.match(/([a-z]{2}(?:-[A-Z0-9]{2,5})?)\s*(\([a-z]{2}(?:-[A-Z]{2,5})?(?:\s*\+\s*[a-z]{2}(?:-[A-Z]{2,5})?)*\))?/g) || [];

    const languages: LanguageEntry[] = [
        { name: "Danish", codes: ["da"] },
        { name: "Dutch", codes: ["nl"] },
        { name: "English", codes: ["en", "en-US"] },
        { name: "Flemish", codes: ["nl"] },
        { name: "French", codes: ["fr"] },
        { name: "German", codes: ["de"] },
        { name: "Hindi", codes: ["hi"] },
        { name: "Italian", codes: ["it"] },
        { name: "Japanese", codes: ["ja"] },
        { name: "Korean", codes: ["ko"] },
        { name: "Norwegian", codes: ["no"] },
        { name: "Polish", codes: ["pl"] },
        { name: "Portuguese", codes: ["pt", "pt-BR", "pt-PT"] },
        { name: "Spanish", codes: ["es", "es-419", "es-LATAM"] },
        { name: "Swedish", codes: ["sv"] },
        { name: "Tamasheq", codes: ["taq"] },
        { name: "Tamil", codes: ["ta"] },
    ];

    // Merge or refine based on your specific provided lists if they differ from the default
    // For 'enhanced' and 'base', I'll use a manually structured list as the string parsing is complex and error-prone.
    return languages;
};

// --- NOVA-3 LANGUAGE DATA (Initial list) ---
export const NOVA_3_LANGUAGES: LanguageEntry[] = [
    {
        name: "Multilingual",
        codes: ["multi"],
        description: "(English, Spanish, French, German, Hindi, Russian, Portuguese, Japanese, Italian, and Dutch)",
    },
    { name: "English", codes: ["en", "en-US", "en-AU", "en-GB", "en-IN", "en-NZ"] },
    { name: "German", codes: ["de"] },
    { name: "Dutch", codes: ["nl"] },
    { name: "Swedish", codes: ["sv", "sv-SE"] },
    { name: "Danish", codes: ["da", "da-DK"] },
    { name: "Spanish", codes: ["es", "es-419"] },
    { name: "French", codes: ["fr", "fr-CA"] },
    { name: "Portuguese", codes: ["pt", "pt-BR", "pt-PT"] },
    { name: "Italian", codes: ["it"] },
    { name: "Turkish", codes: ["tr"] },
    { name: "Norwegian", codes: ["no"] },
    { name: "Indonesian", codes: ["id"] },
];

// --- ENHANCED/BASE LANGUAGE DATA (Structured based on your lists) ---
export const ENHANCED_LANGUAGES: LanguageEntry[] = [
    { name: "Danish", codes: ["da"] },
    { name: "Dutch", codes: ["nl"] },
    { name: "English", codes: ["en", "en-US"] },
    { name: "Flemish", codes: ["nl"] },
    { name: "French", codes: ["fr"] },
    { name: "German", codes: ["de"] },
    { name: "Hindi", codes: ["hi"] },
    { name: "Italian", codes: ["it"] },
    { name: "Japanese", codes: ["ja"] },
    { name: "Korean", codes: ["ko"] },
    { name: "Norwegian", codes: ["no"] },
    { name: "Polish", codes: ["pl"] },
    { name: "Portuguese", codes: ["pt", "pt-BR", "pt-PT"] },
    { name: "Spanish", codes: ["es", "es-419", "es-LATAM"] },
    { name: "Swedish", codes: ["sv"] },
    { name: "Tamasheq", codes: ["taq"] },
    { name: "Tamil", codes: ["ta"] },
];

export const BASE_LANGUAGES: LanguageEntry[] = [
    { name: "Chinese", codes: ["zh", "zh-CN", "zh-TW"] },
    { name: "Danish", codes: ["da"] },
    { name: "Dutch", codes: ["nl"] },
    { name: "English", codes: ["en", "en-US"] },
    { name: "Flemish", codes: ["nl"] },
    { name: "French", codes: ["fr", "fr-CA"] },
    { name: "German", codes: ["de"] },
    { name: "Hindi", codes: ["hi", "hi-Latn"] },
    { name: "Indonesian", codes: ["id"] },
    { name: "Italian", codes: ["it"] },
    { name: "Japanese", codes: ["ja"] },
    { name: "Korean", codes: ["ko"] },
    { name: "Norwegian", codes: ["no"] },
    { name: "Polish", codes: ["pl"] },
    { name: "Portuguese", codes: ["pt", "pt-BR", "pt-PT"] },
    { name: "Russian", codes: ["ru"] },
    { name: "Spanish", codes: ["es", "es-419", "es-LATAM"] },
    { name: "Swedish", codes: ["sv"] },
    { name: "Tamasheq", codes: ["taq"] },
    { name: "Turkish", codes: ["tr"] },
    { name: "Ukrainian", codes: ["uk"] },
];


// --- CENTRAL MODEL DETAILS MAPPING (NEW STRUCTURE) ---
export const ALL_MODEL_DETAILS: Record<string, {
    description: string;
    languages: LanguageEntry[];
}> = {
    // Nova Models
    "nova-3": {
        description: "Our highest performing model. Recommended for most use cases, especially audio with multiple languages, background noise, crosstalk and far field audio.",
        languages: NOVA_3_LANGUAGES,
    },
    "nova-2": {
        description: "Recommended for use with non-English transcription.",
        languages: NOVA_2_LANGUAGES,
    },
    "enhanced": {
        description: "Recommended for lower word error rates than Base, high accuracy timestamps, and use cases that require keyword boosting.",
        languages: ENHANCED_LANGUAGES,
    },
    "base": {
        description: "Recommended for large transcription volumes and high accuracy timestamps.",
        languages: BASE_LANGUAGES,
    },
    // Whisper Models (All share the same language list)
    "whisper-large": {
        description: "A version of the Whisper model with a large parameter count, offering high accuracy.",
        languages: WHISPER_LANGUAGES,
    },
    "whisper-medium": {
        description: "A version of the Whisper model with a medium parameter count, balancing speed and accuracy.",
        languages: WHISPER_LANGUAGES,
    },
    "whisper-small": {
        description: "A version of the Whisper model with a small parameter count, offering faster processing.",
        languages: WHISPER_LANGUAGES,
    },
    "whisper-tiny": {
        description: "A version of the Whisper model with the smallest parameter count, offering the fastest processing.",
        languages: WHISPER_LANGUAGES,
    },
    "whisper-base": {
        description: "The base version of the Whisper model.",
        languages: WHISPER_LANGUAGES,
    },
};