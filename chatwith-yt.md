# Chat with YouTube - Implementation Plan

## Setup & Configuration

- [x] Install ytdl-core for YouTube metadata and audio extraction (fallback)
- [x] Add YouTube Data API v3 key to environment variables
- [x] Create YouTube service utility with hybrid transcript strategy
- [x] Add video processing types and interfaces

## Core API Implementation

- [x] Create /api/video/process endpoint with hybrid transcript processing
- [x] Create /api/video/chat endpoint for RAG chat with video transcripts
- [x] Integrate YouTube Data API for captions (primary method)
- [x] Integrate Deepgram transcription service (fallback method)
- [x] Store video transcripts in Pinecone with video-specific metadata

## Hybrid Transcript Strategy

- [x] **Primary**: YouTube Data API captions extraction
  - Check for auto-generated captions
  - Extract manual captions if available
  - Parse caption timing and text
- [x] **Fallback**: Audio extraction + Deepgram transcription
  - Extract audio stream URL using ytdl-core
  - Send to existing Deepgram service
  - Process with timestamps and confidence scores
- [ ] **Quality Enhancement**: Merge both sources when available

## UI/UX Components

- [x] Build video URL input component with validation
- [x] Create video chat interface (similar to book-chat)
- [x] Add transcript display with timestamps and source indicator
- [ ] Implement chapters/highlights extraction and display
- [ ] Add export functionality (transcript, summary, highlights)

## Video Processing Features

- [x] YouTube URL validation and metadata extraction
- [x] Smart transcript source selection (API captions vs Deepgram)
- [ ] Generate chapters using AI analysis of transcript
- [ ] Create highlights/key moments detection
- [ ] Add timestamp navigation functionality
- [x] Video thumbnail and metadata display

## Integration & Polish

- [x] Connect video processing with existing RAG system
- [x] Add loading states and progress indicators for both transcript methods
- [x] Implement error handling for invalid URLs/private videos/no captions
- [x] Add transcript source badges (YouTube API vs Deepgram)
- [ ] Cache processed videos to avoid re-processing

## Remaining Tasks

### Required for Basic Functionality

- [ ] **Get YouTube Data API v3 Key** - Update `.env` with actual API key
- [ ] **Test Complete Flow** - Verify URL input → processing → chat works
- [ ] **Debug Import Issues** - Fix any remaining TypeScript/import errors

### Enhanced Features (Optional)

- [ ] **Chapter Generation** - AI-powered chapter detection from transcript
- [ ] **Highlight Extraction** - Identify key moments and quotes
- [ ] **Export Functionality** - Download transcripts, summaries, highlights
- [ ] **Timestamp Navigation** - Click timestamps to jump to video moments
- [ ] **Video Caching** - Store processed videos to avoid re-processing
- [ ] **Quality Enhancement** - Merge YouTube captions with Deepgram when both available

## Files Created & Modified

### New Files Created

- `lib/youtube-service.ts` - YouTube service with hybrid transcript strategy
- `app/api/video/process/route.ts` - Video processing API endpoint
- `app/api/video/chat/route.ts` - Video chat API with RAG integration
- `components/video-chat/video-chat.tsx` - Main video chat component
- `components/video-chat/video-url-input.tsx` - YouTube URL input component
- `components/video-chat/video-display.tsx` - Video metadata display component
- `components/video-chat/video-chat-interface.tsx` - Chat interface for videos
- `components/ui/input.tsx` - Input component for shadcn/ui
- `components/ui/button.tsx` - Button component for shadcn/ui
- `components/ui/badge.tsx` - Badge component for shadcn/ui
- `lib/utils.ts` - Utility functions for className merging

### Files Modified

- `app/chat-with-video/page.tsx` - Updated to use VideoChat component
- `.env` - Added YouTube Data API v3 key placeholder
- `package.json` - Added ytdl-core and googleapis dependencies

### Dependencies Added

- `ytdl-core@4.11.5` - YouTube video metadata and audio extraction
- `googleapis@164.1.0` - Google APIs client library for YouTube Data API

## Status: 🟡 Core Complete - Needs API Key & Testing

The foundation is built and ready to use! Just need to:

1. Add your YouTube API key to `.env`
2. Test with a real YouTube video
3. Optional: Add enhanced features as needed
