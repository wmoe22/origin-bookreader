import { createClient } from '@deepgram/sdk'
import ytdl from '@distube/ytdl-core'
import { google } from 'googleapis'

const youtube = google.youtube({
    version: 'v3',
    auth: process.env.YOUTUBE_API_KEY
})

const deepgram = createClient(process.env.DEEPGRAM_API_KEY!)

export interface VideoMetadata {
    id: string
    title: string
    description: string
    duration: string
    thumbnail: string
    channelTitle: string
    publishedAt: string
    viewCount: string
}

export interface TranscriptSegment {
    start: number
    duration: number
    text: string
    confidence?: number
}

export interface VideoTranscript {
    segments: TranscriptSegment[]
    fullText: string
    source: 'youtube-api' | 'deepgram'
    language: string
    duration: number
}

export class YouTubeService {
    static extractVideoId(url: string): string | null {
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
            /^([a-zA-Z0-9_-]{11})$/
        ]

        for (const pattern of patterns) {
            const match = url.match(pattern)
            if (match) return match[1]
        }

        return null
    }

    static async getVideoMetadata(videoId: string): Promise<VideoMetadata | null> {
        try {
            const response = await youtube.videos.list({
                part: ['snippet', 'contentDetails', 'statistics'],
                id: [videoId]
            })

            const video = response.data.items?.[0]
            if (!video) return null

            return {
                id: videoId,
                title: video.snippet?.title || 'Unknown Title',
                description: video.snippet?.description || '',
                duration: video.contentDetails?.duration || '',
                thumbnail: video.snippet?.thumbnails?.maxres?.url ||
                    video.snippet?.thumbnails?.high?.url ||
                    video.snippet?.thumbnails?.medium?.url || '',
                channelTitle: video.snippet?.channelTitle || '',
                publishedAt: video.snippet?.publishedAt || '',
                viewCount: video.statistics?.viewCount || '0'
            }
        } catch (error) {
            console.error('Error fetching video metadata:', error)
            return null
        }
    }

    static async getYouTubeCaptions(videoId: string): Promise<VideoTranscript | null> {
        try {
            // YouTube API caption download requires OAuth2, not just API key
            // Skip this method for now and go straight to Deepgram
            console.log('YouTube caption download requires OAuth2 - skipping to Deepgram')
            return null
        } catch (error) {
            console.error('Error fetching YouTube captions:', error)
            return null
        }
    }

    static parseSRT(srtContent: string): TranscriptSegment[] {
        const segments: TranscriptSegment[] = []
        const blocks = srtContent.trim().split('\n\n')

        for (const block of blocks) {
            const lines = block.split('\n')
            if (lines.length < 3) continue

            const timeMatch = lines[1].match(/(\d{2}):(\d{2}):(\d{2}),(\d{3}) --> (\d{2}):(\d{2}):(\d{2}),(\d{3})/)
            if (!timeMatch) continue

            const startTime = this.timeToSeconds(timeMatch[1], timeMatch[2], timeMatch[3], timeMatch[4])
            const endTime = this.timeToSeconds(timeMatch[5], timeMatch[6], timeMatch[7], timeMatch[8])
            const text = lines.slice(2).join(' ').replace(/<[^>]*>/g, '') // Remove HTML tags

            segments.push({
                start: startTime,
                duration: endTime - startTime,
                text: text.trim()
            })
        }

        return segments
    }

    static timeToSeconds(hours: string, minutes: string, seconds: string, milliseconds: string): number {
        return parseInt(hours) * 3600 +
            parseInt(minutes) * 60 +
            parseInt(seconds) +
            parseInt(milliseconds) / 1000
    }

    static async getDeepgramTranscript(videoId: string): Promise<VideoTranscript | null> {
        try {
            console.log('Using Deepgram transcription for:', videoId)

            // Get video info and audio stream with better error handling
            let info
            try {
                info = await ytdl.getInfo(`https://www.youtube.com/watch?v=${videoId}`)
            } catch (ytdlError) {
                console.error('ytdl-core error:', ytdlError)
                return null
            }

            // Filter for audio-only formats
            const audioFormats = ytdl.filterFormats(info.formats, 'audioonly')

            if (audioFormats.length === 0) {
                console.error('No audio formats available for video:', videoId)
                return null
            }

            // Get the best quality audio format
            const audioFormat = audioFormats.reduce((best, current) => {
                const bestBitrate = parseInt(best.audioBitrate || '0')
                const currentBitrate = parseInt(current.audioBitrate || '0')
                return currentBitrate > bestBitrate ? current : best
            })

            console.log('Selected audio format:', {
                itag: audioFormat.itag,
                container: audioFormat.container,
                audioBitrate: audioFormat.audioBitrate
            })

            // Transcribe with Deepgram using the audio URL
            const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
                { url: audioFormat.url },
                {
                    model: 'nova-2',
                    language: 'en-US',
                    smart_format: true,
                    punctuate: true,
                    utterances: true,
                    diarize: false,
                    paragraphs: true
                }
            )

            if (error) {
                console.error('Deepgram transcription error:', error)
                return null
            }

            if (!result.results) {
                console.error('No transcription results from Deepgram')
                return null
            }

            const utterances = result.results.utterances || []
            const segments: TranscriptSegment[] = utterances.map(utterance => ({
                start: utterance.start,
                duration: utterance.end - utterance.start,
                text: utterance.transcript,
                confidence: utterance.confidence
            }))

            const fullText = result.results.channels?.[0]?.alternatives?.[0]?.transcript || ''

            if (!fullText) {
                console.error('No transcript text received from Deepgram')
                return null
            }

            return {
                segments,
                fullText,
                source: 'deepgram',
                language: 'en',
                duration: result.metadata?.duration || 0
            }
        } catch (error) {
            console.error('Error with Deepgram transcription:', error)
            return null
        }
    }

    static async getVideoTranscript(videoId: string): Promise<VideoTranscript | null> {
        console.log('Getting transcript for video:', videoId)

        // Try YouTube API captions first
        let transcript = await this.getYouTubeCaptions(videoId)

        if (transcript) {
            console.log('✅ Got transcript from YouTube API')
            return transcript
        }

        // Fallback to Deepgram transcription
        console.log('⚠️ No YouTube captions, trying Deepgram...')
        transcript = await this.getDeepgramTranscript(videoId)

        if (transcript) {
            console.log('✅ Got transcript from Deepgram')
            return transcript
        }

        console.log('❌ Failed to get transcript from both sources')
        return null
    }
}