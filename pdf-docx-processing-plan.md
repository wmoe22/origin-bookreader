# PDF/DOCX Content Processing & Speech Duration Calculation Plan

## Overview

Implement automatic content extraction, advanced cleaning, and speech duration calculation for uploaded PDF/DOCX files using pdf-parse, mammoth, and Deepgram TTS API.

## Implementation Plan

### 1. Setup & Dependencies

- [x] Install required packages: `pdf-parse`, `mammoth`
- [x] Create utility functions for text extraction
- [x] Set up Deepgram client configuration
- [x] Add environment variables for Deepgram API key

### 2. Core Text Processing Utilities

- [x] Create `lib/text-extraction.ts` - Extract text from PDF/DOCX files
- [x] Create `lib/text-cleaner.ts` - Advanced text cleaning algorithm
  - Remove headers/footers patterns
  - Clean footnotes and citations
  - Remove page numbers and metadata
  - Normalize whitespace and line breaks
  - Handle special characters and encoding issues
- [x] Create `lib/speech-duration.ts` - Calculate speech duration using Deepgram TTS

### 3. Background Processing Service

- [x] Create `lib/book-processor.ts` - Main processing orchestrator
  - Download file from Supabase storage
  - Extract text content
  - Clean and normalize text
  - Calculate speech duration via Deepgram
  - Update Book record with cleaned content and totalMinutes
- [x] Add error handling and retry logic
- [x] Add processing status tracking

### 4. API Integration

- [x] Update `app/api/books/route.ts` POST endpoint
  - Trigger background processing after book creation
  - Return book immediately (processing happens async)
- [x] Create `app/api/books/[id]/process/route.ts` - Manual reprocessing endpoint
- [x] Create `app/api/books/[id]/status/route.ts` - Check processing status

### 5. Database Schema Updates

- [x] Add `processingStatus` field to Book model (PENDING, PROCESSING, COMPLETED, FAILED)
- [x] Add `processingError` field for error messages
- [x] Add `wordCount` field for statistics
- [x] Run Prisma generation (migration needed)

### 6. UI Updates

- [x] Add processing status indicator in `components/book-card.tsx`
- [x] Show progress/spinner while processing
- [x] Display totalMinutes and wordCount when available
- [x] Add retry button for failed processing
- [x] Update `components/upload-book-dialog.tsx` to show processing will happen automatically

## Technical Details

### Text Cleaning Algorithm (Advanced)

```
1. Extract raw text from file
2. Remove common header/footer patterns (page X of Y, chapter titles at top)
3. Strip footnote markers and reference numbers [1], [2], etc.
4. Remove citation patterns (Author, Year), (Smith et al., 2020)
5. Clean page numbers and section markers
6. Normalize whitespace (multiple spaces, tabs, line breaks)
7. Remove special characters that don't contribute to speech
8. Fix common OCR errors if detected
9. Preserve paragraph structure
10. Return cleaned text
```

### Deepgram TTS Duration Calculation

```
1. Initialize Deepgram client with API key
2. Use Deepgram's TTS API to get audio metadata
3. Extract duration from response
4. Convert to minutes
5. Store in Book.totalMinutes field
```

### Processing Flow

```
User uploads PDF/DOCX
  ↓
File saved to Supabase Storage
  ↓
Book record created in DB (status: PENDING)
  ↓
Background processor triggered
  ↓
Download file from storage
  ↓
Extract text (pdf-parse/mammoth)
  ↓
Clean text (advanced algorithm)
  ↓
Calculate duration (Deepgram TTS)
  ↓
Update Book record (content, totalMinutes, wordCount, status: COMPLETED)
  ↓
User sees processed book with duration
```

## Files to Create/Modify

### New Files

- `lib/text-extraction.ts`
- `lib/text-cleaner.ts`
- `lib/speech-duration.ts`
- `lib/book-processor.ts`
- `app/api/books/[id]/process/route.ts`
- `app/api/books/[id]/status/route.ts`

### Modified Files

- `prisma/schema.prisma` (add processing fields)
- `app/api/books/route.ts` (trigger processing)
- `components/upload-book-dialog.tsx` (show processing status)
- `components/book-card.tsx` (display duration/status)
- `package.json` (add dependencies)

## Environment Variables Needed

```
DEEPGRAM_API_KEY=your_deepgram_api_key
```

## Success Criteria

- ✅ PDF and DOCX files are automatically processed after upload
- ✅ Text is extracted and cleaned with advanced algorithm
- ✅ Speech duration is accurately calculated using Deepgram
- ✅ Cleaned content and duration are stored in database
- ✅ UI shows processing status and final results
- ✅ Error handling for failed processing
- ✅ Manual retry option for failed books
