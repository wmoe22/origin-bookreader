import { createClient } from '@deepgram/sdk';

const deepgram = createClient(process.env.DEEPGRAM_API_KEY || '');

export async function calculateSpeechDuration(text: string): Promise<number> {
    try {
        // Use Deepgram's TTS to get accurate duration
        // We'll use a small sample to estimate, then extrapolate
        const sampleText = text.slice(0, 1000); // First 1000 chars

        const response = await deepgram.speak.request(
            { text: sampleText },
            {
                model: 'aura-asteria-en',
                encoding: 'linear16',
                container: 'wav',
            }
        );

        // Get audio metadata
        const stream = await response.getStream();
        if (!stream) {
            throw new Error('No audio stream received');
        }

        // Calculate duration based on sample
        const chunks: Buffer[] = [];
        const reader = stream.getReader();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(Buffer.from(value));
        }

        const audioBuffer = Buffer.concat(chunks);
        const sampleDuration = calculateWavDuration(audioBuffer);

        // Extrapolate for full text
        const ratio = text.length / sampleText.length;
        const totalDurationSeconds = sampleDuration * ratio;
        const totalMinutes = Math.ceil(totalDurationSeconds / 60);

        return totalMinutes;
    } catch (error) {
        console.error('Deepgram TTS error:', error);
        // Fallback to word-based calculation
        return calculateDurationByWords(text);
    }
}

function calculateWavDuration(buffer: Buffer): number {
    // WAV file format: bytes 28-31 contain byte rate
    const byteRate = buffer.readUInt32LE(28);
    const dataSize = buffer.length - 44; // Subtract WAV header
    return dataSize / byteRate;
}

function calculateDurationByWords(text: string): number {
    const words = text.split(/\s+/).filter(word => word.length > 0).length;
    const wordsPerMinute = 150; // Average speaking rate
    return Math.ceil(words / wordsPerMinute);
}
