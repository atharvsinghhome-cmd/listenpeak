// ListenBrainz Provider Adapter
import { ProviderAdapter, ProviderCredentials, ProviderTokens, TrackMetadata, CurrentlyPlaying, ListeningEvent, SyncResult, ProviderUser } from './index';

export class ListenBrainzProvider implements ProviderAdapter {
  readonly id = 'listenbrainz';
  readonly displayName = 'ListenBrainz';
  readonly icon = '🧠';
  readonly color = '#0066CC';

  protected getClientId(): string {
    return process.env.LISTENBRAINZ_CLIENT_ID || '';
  }

  protected getClientSecret(): string {
    return process.env.LISTENBRAINZ_CLIENT_SECRET || '';
  }

  protected getRedirectUri(): string {
    return process.env.LISTENBRAINZ_REDIRECT_URI || '';
  }

  protected getScopes(): string[] {
    return ['user:read', 'listens:read', 'listens:write'];
  }

  protected getAuthEndpoint(): string {
    return 'https://api.listenbrainz.org/1/oauth/authorize';
  }

  protected getTokenEndpoint(): string {
    return 'https://api.listenbrainz.org/1/oauth/token';
  }

  protected getApiBaseUrl(): string {
    return 'https://api.listenbrainz.org/1';
  }

  validateCredentials(credentials: ProviderCredentials): boolean {
    return !!(credentials.clientId && credentials.clientSecret && credentials.redirectUri);
  }

  async getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }> {
    return { connected: false };
  }

  async disconnect(userId: string): Promise<void> {
    console.log(`Disconnecting ListenBrainz for user ${userId}`);
  }

  async getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    const tokens = await this.getStoredTokens(userId);
    if (!tokens) return null;

    try {
      const response = await this.makeApiRequest<ListenBrainzPlayingNowResponse>(
        '/user/playing-now',
        tokens.accessToken
      );

      if (response.payload?.length > 0) {
        const listen = response.payload[0];
        return {
          track: this.normalizeTrackData(listen),
          progressMs: 0,
          progressPercent: 0,
          isPlaying: true,
          timestamp: new Date(listen.listened_at * 1000),
          providerData: listen,
        };
      }
      return null;
    } catch (error) {
      if (error.message === 'TOKEN_EXPIRED') {
        await this.refreshAndRetry(userId);
        return this.getCurrentlyPlaying(userId);
      }
      console.error('ListenBrainz getCurrentlyPlaying error:', error);
      return null;
    }
  }

  async getRecentlyPlayed(userId: string, limit: number = 50): Promise<ListeningEvent[]> {
    const tokens = await this.getStoredTokens(userId);
    if (!tokens) return [];

    try {
      const response = await this.makeApiRequest<ListenBrainzListensResponse>(
        `/user/${await this.getUsername(userId)}/listens?count=${Math.min(limit, 100)}`,
        tokens.accessToken
      );

      return (response.payload?.listens || []).map((listen: any) => ({
        track: this.normalizeTrackData(listen),
        playedAt: new Date(listen.listened_at * 1000),
        durationMs: 0,
        providerData: listen,
      }));
    } catch (error) {
      if (error.message === 'TOKEN_EXPIRED') {
        await this.refreshAndRetry(userId);
        return this.getRecentlyPlayed(userId, limit);
      }
      console.error('ListenBrainz getRecentlyPlayed error:', error);
      return [];
    }
  }

  async getTrackMetadata(trackId: string): Promise<TrackMetadata | null> {
    // trackId is the recording MBID
    try {
      const response = await this.makeApiRequest<ListenBrainzRecordingResponse>(
        `/recording/${trackId}`,
        ''
      );

      if (response.recording) {
        return this.normalizeTrackData(response.recording);
      }
      return null;
    } catch {
      return null;
    }
  }

  async getTrackUrl(trackId: string): Promise<string | null> {
    return `https://listenbrainz.org/recording/${trackId}`;
  }

  async getPreview(trackId: string): Promise<string | null> {
    // ListenBrainz doesn't host audio
    return null;
  }

  async syncListeningHistory(userId: string, since?: Date): Promise<SyncResult> {
    const tokens = await this.getStoredTokens(userId);
    if (!tokens) {
      return { success: false, eventsProcessed: 0, eventsAdded: 0, eventsSkipped: 0, errors: ['No tokens found'], lastSyncedAt: new Date() };
    }

    try {
      const events = await this.getRecentlyPlayed(userId, 100);
      const filteredEvents = since ? events.filter(e => e.playedAt > since) : events;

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
    const listen = rawData as ListenBrainzListen;
    const recording = listen.recording || {};
    const artist = recording.artist_credit?.[0]?.artist || {};

    return {
      id: recording.mbid || `listenbrainz-${listen.id}`,
      title: recording.name || 'Unknown Track',
      artist: artist.name || 'Unknown Artist',
      album: recording.releases?.[0]?.name,
      artworkUrl: recording.releases?.[0]?.cover_art_url,
      durationMs: 0, // ListenBrainz doesn't provide duration
      releaseYear: recording.releases?.[0]?.date ? new Date(recording.releases[0].date).getFullYear() : undefined,
      genres: recording.tags?.map((t: any) => t.name) || [],
      externalUrls: { listenbrainz: `https://listenbrainz.org/listen/${listen.id}` },
      previewUrl: undefined,
      isrc: recording.isrcs?.[0],
    };
  }

  private async getStoredTokens(userId: string): Promise<ProviderTokens | null> {
    return null;
  }

  private async getUsername(userId: string): Promise<string> {
    return 'username';
  }

  private async refreshAndRetry(userId: string): Promise<void> {
    console.log(`Refreshing ListenBrainz tokens for user ${userId}`);
  }

  interface ListenBrainzListen {
    id: string;
    listened_at: number;
    recording: {
      mbid: string;
      name: string;
      artist_credit: Array<{ artist: { name: string; mbid: string } }>;
      releases: Array<{ name: string; mbid: string; cover_art_url: string; date: string }>;
      isrcs: string[];
      tags: Array<{ name: string; count: number }>;
    };
  }

  interface ListenBrainzPlayingNowResponse {
    payload: ListenBrainzListen[];
  }

  interface ListenBrainzListensResponse {
    payload: { listens: ListenBrainzListen[] };
  }

  interface ListenBrainzRecordingResponse {
    recording: {
      mbid: string;
      name: string;
      artist_credit: Array<{ artist: { name: string; mbid: string } }>;
      releases: Array<{ name: string; mbid: string; cover_art_url: string; date: string }>;
      isrcs: string[];
      tags: Array<{ name: string; count: number }>;
    };
  }
}

// Register the provider
import { registerProvider } from './index';
registerProvider(new ListenBrainzProvider());