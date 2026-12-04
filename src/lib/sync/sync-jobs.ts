// Sync Job Infrastructure - Background sync for music providers
import { db } from '@/lib/db';
import { syncJobs, listeningEvents, tracks, artists, albums, connectedAccounts } from '@/lib/db/schema';
import { eq, and, desc, lt, gt, isNull } from 'drizzle-orm';
import { getProvider } from '@/lib/providers';
import { ListeningEvent, TrackMetadata } from '@/lib/providers';

export interface SyncJobData {
  userId: number;
  providerId: string;
  connectedAccountId: number;
  type: 'full' | 'incremental' | 'now_playing';
}

export class SyncJobManager {
  /**
   * Create a new sync job
   */
  static async createSyncJob(data: SyncJobData) {
    const [job] = await db.insert(syncJobs).values({
      userId: data.userId,
      provider: data.providerId,
      connectedAccountId: data.connectedAccountId,
      status: 'pending',
      type: data.type,
      startedAt: new Date(),
    }).returning();
    
    return job;
  }

  /**
   * Update sync job status
   */
  static async updateSyncJob(jobId: number, updates: Partial<{
    status: 'pending' | 'running' | 'completed' | 'failed';
    eventsProcessed: number;
    eventsAdded: number;
    eventsSkipped: number;
    error: string;
    completedAt: Date;
    metadata: Record<string, unknown>;
  }>) {
    await db.update(syncJobs)
      .set(updates)
      .where(eq(syncJobs.id, jobId));
  }

  /**
   * Execute a sync job
   */
  static async executeSyncJob(jobId: number) {
    // Get job details
    const job = await db.query.syncJobs.findFirst({
      where: eq(syncJobs.id, jobId),
      with: {
        connectedAccount: true,
      },
    });

    if (!job) {
      throw new Error(`Sync job ${jobId} not found`);
    }

    if (job.status === 'running') {
      throw new Error(`Sync job ${jobId} already running`);
    }

    // Mark as running
    await this.updateSyncJob(jobId, { 
      status: 'running', 
      startedAt: new Date() 
    });

    const provider = getProvider(job.provider);
    if (!provider) {
      await this.updateSyncJob(jobId, {
        status: 'failed',
        error: `Provider ${job.provider} not found`,
        completedAt: new Date(),
      });
      return;
    }

    try {
      // Determine sync parameters
      const since = job.type === 'incremental' ? job.metadata?.lastSyncedAt as Date : undefined;
      
      // Execute provider sync
      const result = await provider.syncListeningHistory(job.userId, since);
      
      // Update job with results
      await this.updateSyncJob(jobId, {
        status: result.success ? 'completed' : 'failed',
        eventsProcessed: result.eventsProcessed,
        eventsAdded: result.eventsAdded,
        eventsSkipped: result.eventsSkipped,
        error: result.errors.join('; ') || null,
        completedAt: new Date(),
        metadata: {
          ...job.metadata,
          lastSyncedAt: new Date().toISOString(),
          lastSyncResult: result,
        },
      });

      return result;
    } catch (error) {
      await this.updateSyncJob(jobId, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        completedAt: new Date(),
      });
      throw error;
    }
  }

  /**
   * Process a batch of listening events
   */
  static async processListeningEvents(
    userId: number,
    provider: string,
    events: ListeningEvent[],
    connectedAccountId: number
  ): Promise<{ added: number; skipped: number }> {
    let added = 0;
    let skipped = 0;

    for (const event of events) {
      try {
        // Normalize or create artist
        let artistId: number;
        const existingArtist = await db.query.artists.findFirst({
          where: eq(artists.normalizedName, event.track.artist.toLowerCase().replace(/[^a-z0-9]/g, '')),
        });

        if (existingArtist) {
          artistId = existingArtist.id;
        } else {
          const [newArtist] = await db.insert(artists).values({
            name: event.track.artist,
            normalizedName: event.track.artist.toLowerCase().replace(/[^a-z0-9]/g, ''),
            artworkUrl: event.track.artworkUrl,
            genres: event.track.genres,
            externalIds: { [provider]: event.track.id },
          }).returning({ id: artists.id });
          artistId = newArtist.id;
        }

        // Normalize or create album
        let albumId: number | null = null;
        if (event.track.album) {
          const existingAlbum = await db.query.albums.findFirst({
            where: and(
              eq(albums.artistId, artistId),
              eq(albums.normalizedTitle, event.track.album.toLowerCase().replace(/[^a-z0-9]/g, '')),
            ),
          });

          if (existingAlbum) {
            albumId = existingAlbum.id;
          } else {
            const [newAlbum] = await db.insert(albums).values({
              artistId,
              title: event.track.album,
              normalizedTitle: event.track.album.toLowerCase().replace(/[^a-z0-9]/g, ''),
              releaseYear: event.track.releaseYear,
              artworkUrl: event.track.artworkUrl,
              externalIds: { [provider]: event.track.id },
            }).returning({ id: albums.id });
            albumId = newAlbum.id;
          }
        }

        // Normalize or create track
        let trackId: number;
        const existingTrack = await db.query.tracks.findFirst({
          where: and(
            eq(tracks.artistId, artistId),
            eq(tracks.normalizedTitle, event.track.title.toLowerCase().replace(/[^a-z0-9]/g, '')),
          ),
        });

        if (existingTrack) {
          trackId = existingTrack.id;
          
          // Update track with any new metadata
          await db.update(tracks)
            .set({
              albumId: albumId || existingTrack.albumId,
              durationMs: event.track.durationMs || existingTrack.durationMs,
              artworkUrl: event.track.artworkUrl || existingTrack.artworkUrl,
              genres: event.track.genres || existingTrack.genres,
              releaseYear: event.track.releaseYear || existingTrack.releaseYear,
              externalIds: {
                ...existingTrack.externalIds,
                [provider]: event.track.id,
              },
              updatedAt: new Date(),
            })
            .where(eq(tracks.id, existingTrack.id));
        } else {
          const [newTrack] = await db.insert(tracks).values({
            artistId,
            albumId,
            title: event.track.title,
            normalizedTitle: event.track.title.toLowerCase().replace(/[^a-z0-9]/g, ''),
            durationMs: event.track.durationMs,
            artworkUrl: event.track.artworkUrl,
            genres: event.track.genres,
            releaseYear: event.track.releaseYear,
            externalIds: { [provider]: event.track.id },
          }).returning({ id: tracks.id });
          trackId = newTrack.id;
        }

        // Check for duplicate listening event
        const duplicate = await db.query.listeningEvents.findFirst({
          where: and(
            eq(listeningEvents.userId, userId),
            eq(listeningEvents.trackId, trackId),
            eq(listeningEvents.playedAt, event.playedAt),
            eq(listeningEvents.provider, provider as any),
          ),
        });

        if (duplicate) {
          skipped++;
          continue;
        }

        // Insert listening event
        await db.insert(listeningEvents).values({
          userId,
          trackId,
          provider: provider as any,
          providerEventId: `${provider}:${event.track.id}:${event.playedAt.getTime()}`,
          playedAt: event.playedAt,
          durationMs: event.durationMs,
          source: 'integration',
          metadata: event.providerData,
        });

        added++;
      } catch (error) {
        console.error('Error processing listening event:', error);
        skipped++;
      }
    }

    return { added, skipped };
  }

  /**
   * Get pending sync jobs
   */
  static async getPendingJobs() {
    return db.query.syncJobs.findMany({
      where: eq(syncJobs.status, 'pending'),
      orderBy: desc(syncJobs.createdAt),
      limit: 10,
    });
  }

  /**
   * Get running sync jobs (for monitoring)
   */
  static async getRunningJobs() {
    return db.query.syncJobs.findMany({
      where: eq(syncJobs.status, 'running'),
      orderBy: desc(syncJobs.startedAt),
    });
  }

  /**
   * Clean up old completed jobs
   */
  static async cleanupOldJobs(daysToKeep = 30) {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);
    
    await db.delete(syncJobs)
      .where(and(
        eq(syncJobs.status, 'completed'),
        lt(syncJobs.completedAt, cutoffDate),
      ));
  }
}

/**
 * Cron job function - call this from a cron scheduler
 */
export async function runScheduledSyncs() {
  const manager = new SyncJobManager();
  
  // Get all active connected accounts
  const accounts = await db.query.connectedAccounts.findMany({
    where: eq(connectedAccounts.isActive, true),
  });

  for (const account of accounts) {
    const provider = getProvider(account.provider);
    if (!provider) continue;

    // Create incremental sync job
    const job = await manager.createSyncJob({
      userId: account.userId,
      providerId: account.provider,
      connectedAccountId: account.id,
      type: 'incremental',
    });

    // Execute immediately (in production, queue this)
    try {
      await manager.executeSyncJob(job.id);
    } catch (error) {
      console.error(`Sync failed for ${account.provider} user ${account.userId}:`, error);
    }
  }
}

/**
 * Trigger sync for specific user/provider
 */
export async function triggerUserSync(userId: number, providerId: string, type: 'full' | 'incremental' = 'incremental') {
  const account = await db.query.connectedAccounts.findFirst({
    where: and(
      eq(connectedAccounts.userId, userId),
      eq(connectedAccounts.provider, providerId),
      eq(connectedAccounts.isActive, true),
    ),
  });

  if (!account) {
    throw new Error(`No active connection for ${providerId}`);
  }

  const manager = new SyncJobManager();
  const job = await manager.createSyncJob({
    userId,
    providerId,
    connectedAccountId: account.id,
    type,
  });

  return manager.executeSyncJob(job.id);
}