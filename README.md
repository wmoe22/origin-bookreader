# VoiceScript - AI Transcription Service

A modern transcription website built with Next.js, featuring a credit-based system where users can earn credits by watching ads instead of paying subscriptions.

## Features

- 🎤 **Audio/Video Transcription** - Upload and transcribe audio/video files
- 💳 **Credit System** - Earn credits by watching ads (3 free daily credits)
- 🔐 **Authentication** - Secure user authentication with Supabase
- 📊 **Dashboard** - Track transcriptions and credit usage
- 📱 **Mobile-First** - Responsive design optimized for mobile devices
- ⚡ **Real-time Updates** - Live transcription status updates

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **UI**: shadcn/ui components with Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication & Storage**: Supabase
- **State Management**: Zustand
- **Package Manager**: Bun
- **Fonts**: Geist Sans & Geist Mono

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- PostgreSQL database
- Supabase account

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd voicescript
```

2. Install dependencies:

```bash
bun install
```

3. Set up environment variables:

```bash
cp .env.local.example .env.local
```

Fill in your environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL="postgresql://username:password@localhost:5432/voicescript"
```

4. Set up the database:

```bash
bunx prisma migrate dev
bunx prisma generate
```

5. Run the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   └── page.tsx          # Home page
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── header.tsx        # Navigation header
│   ├── hero.tsx          # Landing page hero
│   ├── auth-modal.tsx    # Authentication modal
│   └── upload-section.tsx # File upload component
├── lib/                   # Utility libraries
│   ├── auth.ts           # Authentication helpers
│   ├── prisma.ts         # Prisma client
│   ├── supabase.ts       # Supabase client
│   └── utils.ts          # General utilities
├── store/                 # Zustand stores
│   ├── auth-store.ts     # Authentication state
│   ├── credits-store.ts  # Credits management
│   └── transcription-store.ts # Transcription state
└── prisma/               # Database schema
    └── schema.prisma     # Prisma schema
```

## Features Implementation

### Credit System

- Users get 3 free credits daily
- Credits reset automatically each day
- Additional credits can be earned by watching ads
- Credit usage is tracked per transcription

### Authentication

- Email/password authentication via Supabase
- Automatic user creation in database
- Session management with real-time updates

### File Upload & Transcription

- Drag & drop file upload interface
- Support for audio (MP3, WAV, M4A, OGG) and video (MP4, MOV, AVI, MKV) formats
- File storage in Supabase Storage
- Real-time transcription status updates

### Dashboard

- View all transcriptions with status
- Copy transcription text to clipboard
- Download transcription results
- Credit usage overview

## API Routes

- `GET /api/users/[id]/credits` - Get user credit information
- `POST /api/transcriptions` - Create new transcription
- `GET /api/transcriptions` - Get user transcriptions

## Database Schema

The application uses PostgreSQL with Prisma ORM:

- **Users**: Store user information and credit balances
- **Transcriptions**: Track uploaded files and transcription results

## Deployment

1. Set up a PostgreSQL database (recommended: Supabase, Railway, or Vercel Postgres)
2. Configure Supabase project with authentication and storage
3. Deploy to Vercel, Netlify, or your preferred platform
4. Run database migrations in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
# Ssscribe
# coin
"# origin-bookreader" 
