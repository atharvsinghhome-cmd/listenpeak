// Spotify Provider Adapter
import { ProviderAdapter, ProviderCredentials, ProviderTokens, TrackMetadata, CurrentlyPlaying, ListeningEvent, SyncResult, ProviderUser } from './index';

export class SpotifyProvider implements ProviderAdapter {
  readonly id = 'spotify';
  readonly displayName = 'Spotify';
  readonly icon = '🎵';
  readonly color = '#1DB954';

  protected getClientId(): string {
    return process.env.SPOTIFY_CLIENT_ID || '';
  }

  protected getClientSecret(): string {
    return process.env.SPOTIFY_CLIENT_SECRET || '';
  }

  protected getRedirectUri(): string {
    return process.env.SPOTIFY_REDIRECT_URI || '';
  }

  protected getScopes(): string[] {
    return [
      'user-read-currently-playing',
      'user-read-recently-played',
      'user-top-read',
      'user-read-playback-state',
      'user-read-private',
      'user-read-email',
    ];
  }

  protected getAuthEndpoint(): string {
    return 'https://accounts.spotify.com/authorize';
  }

  protected getTokenEndpoint(): string {
    return 'https://accounts.spotify.com/api/token';
  }

  protected getApiBaseUrl(): string {
    return 'https://api.spotify.com/v1';
  }

  validateCredentials(credentials: ProviderCredentials): boolean {
    return !!(credentials.clientId && credentials.clientSecret && credentials.redirectUri);
  }

  async getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }> {
    // This would check the database for stored tokens
    // For now, return a mock implementation
    return { connected: false };
  }

  async disconnect(userId: string): Promise<void> {
    // Remove stored tokens from database
    console.log(`Disconnecting Spotify for user ${userId}`);
  }

  async getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    // Fetch stored access token from database
    const tokens = await this.getStoredTokens(userId);
    if (!tokens) return null;

    try {
      const response = await this.makeApiRequest<SpotifyCurrentlyPlayingResponse>('/me/player/currently-playing', tokens.accessToken);
      
      if (!response || !response.item) {
        return null;
      }

      const track = this.normalizeTrackData(response.item);
      const progressMs = response.progress_ms || 0;
      const durationMs = response.item.duration_ms || 0;

      return {
        track,
        progressMs,
        progressPercent: durationMs > 0 ? Math.round((progressMs / durationMs) * 100) : 0,
        isPlaying: response.is_playing,
        timestamp: new Date(),
        providerData: response,
      };
    } catch (error) {
      if (error.message === 'TOKEN_EXPIRED') {
        await this.refreshAndRetry(userId);
        return this.getCurrentlyPlaying(userId);
      }
      console.error('Spotify getCurrentlyPlaying error:', error);
      return null;
    }
  }

  async getRecentlyPlayed(userId: string, limit: number = 50): Promise<ListeningEvent[]> {
    const tokens = await this.getStoredTokens(userId);
    if (!tokens) return [];

    try {
      const response = await this.makeApiRequest<SpotifyRecentlyPlayedResponse>(
        `/me/player/recently-played?limit=${Math.min(limit, 50)}`,
        tokens.accessToken
      );

      return response.items.map(item => ({
        track: this.normalizeTrackData(item.track),
        playedAt: new Date(item.played_at),
        durationMs: item.track.duration_ms,
        providerData: item,
      }));
    } catch (error) {
      if (error.message === 'TOKEN_EXPIRED') {
        await this.refreshAndRetry(userId);
        return this.getRecentlyPlayed(userId, limit);
      }
      console.error('Spotify getRecentlyPlayed error:', error);
      return [];
    }
  }

  async getTrackMetadata(trackId: string): Promise<TrackMetadata | null> {
    // This would use a service token or user token
    // For now, return null as placeholder
    return null;
  }

  async getTrackUrl(trackId: string): Promise<string | null> {
    return `https://open.spotify.com/track/${trackId}`;
  }

  async getPreview(trackId: string): Promise<string | null> {
    const tokens = await this.getServiceTokens();
    if (!tokens) return null;

    try {
      const response = await this.makeApiRequest<SpotifyTrackResponse>(`/tracks/${trackId}`, tokens.accessToken);
      return response.preview_url;
    } catch {
      return null;
    }
  }

  async syncListeningHistory(userId: string, since?: Date): Promise<SyncResult> {
    const tokens = await this.getStoredTokens(userId);
    if (!tokens) {
      return { success: false, eventsProcessed: 0, eventsAdded: 0, eventsSkipped: 0, errors: ['No tokens found'], lastSyncedAt: new Date() };
    }

    try {
      const events = await this.getRecentlyPlayed(userId, 50);
      const filteredEvents = since ? events.filter(e => e.playedAt > since) : events;

      // Here you would save to database
      // For now, just return success
      return {
        success: true,
        eventsProcessed: events.length,
        eventsAdded: filteredEvents.length,
        eventsSkipped: events.length - filteredEvents.length,
        errors: [],
        lastSyncedAt: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        eventsProcessed: 0,
        eventsAdded: 0,
        eventsSkipped: 0,
        errors: [error.message],
        lastSyncedAt: new Date(),
      };
    }
  }

  async syncNowPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    return this.getCurrentlyPlaying(userId);
  }

  normalizeTrackData(rawData: unknown): TrackMetadata {
    const track = rawData as SpotifyTrack;
    
    return {
      id: track.id,
      title: track.name,
      artist: track.artists.map(a => a.name).join(', '),
      album: track.album?.name,
      artworkUrl: track.album?.images?.[0]?.url,
      durationMs: track.duration_ms,
      releaseYear: track.album?.release_date ? new Date(track.album.release_date).getFullYear() : undefined,
      genres: [], // Spotify doesn't provide genres on track level
      externalUrls: track.external_urls,
      previewUrl: track.preview_url,
      isrc: track.external_ids?.isrc,
    };
  }

  // Private helper methods
  private async getStoredTokens(userId: string): Promise<ProviderTokens | null> {
    // This would fetch from your database
    // For now, return null - implement based on your storage
    return null;
  }

  private async getServiceTokens(): Promise<ProviderTokens | null> {
    // Client credentials flow for server-to-server requests
    try {
      const response = await fetch(this.getTokenEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${this.getClientId()}:${this.getClientSecret()}`).toString('base64')}`,
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
        }),
      });

      if (!response.ok) return null;

      const data = await response.json();
      return {
        accessToken: data.access_token,
        expiresAt: new Date(Date.now() + data.expires_in * 1000),
        tokenType: data.token_type,
        scope: data.scope,
      };
    } catch {
      return null;
    }
  }

  private async refreshAndRetry(userId: string): Promise<void> {
    // Refresh tokens and update database
    // Implementation depends on your token storage
    console.log(`Refreshing tokens for user ${userId}`);
  }
}

// Type definitions for Spotify API responses
interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ id: string; name: string }>;
  album: {
    id: string;
    name: string;
    images: Array<{ url: string; height: number; width: number }>;
    release_date: string;
    release_date_precision: string;
  };
  duration_ms: number;
  external_urls: { spotify: string };
  preview_url: string | null;
  external_ids: { isrc?: string };
}

interface SpotifyCurrentlyPlayingResponse {
  timestamp: number;
  context: unknown;
  progress_ms: number;
  item: SpotifyTrack | null;
  currently_playing_type: string;
  is_playing: boolean;
}

interface SpotifyRecentlyPlayedResponse {
  items: Array<{
    track: SpotifyTrack;
    played_at: string;
    context: unknown;
  }>;
  next: string | null;
  cursors: { after: string; before: string };
  limit: number;
  href: string;
}

interface SpotifyTrackResponse {
  id: string;
  name: string;
  artists: Array<{ id: string; name: string }>;
  album: {
    id: string;
    name: string;
    images: Array<{ url: string }>;
    release_date: string;
  };
  duration_ms: number;
  external_urls: { spotify: string };
  preview_url: string | null;
  external_ids: { isrc?: string };
}

// Register the provider
import { registerProvider } from './index';
registerProvider(new SpotifyProvider());