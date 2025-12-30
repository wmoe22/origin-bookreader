# PDF/DOCX Content Processing Implementation

## Overview

Automatic content extraction, advanced text cleaning, and speech duration calculation for uploaded PDF/DOCX files.

## Features Implemented

### 1. Text Extraction

- PDF files using `pdf-parse`
- DOCX files using `mammoth`
- TXT files (direct UTF-8 reading)

### 2. Advanced Text Cleaning

- Removes headers/footers, page numbers
- Strips footnotes and citations
- Cleans special characters
- Normalizes whitespace
- Preserves paragraph structure

### 3. Speech Duration Calculation

- Uses Deepgram TTS API for accurate duration
- Fallback to word-based calculation (150 WPM)
- Stores duration in minutes

### 4. Background Processing

- Automatic processing after file upload
- Status tracking (PENDING → PROCESSING → COMPLETED/FAILED)
- Error handling with retry capability

### 5. Database Schema

New fields added to Book model:

- `processingStatus`: PENDING | PROCESSING | COMPLETED | FAILED
- `processingError`: Error message if failed
- `wordCount`: Total word count

### 6. API Endpoints

- `POST /api/books` - Creates book and triggers processing
- `POST /api/books/[id]/process` - Manual reprocessing
- `GET /api/books/[id]/status` - Check processing status

### 7. UI Updates

- Processing status indicators in book cards
- Word count and duration display
- Retry button for failed processing
- Real-time status updates

## Setup

1. Add Deepgram API key to `.env`:

```
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

2. Run Prisma migration:

```bash
bunx prisma migrate dev --name add_processing_fields
bunx prisma generate
```

## Usage

1. Upload a PDF or DOCX file through the upload dialog
2. File is saved to Supabase Storage
3. Book record is created with status PENDING
4. Background processor automatically:
   - Downloads file
   - Extracts text
   - Cleans content
   - Calculates duration via Deepgram
   - Updates book with results
5. UI shows processing status and final results

## Files Created

- `lib/text-extraction.ts` - Text extraction utilities
- `lib/text-cleaner.ts` - Advanced cleaning algorithm
- `lib/speech-duration.ts` - Deepgram TTS integration
- `lib/book-processor.ts` - Main processing orchestrator
- `app/api/books/[id]/process/route.ts` - Manual processing endpoint
- `app/api/books/[id]/status/route.ts` - Status check endpoint

## Files Modified

- `prisma/schema.prisma` - Added processing fields
- `app/api/books/route.ts` - Triggers processing
- `components/book-card.tsx` - Shows status/stats
- `components/library-content.tsx` - Displays processing info
- `components/upload-book-dialog.tsx` - User guidance
- `.env.example` - Added Deepgram key

## Error Handling

- Failed processing updates status to FAILED
- Error message stored in `processingError`
- Retry button available in UI
- Fallback to word-based calculation if Deepgram fails

## Next Steps

1. Add Deepgram API key to your `.env` file
2. Run database migration
3. Test with sample PDF/DOCX files
4. Monitor processing in the library view
