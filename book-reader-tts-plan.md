# Book Reader with Intelligent TTS Streaming Plan

## Overview

Create a book reading page with paginated text display and intelligent text-to-speech using Deepgram with a 20-second chunking strategy and Redis caching.

## Core Features

### 1. Book Reading Page

- [ ] Create `/library/book/[id]` page
- [ ] Display extracted content with pagination
- [ ] Clickable text sections to start playback from any point
- [ ] Audio player controls (play/pause, progress, speed)
- [ ] Visual highlight of currently playing text

### 2. Intelligent TTS Chunking (20-Second Rule)

- [ ] Split text into ~20 second audio chunks
- [ ] Pre-fetch next chunk when user reaches 15 seconds
- [ ] Seamless audio transition between chunks
- [ ] Calculate chunk boundaries based on sentences/paragraphs

### 3. Redis Caching (Upstash)

- [ ] Cache user's reading position per book
- [ ] Cache generated audio chunks (avoid regenerating)
- [ ] Store playback progress for resume functionality
- [ ] TTL-based cache expiration

### 4. Click-to-Play Feature

- [ ] Click any text section to start playback from there
- [ ] Calculate which chunk contains clicked text
- [ ] Generate audio from that point forward
- [ ] Continue with 20-sec chunking from clicked position

## Technical Architecture

### Text Chunking Strategy

```
Full Text → Split by sentences → Group into ~20sec chunks
                                 (estimate: ~50 words = 20 sec at 150 WPM)

Chunk 1: sentences 1-5 (~50 words)
Chunk 2: sentences 6-10 (~50 words)
...
```

### Audio Generation Flow

```
User clicks Play/Text
       ↓
Check Redis cache for chunk audio
       ↓
   [Cached?]
    Yes → Return cached audio
    No  → Generate via Deepgram TTS → Cache → Return
       ↓
Play chunk 1 (0-20 sec)
       ↓
At 15 sec mark → Pre-fetch chunk 2
       ↓
At 20 sec → Seamlessly play chunk 2
       ↓
Repeat...
```

### Redis Cache Structure

```
book:{bookId}:position:{userId} → { chunkIndex, secondsInChunk }
book:{bookId}:chunk:{chunkIndex} → { audioUrl, text, startWord, endWord }
```

## Files to Create

### New Files

- `app/(main)/library/book/[id]/page.tsx` - Book reader page
- `components/book-reader.tsx` - Main reader component
- `components/audio-controller.tsx` - TTS audio controller
- `components/text-display.tsx` - Paginated text with click-to-play
- `lib/text-chunker.ts` - Split text into TTS chunks
- `lib/tts-service.ts` - Deepgram TTS with caching
- `lib/redis.ts` - Upstash Redis client
- `app/api/books/[id]/tts/route.ts` - TTS generation endpoint
- `app/api/books/[id]/position/route.ts` - Save/get reading position
- `hooks/use-tts-player.ts` - TTS playback hook

### Modified Files

- `components/library-content.tsx` - Link to book reader page

## API Endpoints

### GET /api/books/[id]/tts?chunkIndex=0

Returns audio for specific chunk (generates or returns cached)

### POST /api/books/[id]/position

Save current reading position

### GET /api/books/[id]/position

Get saved reading position

## Implementation Order

1. Setup Redis client
2. Create text chunker utility
3. Create TTS service with caching
4. Build book reader page
5. Implement audio controller with pre-fetching
6. Add click-to-play functionality
7. Add position persistence
8. Polish UI/UX

## Success Criteria

- ✅ Book content displayed with pagination
- ✅ Click any text to start playback from that point
- ✅ 20-second audio chunks with 15-second pre-fetch
- ✅ Seamless audio transitions
- ✅ Reading position cached in Redis
- ✅ Audio chunks cached to avoid regeneration
- ✅ Resume from last position on page load
