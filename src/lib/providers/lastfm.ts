// Last.fm Provider Adapter
import { ProviderAdapter, ProviderCredentials, ProviderTokens, TrackMetadata, CurrentlyPlaying, ListeningEvent, SyncResult, ProviderUser } from './index';

export class LastFmProvider implements ProviderAdapter {
  readonly id = 'lastfm';
  readonly displayName = 'Last.fm';
  readonly icon = '📻';
  readonly color = '#D51007';

  protected getClientId(): string {
    return process.env.LASTFM_API_KEY || '';
  }

  protected getClientSecret(): string {
    return process.env.LASTFM_API_SECRET || '';
  }

  protected getRedirectUri(): string {
    return process.env.LASTFM_REDIRECT_URI || '';
  }

  protected getScopes(): string[] {
    return ['user_read'];
  }

  protected getAuthEndpoint(): string {
    return 'https://www.last.fm/api/auth';
  }

  protected getTokenEndpoint(): string {
    return 'https://www.last.fm/api/auth/getToken';
  }

  protected getApiBaseUrl(): string {
    return 'https://ws.audioscrobbler.com/2.0';
  }

  validateCredentials(credentials: ProviderCredentials): boolean {
    return !!(credentials.clientId && credentials.clientSecret);
  }

  async getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }> {
    // Check database for stored session key
    return { connected: false };
  }

  async disconnect(userId: string): Promise<void> {
    console.log(`Disconnecting Last.fm for user ${userId}`);
  }

  async getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    // Last.fm doesn't have real-time "now playing" in the same way
    // We can get the most recent track which might be currently playing
    const recentTracks = await this.getRecentlyPlayed(userId, 1);
    if (recentTracks.length > 0) {
      const latest = recentTracks[0];
      // Check if it was played very recently (within last 5 minutes)
      const minutesAgo = (Date.now() - latest.playedAt.getTime()) / (1000 * 60);
      if (minutesAgo < 5) {
        return {
          track: latest.track,
          progressMs: 0,
          progressPercent: 0,
          isPlaying: true,
          timestamp: latest.playedAt,
          providerData: { source: 'lastfm_recent' },
        };
      }
    }
    return null;
  }

  async getRecentlyPlayed(userId: string, limit: number = 50): Promise<ListeningEvent[]> {
    // Get session key from database
    const sessionKey = await this.getStoredSessionKey(userId);
    if (!sessionKey) return [];

    try {
      const response = await this.makeApiRequest<LastFmRecentTracksResponse>('', {
        method: 'user.getrecenttracks',
        user: await this.getUsername(userId),
        api_key: this.getClientId(),
        sk: sessionKey,
        limit: Math.min(limit, 200),
        format: 'json',
        extended: 1,
      });

      const tracks = response.recenttracks?.track || [];
      
      // Filter out "now playing" entries (those without a date)
      const playedTracks = tracks.filter((t: any) => t.date && t.date.uts);

      return playedTracks.map((track: any) => ({
        track: this.normalizeTrackData(track),
        playedAt: new Date(parseInt(track.date.uts) * 1000),
        durationMs: 0, // Last.fm doesn't provide duration in recent tracks
        providerData: track,
      }));
    } catch (error) {
      console.error('Last.fm getRecentlyPlayed error:', error);
      return [];
    }
  }

  async getTrackMetadata(trackId: string): Promise<TrackMetadata | null> {
    // trackId for Last.fm is typically "artist/track" or MBID
    try {
      const response = await this.makeApiRequest<LastFmTrackInfoResponse>('', {
        method: 'track.getInfo',
        api_key: this.getClientId(),
        track: trackId.includes('/') ? trackId.split('/')[1] : trackId,
        artist: trackId.includes('/') ? trackId.split('/')[0] : undefined,
        mbid: trackId.length === 36 ? trackId : undefined,
        format: 'json',
      });

      if (response.track) {
        return this.normalizeTrackData(response.track);
      }
      return null;
    } catch {
      return null;
    }
  }

  async getTrackUrl(trackId: string): Promise<string | null> {
    // Last.fm track URLs
    if (trackId.includes('/')) {
      const [artist, track] = trackId.split('/');
      return `https://www.last.fm/music/${encodeURIComponent(artist)}/_/${encodeURIComponent(track)}`;
    }
    return `https://www.last.fm/music/_/${encodeURIComponent(trackId)}`;
  }

  async getPreview(trackId: string): Promise<string | null> {
    // Last.fm doesn't provide audio previews
    return null;
  }

  async syncListeningHistory(userId: string, since?: Date): Promise<SyncResult> {
    const sessionKey = await this.getStoredSessionKey(userId);
    if (!sessionKey) {
      return { success: false, eventsProcessed: 0, eventsAdded: 0, eventsSkipped: 0, errors: ['No session key found'], lastSyncedAt: new Date() };
    }

    try {
      let page = 1;
      let totalProcessed = 0;
      let totalAdded = 0;
      const errors: string[] = [];

      // Fetch all pages (Last.fm returns 200 per page max)
      while (true) {
        const response = await this.makeApiRequest<LastFmRecentTracksResponse>('', {
          method: 'user.getrecenttracks',
          user: await this.getUsername(userId),
          api_key: this.getClientId(),
          sk: sessionKey,
          limit: 200,
          page,
          format: 'json',
          extended: 1,
        });

        const tracks = response.recenttracks?.track || [];
        if (tracks.length === 0) break;

        const playedTracks = tracks.filter((t: any) => t.date && t.date.uts);
        if (playedTracks.length === 0) break;

        // Filter by since date
        const filtered = since 
          ? playedTracks.filter((t: any) => parseInt(t.date.uts) * 1000 > since.getTime())
          : playedTracks;

        if (filtered.length === 0 && since) break;

        totalProcessed += playedTracks.length;
        totalAdded += filtered.length;

        // Save to database here
        // await this.saveListeningEvents(userId, filtered);

        if (playedTracks.length < 200) break;
        page++;
      }

      return {
        success: true,
        eventsProcessed: totalProcessed,
        eventsAdded: totalAdded,
        eventsSkipped: totalProcessed - totalAdded,
        errors,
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
    const track = rawData as LastFmTrack;
    
    return {
      id: track.mbid || `${track.artist?.['#text'] || track.artist?.name}/${track.name}`,
      title: track.name,
      artist: track.artist?.['#text'] || track.artist?.name || 'Unknown Artist',
      album: track.album?.['#text'] || track.album?.title,
      artworkUrl: track.image?.find((img: any) => img.size === 'extralarge')?.['#text'] 
        || track.image?.find((img: any) => img.size === 'large')?.['#text']
        || track.image?.[track.image.length - 1]?.['#text'],
      durationMs: track.duration ? parseInt(track.duration) * 1000 : undefined,
      releaseYear: undefined,
      genres: track.toptags?.tag?.map((t: any) => t.name) || [],
      externalUrls: track.url ? { lastfm: track.url } : undefined,
      previewUrl: undefined,
      isrc: undefined,
    };
  }

  // Helper methods
  private async getStoredSessionKey(userId: string): Promise<string | null> {
    // Fetch from database
    return null;
  }

  private async getUsername(userId: string): Promise<string> {
    // Fetch from database
    return 'username';
  }

  // Type definitions
  interface LastFmTrack {
    name: string;
    artist: { name: string; mbid?: string; '#text'?: string } | string;
    album?: { title: string; mbid?: string; '#text'?: string } | string;
    image?: Array<{ size: string; '#text': string }>;
    duration?: string;
    url?: string;
    mbid?: string;
    toptags?: { tag: Array<{ name: string }> };
    date?: { uts: string; '#text': string };
  }

  interface LastFmRecentTracksResponse {
    recenttracks: {
      track: LastFmTrack[];
      '@attr': { user: string; totalPages: string; page: string; perPage: string; total: string };
    };
  }

  interface LastFmTrackInfoResponse {
    track: LastFmTrack;
  }
}

// Register the provider
import { registerProvider } from './index';
registerProvider(new LastFmProvider());