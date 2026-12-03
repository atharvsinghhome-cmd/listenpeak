# LISTEN PEAK - Music Provider Integration Guide

## Overview
LISTEN PEAK uses a modular provider integration system where each music service has its own provider module implementing a common interface. This allows for scalable addition of new platforms while maintaining consistent API.

## Provider Interface
Every music service module must implement the following methods:

| Method | Description |
|--------|-------------|
| `authenticate()` | Initiate OAuth flow for user account connection |
| `disconnect()` | Remove connected account and revoke tokens |
| `getConnectionStatus()` | Check if a user has a connected account |
| `getCurrentlyPlaying()` | Get the currently playing track |
| `getRecentlyPlayed()` | Get recent listening history |
| `getTrackMetadata()` | Get track details (title, artist, album, artwork) |
| `getTrackUrl()` | Get URL to open the track on the platform |
| `getPreview()` | Get audio preview embed URL (if available) |

## Provider Modules (Implemented)

### 1. Spotify
- **Status**: Core interface defined, API stubbed
- **OAuth**: Standard Spotify Web OAuth 2.0
- **Endpoints**: 
  - `GET /me/now-playing` - Currently playing track
  - `GET /me/recently-played` - Last 50 tracks
  - `GET /tracks` - Track metadata
- **Limitations**: May require user permission for full history access
- **Alternative**: Use Now Playing endpoint if full history not available

### 2. Apple Music
- **Status**: Interface defined, API stubbed
- **OAuth**: Apple Login with OAuth 2.0
- **Endpoints**:
  - `GET /v1/me/now-playing` - Currently playing
  - `GET /v1/me/played-recently` - Recently played tracks
- **Limitations**: Requires Apple Developer account, limited region support
- **Alternative**: Use public track search for metadata

### 3. YouTube Music
- **Status**: Interface defined, API stubbed
- **OAuth**: Google OAuth 2.0
- **Endpoints**:
  - `GET /youtube/now-playing` - Currently playing
  - `GET /youtube/recently-played` - History via Google Account
- **Limitations**: API restrictions on personal listening history
- **Alternative**: Use public video metadata and search

### 4. SoundCloud
- **Status**: Interface defined, API stubbed
- **OAuth**: SoundCloud OAuth 2.0
- **Endpoints**:
  - `GET /soundcloud/me/now-playing` - Currently playing
  - `GET /soundcloud/me/tracks` - User tracks
- **Limitations**: Free tier has limited API access
- **Alternative**: Use public track endpoints

### 5. Deezer
- **Status**: Interface defined, API stubbed
- **OAuth**: Deezer OAuth 2.0
- **Endpoints**:
  - `GET /deezer/me/now-playing` - Currently playing
  - `GET /deezer/user/recent-tracks` - Recent listening
- **Limitations**: Requires Deezer Premium for full features
- **Alternative**: Use public track metadata

### 6. TIDAL
- **Status**: Interface defined, API stubbed
- **OAuth**: TIDAL OAuth 2.0
- **Endpoints**:
  - `GET /tidal/me/now-playing` - Currently playing
  - `GET /tidal/user/history` - Listening history
- **Limitations**: High-fidelity focus, limited free tier
- **Alternative**: Use lossless metadata where available

## Integration Pattern

Each provider follows this structure:

```typescript
// src/lib/music-providers/[provider-name].ts
export interface ProviderModule {
  authenticate(): Promise<void>;
  disconnect(): Promise<void>;
  getConnectionStatus(userId: number): Promise<boolean>;
  getCurrentlyPlaying(userId: number): Promise<Track | null>;
  getRecentlyPlayed(userId: number, limit?: number): Promise<Track[]>;
  getTrackMetadata(trackId: string): Promise<Track | null>;
  getTrackUrl(trackId: string): Promise<string | null>;
  getPreview(trackId: string): Promise<Preview | null>;
}
```

## Adding a New Provider

1. Create new file in `src/lib/music-providers/`
2. Implement all interface methods
3. Register in `music_providers` database table
4. Add API credentials to `.env`
5. Test with real user accounts
6. Handle edge cases and error states

## Security Requirements

- **Never store plaintext tokens** - Use encrypted storage
- **OAuth state CSRF protection** - Always validate auth state
- **Token refresh handling** - Automatic refresh before expiry
- **Scope validation** - Only request required permissions
- **Redirect URI validation** - Whitelist allowed redirect URLs
- **Never expose tokens in frontend** - All API calls server-side
- **Rate limiting** - Implement per-provider limits
- **Input validation** - Sanitize all user-provided data

## Current Status

| Provider | API Calls | OAuth | Token Storage | Priority |
|----------|-----------|-------|----------------|----------|
| Spotify | Stubbed | Credentials | SQLite | High |
| Apple Music | Stubbed | OAuth 2.0 | SQLite | High |
| YouTube Music | Stubbed | Google OAuth | SQLite | High |
| SoundCloud | Stubbed | OAuth 2.0 | SQLite | Medium |
| Deezer | Stubbed | OAuth 2.0 | SQLite | Medium |
| TIDAL | Stubbed | OAuth 2.0 | SQLite | Medium |

## Testing Recommendations

1. Test with real user accounts for each provider
2. Verify token refresh works across sessions
3. Test disconnection and reconnection flow
4. Verify no credential leakage in network requests
5. Test error states (expired tokens, rate limits)
6. Validate responsive behavior on mobile
7. Test with disabled JavaScript
8. Check for accidental data exposure in public endpoints