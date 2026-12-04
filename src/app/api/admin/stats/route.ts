import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { listeningEvents, tracks, artists, albums, diaryEntries, collections, collectionTracks, favourites, connectedAccounts, users, syncJobs } from '@/lib/db/schema';
import { eq, and, desc, count, gte, lt, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);

    // Get all stats in parallel
    const [
      totalTracksResult,
      totalListeningEventsResult,
      totalDiaryEntriesResult,
      totalCollectionsResult,
      totalFavouritesResult,
      connectedAccountsResult,
      activeProvidersResult,
      nowPlayingResult,
    ] = await Promise.all([
      db.select({ count: count() }).from(tracks),
      db.select({ count: count() }).from(listeningEvents).where(eq(listeningEvents.userId, userId)),
      db.select({ count: count() }).from(diaryEntries).where(eq(diaryEntries.userId, userId)),
      db.select({ count: count() }).from(collections).where(eq(collections.userId, userId)),
      db.select({ count: count() }).from(favourites).where(eq(favourites.userId, userId)),
      db.select({ count: count() }).from(connectedAccounts).where(eq(connectedAccounts.userId, userId)),
      db.select({ count: count() }).from(connectedAccounts).where(and(eq(connectedAccounts.userId, userId), eq(connectedAccounts.isActive, true))),
      db.query.nowPlaying.findFirst({ where: eq(nowPlaying.userId, userId) }),
    ]);

    // Get recent activity
    const recentListening = await db.query.listeningEvents.findMany({
      where: eq(listeningEvents.userId, userId),
      orderBy: desc(listeningEvents.playedAt),
      limit: 10,
      with: {
        track: {
          with: {
            artist: true,
            album: true,
          },
        },
      },
    });

    const recentDiary = await db.query.diaryEntries.findMany({
      where: eq(diaryEntries.userId, userId),
      orderBy: desc(diaryEntries.createdAt),
      limit: 5,
    });

    const recentCollections = await db.query.collections.findMany({
      where: eq(collections.userId, userId),
      orderBy: desc(collections.updatedAt),
      limit: 5,
    });

    // Provider sync status
    const providerStatus = await Promise.all(
      ['spotify', 'apple_music', 'lastfm', 'youtube_music', 'soundcloud', 'deezer', 'tidal', 'listenbrainz'].map(async (provider) => {
        const account = await db.query.connectedAccounts.findFirst({
          where: and(
            eq(connectedAccounts.userId, userId),
            eq(connectedAccounts.provider, provider),
            eq(connectedAccounts.isActive, true),
          ),
        });
        return {
          provider,
          connected: !!account,
          lastSync: account?.lastSyncedAt?.toISOString() || null,
          eventsCount: account ? await db.select({ count: count() })
            .from(listeningEvents)
            .where(and(eq(listeningEvents.userId, userId), eq(listeningEvents.provider, provider as any))) : 0,
        };
      })
    );

    // Recent sync jobs
    const recentSyncJobs = await db.query.syncJobs.findMany({
      where: eq(syncJobs.userId, userId),
      orderBy: desc(syncJobs.startedAt),
      limit: 10,
    });

    // This week vs last week comparison
    const now = new Date();
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const lastWeekStart = new Date(weekStart.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [thisWeekListens, lastWeekListens] = await Promise.all([
      db.select({ count: count() })
        .from(listeningEvents)
        .where(and(
          eq(listeningEvents.userId, userId),
          gte(listeningEvents.playedAt, weekStart),
        )),
      db.select({ count: count() })
        .from(listeningEvents)
        .where(and(
          eq(listeningEvents.userId, userId),
          gte(listeningEvents.playedAt, lastWeekStart),
          lt(listeningEvents.playedAt, weekStart),
        )),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalTracks: totalTracksResult[0]?.count || 0,
          totalListeningEvents: totalListeningEventsResult[0]?.count || 0,
          totalDiaryEntries: totalDiaryEntriesResult[0]?.count || 0,
          totalCollections: totalCollectionsResult[0]?.count || 0,
          totalFavourites: totalFavouritesResult[0]?.count || 0,
          connectedAccounts: connectedAccountsResult[0]?.count || 0,
          activeProviders: activeProvidersResult[0]?.count || 0,
        },
        nowPlaying: nowPlayingResult ? {
          trackId: nowPlayingResult.trackId,
          source: nowPlayingResult.source,
          provider: nowPlayingResult.provider,
          isPlaying: nowPlayingResult.isPlaying,
          progressPercent: nowPlayingResult.progressPercent,
          lastUpdated: nowPlayingResult.lastUpdatedAt?.toISOString(),
        } : null,
        recentActivity: {
          listening: recentListening.map(e => ({
            id: e.id,
            track: e.track?.title,
            artist: e.track?.artist?.name,
            album: e.track?.album?.title,
            artwork: e.track?.artworkUrl,
            provider: e.provider,
            playedAt: e.playedAt?.toISOString(),
          })),
          diary: recentDiary.map(e => ({
            id: e.id,
            title: e.title,
            status: e.status,
            visibility: e.visibility,
            createdAt: e.createdAt?.toISOString(),
          })),
          collections: recentCollections.map(c => ({
            id: c.id,
            title: c.title,
            trackCount: c.trackCount,
            visibility: c.visibility,
            isFeatured: c.isFeatured,
            updatedAt: c.updatedAt?.toISOString(),
          })),
        },
        providerStatus,
        syncJobs: recentSyncJobs.map(j => ({
          id: j.id,
          provider: j.provider,
          status: j.status,
          type: j.type,
          startedAt: j.startedAt?.toISOString(),
          completedAt: j.completedAt?.toISOString(),
          eventsProcessed: j.eventsProcessed,
          eventsAdded: j.eventsAdded,
          error: j.error,
        })),
        weeklyComparison: {
          thisWeek: thisWeekListens[0]?.count || 0,
          lastWeek: lastWeekListens[0]?.count || 0,
        },
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin stats' },
      { status: 500 }
    );
  }
}