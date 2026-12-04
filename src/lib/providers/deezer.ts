// Deezer Provider Adapter
import { ProviderAdapter, ProviderCredentials, ProviderTokens, TrackMetadata, CurrentlyPlaying, ListeningEvent, SyncResult, ProviderUser } from './index';

export class DeezerProvider implements ProviderAdapter {
  readonly id = 'deezer';
  readonly displayName = 'Deezer';
  readonly icon = '🎧';
  readonly color = '#FF549E';

  protected getClientId(): string {
    return process.env.DEEZER_APP_ID || '';
  }

  protected getClientSecret(): string {
    return process.env.DEEZER_APP_SECRET || '';
  }

  protected getRedirectUri(): string {
    return process.env.DEEZER_REDIRECT_URI || '';
  }

  protected getScopes(): string[] {
    return ['basic_access', 'email', 'listening_history', 'manage_library'];
  }

  protected getAuthEndpoint(): string {
    return 'https://connect.deezer.com/oauth/auth.php';
  }

  protected getTokenEndpoint(): string {
    return 'https://connect.deezer.com/oauth/access_token.php';
  }

  protected getApiBaseUrl(): string {
    return 'https://api.deezer.com';
  }

  validateCredentials(credentials: ProviderCredentials): boolean {
    return !!(credentials.clientId && credentials.clientSecret && credentials.redirectUri);
  }

  async getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }> {
    return { connected: false };
  }

  async disconnect(userId: string): Promise<void> {
    console.log(`Disconnecting Deezer for user ${userId}`);
  }

  async getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    return null;
  }

  async getRecentlyPlayed(userId: string, limit: number = 50): Promise<ListeningEvent[]> {
    return [];
  }

  async getTrackMetadata(trackId: string): Promise<TrackMetadata | null> {
    try {
      const response = await this.makeApiRequest<DeezerTrack>(`/track/${trackId}`, '');
      return this.normalizeTrackData(response);
    } catch {
      return null;
    }
  }

  async getTrackUrl(trackId: string): Promise<string | null> {
    return `https://www.deezer.com/track/${trackId}`;
  }

  async getPreview(trackId: string): Promise<string | null> {
    try {
      const response = await this.makeApiRequest<DeezerTrack>(`/track/${trackId}`, '');
      return response.preview;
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
      errors: ['Not implemented'],
      lastSyncedAt: new Date(),
    };
  }

  async syncNowPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    return null;
  }

  normalizeTrackData(rawData: unknown): TrackMetadata {
    const track = rawData as DeezerTrack;

    return {
      id: track.id.toString(),
      title: track.title,
      artist: track.artist?.name || 'Unknown Artist',
      album: track.album?.title,
      artworkUrl: track.album?.cover_xl || track.album?.cover_big || track.album?.cover_medium,
      durationMs: track.duration * 1000,
      releaseYear: track.album?.release_date ? new Date(track.album.release_date).getFullYear() : undefined,
      genres: track.album?.genres?.data?.map((g: any) => g.name) || [],
      externalUrls: { deezer: track.link },
      previewUrl: track.preview,
      isrc: track.isrc,
    };
  }

  interface DeezerTrack {
    id: number;
    title: string;
    link: string;
    duration: number;
    preview: string;
    isrc: string;
    artist: { id: number; name: string; link: string; picture_xl: string };
    album: {
      id: number;
      title: string;
      cover_xl: string;
      cover_big: string;
      cover_medium: string;
      release_date: string;
      genres: { data: Array<{ id: number; name: string }> };
      link: string;
    };
  }
}

// Register the provider
import { registerProvider } from './index';
registerProvider(new DeezerProvider());