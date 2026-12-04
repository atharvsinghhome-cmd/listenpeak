# README.md - ListenPeak

> Your personal music identity. Curated collections, listening history, and musical memories.

![ListenPeak](https://img.shields.io/badge/ListenPeak-v1.0.0-00d4aa)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)
![Drizzle](https://img.shields.io/badge/Drizzle-ORM-orange)

## Overview

ListenPeak is a personal music showcase website — not a social network, not a streaming service. It's your curated musical identity on the web:

- **Now Playing** - Live playback status with manual override
- **Listening History** - Complete chronological history with search/filters
- **Statistics** - Beautiful charts and insights
- **Music Diary** - Write reviews, document memories, attach music
- **Collections** - Curate themed playlists (THE ROCK ARCHIVE included)
- **Admin Dashboard** - Full management of music, accounts, diary, collections

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5 (strict mode)
- **Styling**: Tailwind CSS 3 + Framer Motion
- **Database**: PostgreSQL (Supabase) + Drizzle ORM
- **Auth**: NextAuth.js v5 (credentials + OAuth)
- **Storage**: Supabase Storage
- **Testing**: Vitest + Playwright
- **Deployment**: Vercel

## Quick Start

### Prerequisites
- Node.js 18+
- Supabase account
- Spotify/Last.fm developer accounts (optional)

### Installation

```bash
# Clone and install
git clone https://github.com/yourusername/listenpeak.git
cd listenpeak
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Database setup
npm run db:generate
npm run db:push
npm run db:seed

# Start development
npm run dev
```

Visit `http://localhost:3000` for the public site, `http://localhost:3000/admin/login` for admin.

### Demo Credentials
- Email: `admin@listenpeak.local`
- Password: `changeme123`

## Project Structure

```
listenpeak/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (public routes)     # /, /now-playing, /history, /statistics, /diary, /collections, /about
│   │   ├── admin/              # Admin dashboard pages
│   │   ├── api/                # API routes
│   │   ├── layout.tsx          # Root layout
│   │   └── globals.css         # Global styles + design system
│   ├── components/             # React components
│   │   ├── home/               # Homepage sections
│   │   ├── now-playing/        # Now playing widget
│   │   ├── history/            # History table/grid
│   │   ├── statistics/         # Charts & metrics
│   │   ├── diary/              # Diary list & entry
│   │   ├── collections/        # Collections grid & detail
│   │   ├── about/              # About page
│   │   ├── admin/              # Admin dashboard components
│   │   └── upload/             # Image upload components
│   ├── lib/                    # Core libraries
│   │   ├── db/                 # Drizzle schema & client
│   │   ├── providers/          # Music provider adapters
│   │   ├── sync/               # Sync job infrastructure
│   │   ├── auth.ts             # NextAuth configuration
│   │   └── utils.ts            # Utility functions
│   ├── middleware.ts           # Route protection
│   └── styles/                 # Additional styles
├── scripts/                    # Database scripts
├── tests/                      # Test files
├── drizzle.config.ts           # Drizzle configuration
├── next.config.js              # Next.js configuration
├── tailwind.config.ts          # Tailwind + design system
├── vitest.config.ts            # Vitest configuration
├── playwright.config.ts        # Playwright configuration
└── package.json
```

## Features

### Public Website
- **Hero Section** - Animated gradient background, CTAs
- **Profile Intro** - Avatar, bio, stats, top genres/artists
- **Now Playing** - Live progress, artwork, manual override
- **Recently Played** - Grid/list with search, filters, pagination
- **Top Artists/Albums** - Visual cards with play counts
- **Statistics Preview** - Weekly activity, genre distribution
- **Latest Diary Entries** - Markdown rendering, music attachments
- **Featured Collections** - Grid with play buttons

### Admin Dashboard
- **Dashboard** - Stats, now playing, provider status, activity, sync
- **Music** - Track CRUD, search, filters, bulk actions
- **Accounts** - 8 provider connections with OAuth guide
- **Diary** - Entry management, markdown, publishing
- **Collections** - Grid/list, track management, featured
- **Statistics** - Full analytics with Recharts
- **Settings** - 8 tabs: Profile, Appearance, Navigation, Publishing, Providers, Now Playing, Privacy, Advanced

### Provider Integrations
| Provider | Status | Features |
|----------|--------|----------|
| Spotify | ✅ Complete | Now playing, recent, sync, previews |
| Last.fm | ✅ Complete | Recent tracks, scrobble history, sync |
| Apple Music | 🔧 Skeleton | JWT dev token needed |
| YouTube Music | 🔧 Skeleton | YouTube Data API v3 |
| SoundCloud | 🔧 Skeleton | User endpoints needed |
| Deezer | 🔧 Skeleton | User auth needed |
| TIDAL | 🔧 Placeholder | - |
| ListenBrainz | 🔧 Skeleton | OAuth needed |

### Image Uploads
- **Drag & drop** with preview
- **Progress tracking** with animated rings
- **Multi-file** with drag-to-reorder
- **Supabase Storage** with 4 buckets
- **Private/public** access control

### Design System
- **Liquid Glassmorphism** - 25% blur, saturated backdrop
- **Colors** - Near-black bg, teal accent, amber artist
- **Typography** - Inter, Space Grotesk, JetBrains Mono
- **Animations** - Framer Motion spring easing
- **Responsive** - Mobile-first, all breakpoints
- **Accessibility** - ARIA, focus management, reduced motion

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run type-check   # TypeScript check
npm run db:generate  # Generate Drizzle migrations
npm run db:push      # Push schema to database
npm run db:studio    # Open Drizzle Studio
npm run db:seed      # Seed ROCK ARCHIVE (100 tracks)
npm run test         # Unit tests (Vitest)
npm run test:e2e     # E2E tests (Playwright)
```

## Environment Variables

See `.env.example` for all required variables. Key ones:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Supabase PostgreSQL |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role |
| `NEXTAUTH_SECRET` | Yes | `openssl rand -base64 32` |
| `SPOTIFY_CLIENT_ID` | For Spotify | Spotify Dashboard |
| `LASTFM_API_KEY` | For Last.fm | Last.fm API |

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import in Vercel
3. Add all environment variables
4. Deploy
5. Run migrations on Supabase

### Manual
```bash
npm run build
npm run start
```

## Documentation

- `ARCHITECTURE.md` - System architecture & data flow
- `INTEGRATIONS.md` - Provider integration details
- `PROGRESS.md` - Development progress tracking
- `CHANGELOG.md` - Version history
- `HANDOFF.md` - Development handoff guide
- `PROGRESS.md` - Current sprint status

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit PR

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- **THE ROCK ARCHIVE** - 100 curated tracks spanning decades
- **Supabase** - Backend infrastructure
- **Vercel** - Deployment platform
- **NextAuth.js** - Authentication
- **Drizzle ORM** - Type-safe database
- **Framer Motion** - Animations
- **Recharts** - Data visualization

---

**Not a social network. Just your music, your way.**

Built with ❤️ for music lovers.