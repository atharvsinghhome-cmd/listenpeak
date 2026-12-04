// SoundCloud Provider Adapter
import { ProviderAdapter, ProviderCredentials, ProviderTokens, TrackMetadata, CurrentlyPlaying, ListeningEvent, SyncResult, ProviderUser } from './index';

export class SoundCloudProvider implements ProviderAdapter {
  readonly id = 'soundcloud';
  readonly displayName = 'SoundCloud';
  readonly icon = '☁️';
  readonly color = '#FF5500';

  protected getClientId(): string {
    return process.env.SOUNDCLOUD_CLIENT_ID || '';
  }

  protected getClientSecret(): string {
    return process.env.SOUNDCLOUD_CLIENT_SECRET || '';
  }

  protected getRedirectUri(): string {
    return process.env.SOUNDCLOUD_REDIRECT_URI || '';
  }

  protected getScopes(): string[] {
    return ['*'];
  }

  protected getAuthEndpoint(): string {
    return 'https://secure.soundcloud.com/authorize';
  }

  protected getTokenEndpoint(): string {
    return 'https://api.soundcloud.com/oauth2/token';
  }

  protected getApiBaseUrl(): string {
    return 'https://api.soundcloud.com';
  }

  validateCredentials(credentials: ProviderCredentials): boolean {
    return !!(credentials.clientId && credentials.clientSecret && credentials.redirectUri);
  }

  async getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }> {
    return { connected: false };
  }

  async disconnect(userId: string): Promise<void> {
    console.log(`Disconnecting SoundCloud for user ${userId}`);
  }

  async getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    return null;
  }

  async getRecentlyPlayed(userId: string, limit: number = 50): Promise<ListeningEvent[]> {
    return [];
  }

  async getTrackMetadata(trackId: string): Promise<TrackMetadata | null> {
    const tokens = await this.getServiceTokens();
    if (!tokens) return null;

    try {
      const response = await this.makeApiRequest<SoundCloudTrack>(`/tracks/${trackId}`, tokens.accessToken);
      return this.normalizeTrackData(response);
    } catch {
      return null;
    }
  }

  async getTrackUrl(trackId: string): Promise<string | null> {
    return `https://soundcloud.com/track/${trackId}`;
  }

  async getPreview(trackId: string): Promise<string | null> {
    const tokens = await this.getServiceTokens();
    if (!tokens) return null;

    try {
      const response = await this.makeApiRequest<SoundCloudTrack>(`/tracks/${trackId}`, tokens.accessToken);
      return response.stream_url ? `${response.stream_url}?client_id=${this.getClientId()}` : null;
    } catch {
      return null;
    }
  }

  async syncListeningHistory(userId: string, since?: Date): Promise<SyncResult> {
    return {
      success: false,
      eventsProcessed: 0,
      eventsAdded: 0,
      eventsSkipped: 0,
      errors: ['Not fully implemented - requires user-specific endpoints'],
      lastSyncedAt: new Date(),
    };
  }

  async syncNowPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    return null;
  }

  normalizeTrackData(rawData: unknown): TrackMetadata {
    const track = rawData as SoundCloudTrack;

    return {
      id: track.id.toString(),
      title: track.title,
      artist: track.user?.username || 'Unknown Artist',
      album: undefined,
      artworkUrl: track.artwork_url?.replace('large', 't500x500') || track.user?.avatar_url,
      durationMs: track.duration,
      releaseYear: track.created_at ? new Date(track.created_at).getFullYear() : undefined,
      genres: track.genre ? [track.genre] : track.tag_list?.split(',').map(t => t.trim()) || [],
      externalUrls: { soundcloud: track.permalink_url },
      previewUrl: track.stream_url ? `${track.stream_url}?client_id=${this.getClientId()}` : undefined,
      isrc: undefined,
    };
  }

  private async getServiceTokens(): Promise<ProviderTokens | null> {
    return null;
  }

  interface SoundCloudTrack {
    id: number;
    title: string;
    user: { id: number; username: string; avatar_url: string; permalink_url: string };
    duration: number;
    created_at: string;
    artwork_url: string | null;
    genre: string | null;
    tag_list: string | null;
    stream_url: string | null;
    permalink_url: string;
    description: string | null;
  }
}

// Register the provider
import { registerProvider } from './index';
registerProvider(new SoundCloudProvider());