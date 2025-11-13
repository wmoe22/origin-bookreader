Implementation Plan
Setup & Dependencies
[x] Install CSV/Excel parsing libraries (papaparse, xlsx)
[x] Install Recharts for visualizations
[x] Add data processing utilities
[x] Update Prisma schema for dataset storage

Database Schema
[x] Create Dataset model for temporary storage
[x] Create DatasetColumn model for column metadata
[x] Add database migrations

Core Data Processing
[x] Create server-side CSV parser with papaparse
[x] Create server-side Excel parser with xlsx
[x] Build data validation and type inference
[x] Add column statistics generation (min, max, avg, etc.)

API Routes
[x] Create /api/data-chat/upload for file processing
[x] Create /api/data-chat/analyze for AI analysis
[x] Create /api/data-chat/chart for chart data generation
[ ] Add dataset cleanup/expiry logic

UI Components
[x] Build file upload component with drag-and-drop
[x] Create data preview table component
[x] Build chart display component using Recharts
[x] Design analysis request interface
[x] Create chat interface for data questions

AI Integration
[x] Build custom analysis prompt system
[x] Integrate with existing AI infrastructure
[x] Add chart generation logic based on data types
[x] Create analysis result formatting

Main Page Implementation
[x] Create responsive layout with data preview + chat
[x] Add file upload area
[x] Implement real-time chart updates
[ ] Add export functionality for insights

Testing & Polish
[ ] Test with various CSV/Excel formats
[ ] Optimize for large datasets (pagination, streaming)
[ ] Add error handling for malformed data
[ ] Implement loading states and progress indicators

## Files Created/Modified

### Database Schema

- `prisma/schema.prisma` - Added Dataset, DatasetColumn, DatasetRow, DatasetCell models

### Core Libraries

- `lib/data-processor.ts` - CSV/Excel processing, type inference, statistics generation

### API Routes

- `app/api/data-chat/upload/route.ts` - File upload and processing endpoint
- `app/api/data-chat/analyze/route.ts` - AI analysis endpoint with streaming
- `app/api/data-chat/chart/route.ts` - Chart data generation endpoint

### UI Components

- `components/data-chat/file-upload.tsx` - Drag & drop file upload with validation
- `components/data-chat/data-preview.tsx` - Dataset overview and sample data display
- `components/data-chat/chart-display.tsx` - Interactive chart generation with Recharts
- `components/data-chat/analysis-chat.tsx` - AI-powered chat interface for data analysis

### Main Page

- `app/data-chat/page.tsx` - Complete data chat application with tabbed interface

### Features Implemented

- Server-side file processing (CSV & Excel)
- Automatic data type inference and statistics
- Interactive chart generation (bar, line, scatter, pie)
- AI-powered data analysis with custom prompts
- Streaming chat responses
- Responsive design with clean layout
- Error handling and loading states
