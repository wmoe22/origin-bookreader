import axios from 'axios'
import { NextRequest, NextResponse } from 'next/server'

// Helper function to extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
        /^([a-zA-Z0-9_-]{11})$/
    ]

    for (const pattern of patterns) {
        const match = url.match(pattern)
        if (match) {
            return match[1]
        }
    }

    return null
}

// Helper function to get video metadata from YouTube Data API v3
async function getVideoMetadata(videoId: string) {
    try {
        const youtubeApiKey = process.env.YOUTUBE_API_KEY
        if (!youtubeApiKey) {
            throw new Error('YouTube API key not configured')
        }

        const youtubeApiUrl = `https://www.googleapis.com/youtube/v3/videos`
        const params = {
            part: 'snippet,contentDetails,statistics',
            id: videoId,
            key: youtubeApiKey
        }

        console.log('Fetching video metadata from YouTube API...')
        const response = await axios.get(youtubeApiUrl, { params })

        if (!response.data.items || response.data.items.length === 0) {
            throw new Error('Video not found')
        }

        const video = response.data.items[0]
        const snippet = video.snippet
        const contentDetails = video.contentDetails
        const statistics = video.statistics

        // Convert ISO 8601 duration to readable format
        const duration = contentDetails.duration
        const durationMatch = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
        const hours = parseInt(durationMatch?.[1] || '0')
        const minutes = parseInt(durationMatch?.[2] || '0')
        const seconds = parseInt(durationMatch?.[3] || '0')

        const formattedDuration = hours > 0
            ? `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
            : `${minutes}:${seconds.toString().padStart(2, '0')}`

        return {
            title: snippet.title,
            channelTitle: snippet.channelTitle,
            description: snippet.description,
            thumbnail: snippet.thumbnails.maxres?.url || snippet.thumbnails.high?.url || snippet.thumbnails.default?.url,
            duration: formattedDuration,
            publishedAt: snippet.publishedAt,
            viewCount: statistics.viewCount,
            likeCount: statistics.likeCount,
            tags: snippet.tags || []
        }
    } catch (error) {
        console.error('Error fetching video metadata from YouTube API:', error)

        // Fallback to basic metadata
        return {
            title: `Video ${videoId}`,
            channelTitle: 'Unknown Channel',
            description: '',
            thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
            duration: 'Unknown',
            publishedAt: new Date().toISOString(),
            viewCount: '0',
            likeCount: '0',
            tags: []
        }
    }
}

export async function POST(request: NextRequest) {
    try {
        const { url } = await request.json()

        if (!url) {
            return NextResponse.json(
                { error: 'YouTube URL is required' },
                { status: 400 }
            )
        }

        // Extract video ID from URL
        const videoId = extractVideoId(url)
        if (!videoId) {
            return NextResponse.json(
                { error: 'Invalid YouTube URL' },
                { status: 400 }
            )
        }

        console.log('Processing video:', videoId)

        // Make both API calls in parallel for better performance
        console.log('Making parallel API calls to RapidAPI and YouTube Data API...')
        const [transcriptResponse, metadata] = await Promise.all([
            // 1. Fetch transcript using RapidAPI YouTube Transcriptor
            axios.request({
                method: 'GET',
                url: 'https://youtube-transcriptor.p.rapidapi.com/transcript',
                params: {
                    video_id: videoId,
                    lang: 'en'
                },
                headers: {
                    'x-rapidapi-key': process.env.RAPIDAPI_KEY || 'abfff46e62msh26dafa5ba772b8cp16ce3bjsna99497868e69',
                    'x-rapidapi-host': 'youtube-transcriptor.p.rapidapi.com'
                }
            }),
            // 2. Get video metadata from YouTube Data API v3
            getVideoMetadata(videoId)
        ])

        console.log('Both API calls completed successfully')

        if (!transcriptResponse.data || transcriptResponse.data.length === 0) {
            return NextResponse.json(
                { error: 'No transcript available for this video' },
                { status: 404 }
            )
        }

        console.log('Transcript fetched successfully, segments:', transcriptResponse.data.length)

        // Process transcript data
        const transcriptSegments = transcriptResponse.data
        const fullTranscript = transcriptSegments
            .map((segment: any) => segment.text)
            .join(' ')

        // Calculate total duration from segments (fallback if YouTube API doesn't provide it)
        const totalDurationFromTranscript = transcriptSegments.length > 0
            ? Math.max(...transcriptSegments.map((s: any) => s.start + s.duration))
            : 0

        // Generate a unique document ID for this video
        const docId = `video_${videoId}_${Date.now()}`

        // Here you would typically store the transcript in your vector database (Pinecone)
        // For now, we'll just return the processed data

        const videoData = {
            videoId,
            docId,
            metadata: {
                ...metadata,
                // Use YouTube API duration if available, otherwise use transcript duration
                duration: metadata.duration !== 'Unknown' ? metadata.duration :
                    `${Math.floor(totalDurationFromTranscript / 60)}:${Math.floor(totalDurationFromTranscript % 60).toString().padStart(2, '0')}`
            },
            transcript: {
                source: 'rapidapi-transcriptor' as const,
                language: 'en',
                duration: totalDurationFromTranscript,
                segmentCount: transcriptSegments.length,
                fullText: fullTranscript,
                segments: transcriptSegments
            }
        }



        return NextResponse.json(videoData)

    } catch (error) {
        console.error('Error processing video:', error)

        if (axios.isAxiosError(error)) {
            const status = error.response?.status || 500
            const message = error.response?.data?.message || error.message

            return NextResponse.json(
                {
                    error: 'Failed to fetch transcript',
                    details: message,
                    status
                },
                { status }
            )
        }

        return NextResponse.json(
            {
                error: 'Failed to process video',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        )
    }
}