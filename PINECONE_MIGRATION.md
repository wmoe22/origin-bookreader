# Migration from Upstash to Pinecone

## Changes Made

### 1. Updated RAG Helper (`lib/vercel-ai-rag.ts`)

- Replaced `@upstash/vector` with `@pinecone-database/pinecone`
- Updated vector storage format (Pinecone uses `values` instead of `vector`)
- Updated query response handling (Pinecone returns `matches` array)
- Maintained 768-dimensional embeddings with `gemini-embedding-001`

### 2. Updated API Routes

- Fixed function import in `app/api/book-reader/upload/route.ts`
- Chat functionality remains unchanged (uses same interface)

### 3. Environment Variables

Update your `.env` file with:

```
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX_NAME=your_pinecone_index_name_here
```

Remove old Upstash variables:

- `UPSTASH_VECTOR_REST_URL`
- `UPSTASH_VECTOR_REST_TOKEN`

### 4. Pinecone Index Setup

Create a Pinecone index with:

- Dimensions: 768
- Metric: cosine (recommended for text embeddings)
- Pod type: s1.x1 (starter) or p1.x1 (performance)

## Dependencies

- Removed: `@upstash/vector`
- Using: `@pinecone-database/pinecone` (already installed)

## Testing

The migration maintains the same API interface, so existing functionality should work without frontend changes.
