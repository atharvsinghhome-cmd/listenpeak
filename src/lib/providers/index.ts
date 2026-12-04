// Provider Adapter Interface - Common contract for all music providers
export interface ProviderCredentials {
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
  scopes: string[];
  additionalParams?: Record<string, string>;
}

export interface ProviderTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: Date;
  tokenType: string;
  scope: string;
}

export interface TrackMetadata {
  id: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  durationMs?: number;
  releaseYear?: number;
  genres?: string[];
  externalUrls?: Record<string, string>;
  previewUrl?: string;
  isrc?: string;
}

export interface CurrentlyPlaying {
  track: TrackMetadata;
  progressMs: number;
  progressPercent: number;
  isPlaying: boolean;
  timestamp: Date;
  providerData?: Record<string, unknown>;
}

export interface ListeningEvent {
  track: TrackMetadata;
  playedAt: Date;
  durationMs?: number;
  providerData?: Record<string, unknown>;
}

export interface ProviderUser {
  id: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  profileUrl?: string;
}

export interface SyncResult {
  success: boolean;
  eventsProcessed: number;
  eventsAdded: number;
  eventsSkipped: number;
  errors: string[];
  lastSyncedAt: Date;
}

export interface ProviderAdapter {
  // Provider identification
  readonly id: string;
  readonly displayName: string;
  readonly icon: string;
  readonly color: string;

  // OAuth
  getAuthUrl(state: string): string;
  exchangeCodeForTokens(code: string): Promise<ProviderTokens>;
  refreshTokens(refreshToken: string): Promise<ProviderTokens>;
  revokeTokens(tokens: ProviderTokens): Promise<void>;

  // Connection management
  getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }>;
  disconnect(userId: string): Promise<void>;

  // Data fetching
  getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null>;
  getRecentlyPlayed(userId: string, limit?: number): Promise<ListeningEvent[]>;
  getTrackMetadata(trackId: string): Promise<TrackMetadata | null>;
  getTrackUrl(trackId: string): Promise<string | null>;
  getPreview(trackId: string): Promise<string | null>;

  // Sync
  syncListeningHistory(userId: string, since?: Date): Promise<SyncResult>;
  syncNowPlaying(userId: string): Promise<CurrentlyPlaying | null>;

  // Utilities
  normalizeTrackData(rawData: unknown): TrackMetadata;
  validateCredentials(credentials: ProviderCredentials): boolean;
}

// Base class with common functionality
export abstract class BaseProviderAdapter implements ProviderAdapter {
  abstract readonly id: string;
  abstract readonly displayName: string;
  abstract readonly icon: string;
  abstract readonly color: string;

  protected abstract getClientId(): string;
  protected abstract getClientSecret(): string;
  protected abstract getRedirectUri(): string;
  protected abstract getScopes(): string[];
  protected abstract getAuthEndpoint(): string;
  protected abstract getTokenEndpoint(): string;
  protected abstract getApiBaseUrl(): string;

  getAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.getClientId(),
      response_type: 'code',
      redirect_uri: this.getRedirectUri(),
      scope: this.getScopes().join(' '),
      state,
      show_dialog: 'true',
    });
    return `${this.getAuthEndpoint()}?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<ProviderTokens> {
    const response = await fetch(this.getTokenEndpoint(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.getClientId()}:${this.getClientSecret()}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.getRedirectUri(),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Token exchange failed: ${error.error_description || error.error}`);
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: new Date(Date.now() + data.expires_in * 1000),
      tokenType: data.token_type || 'Bearer',
      scope: data.scope || this.getScopes().join(' '),
    };
  }

  async refreshTokens(refreshToken: string): Promise<ProviderTokens> {
    const response = await fetch(this.getTokenEndpoint(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.getClientId()}:${this.getClientSecret()}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Token refresh failed: ${error.error_description || error.error}`);
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      expiresAt: new Date(Date.now() + data.expires_in * 1000),
      tokenType: data.token_type || 'Bearer',
      scope: data.scope || this.getScopes().join(' '),
    };
  }

  async revokeTokens(tokens: ProviderTokens): Promise<void> {
    // Default implementation - providers may override
    console.log(`Revoking tokens for ${this.id}`);
  }

  // Abstract methods that each provider must implement
  abstract getConnectionStatus(userId: string): Promise<{ connected: boolean; user?: ProviderUser }>;
  abstract disconnect(userId: string): Promise<void>;
  abstract getCurrentlyPlaying(userId: string): Promise<CurrentlyPlaying | null>;
  abstract getRecentlyPlayed(userId: string, limit?: number): Promise<ListeningEvent[]>;
  abstract getTrackMetadata(trackId: string): Promise<TrackMetadata | null>;
  abstract getTrackUrl(trackId: string): Promise<string | null>;
  abstract getPreview(trackId: string): Promise<string | null>;
  abstract syncListeningHistory(userId: string, since?: Date): Promise<SyncResult>;
  abstract syncNowPlaying(userId: string): Promise<CurrentlyPlaying | null>;
  abstract normalizeTrackData(rawData: unknown): TrackMetadata;
  abstract validateCredentials(credentials: ProviderCredentials): boolean;

  // Helper methods
  protected async makeApiRequest<T>(
    endpoint: string,
    accessToken: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.getApiBaseUrl()}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('TOKEN_EXPIRED');
      }
      const error = await response.json().catch(() => ({}));
      throw new Error(`API request failed: ${response.status} ${error.error || error.message || 'Unknown error'}`);
    }

    return response.json();
  }

  protected async makePaginatedRequest<T>(
    endpoint: string,
    accessToken: string,
    limit: number = 50
  ): Promise<T[]> {
    const results: T[] = [];
    let nextUrl = `${this.getApiBaseUrl()}${endpoint}?limit=${limit}`;

    while (nextUrl && results.length < limit) {
      const response = await this.makeApiRequest<{ items: T[]; next?: string }>(nextUrl, accessToken);
      results.push(...response.items);
      nextUrl = response.next;
    }

    return results.slice(0, limit);
  }
}

// Provider registry
const providerAdapters = new Map<string, ProviderAdapter>();

export function registerProvider(adapter: ProviderAdapter): void {
  providerAdapters.set(adapter.id, adapter);
}

export function getProvider(id: string): ProviderAdapter | undefined {
  return providerAdapters.get(id);
}

export function getAllProviders(): ProviderAdapter[] {
  return Array.from(providerAdapters.values());
}

export function getAvailableProviders(): ProviderAdapter[] {
  return Array.from(providerAdapters.values()).filter(p => p.validateCredentials({
    clientId: process.env[`${p.id.toUpperCase()}_CLIENT_ID`] || '',
    clientSecret: process.env[`${p.id.toUpperCase()}_CLIENT_SECRET`],
    redirectUri: process.env[`${p.id.toUpperCase()}_REDIRECT_URI`] || '',
    scopes: [],
  }));
}