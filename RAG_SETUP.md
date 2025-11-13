# RAG Setup Guide

This guide will help you set up the Vercel AI SDK-based RAG (Retrieval-Augmented Generation) system for the book reader feature.

## Prerequisites

1. **Google AI API Key**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Upstash Vector Database**: Create at [Upstash Console](https://console.upstash.com/)

## Environment Variables

Add these to your `.env` file:

```env
# Google AI (for embeddings and chat)
GOOGLE_AI_API_KEY="your-google-ai-api-key"

# Upstash Vector (for RAG/embeddings storage)
UPSTASH_VECTOR_REST_URL="your-upstash-vector-rest-url"
UPSTASH_VECTOR_REST_TOKEN="your-upstash-vector-rest-token"
```

## Setup Steps

### 1. Google AI API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the API key and add it to your `.env` file

### 2. Upstash Vector Database

1. Go to [Upstash Console](https://console.upstash.com/)
2. Create a new Vector Database
3. **IMPORTANT**: Choose these settings:
   - **Name**: `book-reader-vectors`
   - **Region**: Choose closest to your users
   - **Dimension**: `768` (for gemini-embedding-001 with outputDimensionality: 768)
   - **Metric**: `cosine`
4. Copy the REST URL and Token from the database details
5. Add them to your `.env` file

### 3. Test the Setup

Run the test script to verify everything works:

```bash
node scripts/test-vercel-ai-rag.js
```

## How It Works

### Document Upload Process

1. **File Processing**: PDF/TXT files are processed and text is extracted
2. **Text Splitting**: Custom recursive text splitter splits text into chunks
3. **Embedding Generation**: Google's `gemini-embedding-001` model creates 768-dimensional vector embeddings
4. **Vector Storage**: Embeddings are stored in Upstash Vector with metadata

### Chat/Query Process

1. **Query Embedding**: User's question is converted to a 768-dimensional vector embedding
2. **Similarity Search**: Upstash Vector finds the most relevant document chunks
3. **Context Assembly**: Relevant chunks are combined into context
4. **Response Generation**: Google's Gemini model generates a response using the context

### Features

- **Smart Chunking**: Custom text splitter with sentence boundary detection
- **Batch Processing**: Uses `embedMany` for efficient bulk embedding generation
- **Metadata Tracking**: Stores document title, chunk index, and timestamps
- **Fallback System**: Falls back to simple text search if vector search fails
- **Context Indicators**: Chat UI shows whether RAG or fallback was used
- **Score Thresholding**: Can filter results by similarity score

## API Endpoints

- `POST /api/book-reader/upload` - Upload and process documents
- `POST /api/book-reader/chat` - Chat with RAG-enhanced responses

## File Structure

```
lib/
├── vercel-ai-rag.ts             # Vercel AI SDK RAG utilities

app/api/book-reader/
├── upload/route.ts               # Document upload and processing
├── chat/route.ts                 # Chat with RAG integration

components/book-reader/
├── book-chat.tsx                 # Enhanced chat UI with context indicators
├── book-upload.tsx               # Document upload component

scripts/
├── test-vercel-ai-rag.js         # Test full RAG functionality
```

## Troubleshooting

### Common Issues

1. **"Invalid vector dimension" error**:

   - Make sure your Upstash Vector database is configured for **768 dimensions**
   - The `gemini-embedding-001` model produces 768-dimensional vectors

2. **No vector results found**:

   - Make sure documents were uploaded successfully
   - Check the console logs for embedding generation errors

3. **Chat not using RAG**:
   - Look for the green "RAG" indicator in chat messages
   - Yellow "Fallback" means vector search failed

### Debug Logs

The system includes comprehensive logging:

- Document upload progress
- Embedding generation status
- Vector storage confirmation
- Search result counts
- Context retrieval details

Check your browser console and server logs for detailed information.
