# LISTEN PEAK

Your personal music identity on the web.

## What is LISTEN PEAK?

LISTEN PEAK is a personal music website that shows the public what you're listening to across your connected music platforms. It combines live listening presence, multi-platform connections, a permanent music catalogue, and a community recommendation system into one beautifully designed digital experience.

## Core Features

### Live Listening Presence
- See what you're currently listening to in real-time
- Automatic updates when your music changes
- Progress bar and listening status
- Last.fm-style "now playing" experience

### Multi-Platform Connections
Connect multiple music platforms simultaneously:
- Spotify
- Apple Music
- YouTube Music
- SoundCloud
- Deezer
- TIDAL

### Music Recommendations
- Visitors can recommend songs to you
- Permanent database (not temporary)
- Status tracking: PENDING → APPROVED → LISTENED
- Approve or decline recommendations
- Rate and add feedback to recommendations

### Personal Listened Collection
- Permanent archive of songs you've listened to
- Ratings and personal feedback
- Favourite tracks system
- Custom captions for songs

### Song Captions
- Custom captions you write for songs
- Random rotating captions for uncatalogued tracks
- Favourite song personality management
- Sarcastic, playful tone reflecting the website's identity

### Music Statistics
- Most played songs and artists
- Favourite albums
- Listening time tracking
- Daily/weekly/monthly activity
- Platform usage distribution

### Custom Background
- Your custom background image defines the visual identity
- Dark overlay for readable text
- Adjustable overlay opacity
- Consistent across all pages

### Admin Panel
Protected area for account management:
- Connect/disconnect music platforms
- Manage recommendations
- Track listening history
- Configure public/private visibility
- Edit song captions and favourites
- Data export and security settings

## Quick Start

1. **Clone the repository**
2. **Install dependencies**: `npm install`
3. **Set up environment variables**: Copy `.env.example` to `.env`
4. **Run database setup**: `node setup-database.js`
5. **Start development**: `npm run dev`
6. **Visit**: `http://localhost:3000`

## Admin Access

- **Login**: `/admin`
- **Default credentials**: username: `admin`, password: `admin123`
- **Change credentials** after first login
- **All admin functions** require authentication

## Privacy & Security

- **Credentials never exposed** to public visitors
- **OAuth tokens** stored server-side only
- **No private data** in HTML source or metadata
- **Environment variables** for configuration
- **Secure admin endpoints** with authentication checks
- **Regular security audits** recommended

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite with better-sqlite3
- **Authentication**: NextAuth.js
- **UI**: Liquid glassmorphism design, custom CSS variables
- **Animations**: CSS transitions and keyframes

## Documentation

- [README.md](README.md) - This file
- [PROJECT_STATUS.md](PROJECT_STATUS.md) - Current project status
- [TASK_BOARD.md](TASK_BOARD.md) - Task tracking and sprint planning
- [.env.example](.env.example) - Environment variable template
- [MUSIC_PROVIDERS.md](MUSIC_PROVIDERS.md) - Provider integration guide
- [SECURITY.md](SECURITY.md) - Security and privacy guidelines

## Roadmap

Core features completed, ongoing development includes:
- Full music provider API integrations
- Recommendation management system
- Listened tracks collection
- Enhanced statistics and analytics
- Mobile optimization improvements
- Additional customization options

---

*LISTEN PEAK - Your ears. Your chaos. Your soundtrack.*