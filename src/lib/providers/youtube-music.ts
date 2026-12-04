// YouTube Music Provider Adapter (uses YouTube Data API v3)
import { ProviderAdapter, ProviderCredentials, ProviderTokens, TrackMetadata, CurrentlyPlaying, ListeningEvent, SyncResult, ProviderUser } from './index';

export class YouTubeMusicProvider implements ProviderAdapter {
  readonly id = 'youtube_music';
  readonly displayName = 'YouTube Music';
  readonly icon = '📺';
  readonly color = '#FF0000';

  protected getClientId(): string {
    return process.env.YOUTUBE_MUSIC_CLIENT_ID || '';
  }

  protected getClientSecret(): string {
    return process.env.YOUTUBE_MUSIC_CLIENT_SECRET || '';
  }

  protected getRedirectUri(): string {
    return process.env.YOUTUBE_MUSIC_REDIRECT_URI || '';
  }

  protected getScopes(): string[] {
    return [
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/youtubemusic.readonly',
    ];
  }

  protected getAuthEndpoint(): string {
    return 'https://accounts.google.com/o/oauth2/v2/auth';
  }

  protected getTokenEndpoint(): string {
    return 'https://oauth2.googleapis.com/token';
  }

  protected getApiBaseUrl(): string {
    return 'https://www.googleapis.com/youtube/v3';
  }

  validateCredentials(credentials: ProviderCredentials): boolean {
    return !!(credentials.clientId && credentials.clientSecret && credentials.redirectUri);
  }

  async getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }> {
    return { connected: false };
  }

  async disconnect(userId: string): Promise<void> {
    console.log(`Disconnecting YouTube Music for user ${userId}`);
  }

  async getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    // YouTube Music doesn't expose real-time now playing via API
    // Would need to check watch history for very recent items
    return null;
  }

  async getRecentlyPlayed(userId: string, limit: number = 50): Promise<ListeningEvent[]> {
    // Requires YouTube Data API v3 with watch history scope
    // Implementation would use activities.list with mine=true
    return [];
  }

  async getTrackMetadata(trackId: string): Promise<TrackMetadata | null> {
    const tokens = await this.getServiceTokens();
    if (!tokens) return null;

    try {
      const response = await this.makeApiRequest<YouTubeVideoResponse>(
        `/videos?part=snippet,contentDetails,statistics&id=${trackId}`,
        tokens.accessToken
      );

      if (response.items?.length > 0) {
        return this.normalizeTrackData(response.items[0]);
      }
      return null;
    } catch {
      return null;
    }
  }

  async getTrackUrl(trackId: string): Promise<string | null> {
    return `https://music.youtube.com/watch?v=${trackId}`;
  }

  async getPreview(trackId: string): Promise<string | null> {
    // YouTube doesn't provide audio-only previews via API
    return null;
  }

  async syncListeningHistory(userId: string, since?: Date): Promise<SyncResult> {
    // Would use activities.list with mine=true
    return {
      success: false,
      eventsProcessed: 0,
      eventsAdded: 0,
      eventsSkipped: 0,
      errors: ['Not implemented - requires YouTube Data API v3 with watch history scope'],
      lastSyncedAt: new Date(),
    };
  }

  async syncNowPlaying(userId: string): Promise<CurrentlyPlaying | null> {
    return null;
  }

  normalizeTrackData(rawData: unknown): TrackMetadata {
    const video = rawData as YouTubeVideo;
    const snippet = video.snippet;
    const contentDetails = video.contentDetails;

    // Parse duration from ISO 8601 format (PT4M13S)
    const durationMatch = contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    const hours = parseInt(durationMatch?.[1] || '0');
    const minutes = parseInt(durationMatch?.[2] || '0');
    const seconds = parseInt(durationMatch?.[3] || '0');
    const durationMs = ((hours * 60 + minutes) * 60 + seconds) * 1000;

    return {
      id: video.id,
      title: snippet.title,
      artist: snippet.channelTitle,
      album: undefined,
      artworkUrl: snippet.thumbnails?.maxres?.url || snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url,
      durationMs,
      releaseYear: snippet.publishedAt ? new Date(snippet.publishedAt).getFullYear() : undefined,
      genres: snippet.tags || [],
      externalUrls: { youtube: `https://www.youtube.com/watch?v=${video.id}` },
      previewUrl: undefined,
      isrc: undefined,
    };
  }

  private async getServiceTokens(): Promise<ProviderTokens | null> {
    // Use API key for public data access
    return null;
  }

  interface YouTubeVideo {
    id: string;
    snippet: {
      title: string;
      channelTitle: string;
      publishedAt: string;
      thumbnails: {
        default: { url: string; width: number; height: number };
        medium: { url: string; width: number; height: number };
        high: { url: string; width: number; height: number };
        standard?: { url: string; width: number; height: number };
        maxres?: { url: string; width: number; height: number };
      };
      tags: string[];
    };
    contentDetails: {
      duration: string;
      dimension: string;
      definition: string;
      caption: string;
      licensedContent: boolean;
    };
    statistics: {
      viewCount: string;
      likeCount: string;
      dislikeCount: string;
      favoriteCount: string;
      commentCount: string;
    };
  }

  interface YouTubeVideoResponse {
    items: YouTubeVideo[];
    pageInfo: { totalResults: number; resultsPerPage: number };
  }
}

// Register the provider
import { registerProvider } from './index';
registerProvider(new YouTubeMusicProvider());