import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { nowPlaying, manualOverrides, listeningEvents, tracks, connectedAccounts } from '@/lib/db/schema';
import { eq, and, desc, lt, gt, isNull } from 'drizzle-orm';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

interface NowPlayingResponse {
  success: boolean;
  data?: {
    track?: {
      id: number;
      title: string;
      artist: string;
      album: string;
      artworkUrl: string;
      durationMs: number;
      externalUrl?: string;
    };
    progressMs: number;
    progressPercent: number;
    isPlaying: boolean;
    source: 'manual_override' | 'automatic' | 'last_known' | 'unavailable';
    provider?: string;
    lastUpdated: string;
    expiresAt?: string;
    override?: {
      id: number;
      title: string;
      artist: string;
      album?: string;
      artworkUrl?: string;
      externalUrl?: string;
      statusMessage?: string;
      expiresAt: string;
    };
  };
  error?: string;
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized',
      }, { status: 401 });
    }

    const userId = parseInt(session.user.id);

    // 1. Check for active manual override
    const override = await db.query.manualOverrides.findFirst({
      where: and(
        eq(manualOverrides.userId, userId),
        eq(manualOverrides.isActive, true),
        gt(manualOverrides.expiresAt, new Date())
      ),
      orderBy: desc(manualOverrides.createdAt),
    });

    if (override) {
      // Check if override has associated track
      let track = null;
      if (override.trackId) {
        track = await db.query.tracks.findFirst({
          where: eq(tracks.id, override.trackId),
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          track: track ? {
            id: track.id,
            title: override.title || track.title,
            artist: override.artist || track.artist,
            album: override.album || track.album || '',
            artworkUrl: override.artworkUrl || track.artworkUrl || '',
            durationMs: track.durationMs || 0,
            externalUrl: override.externalUrl || track.externalIds?.spotify,
          } : {
            id: 0,
            title: override.title,
            artist: override.artist,
            album: override.album || '',
            artworkUrl: override.artworkUrl || '',
            durationMs: 0,
            externalUrl: override.externalUrl,
          },
          progressMs: 0,
          progressPercent: 0,
          isPlaying: true,
          source: 'manual_override',
          provider: 'Manual',
          lastUpdated: override.updatedAt.toISOString(),
          expiresAt: override.expiresAt.toISOString(),
          override: {
            id: override.id,
            title: override.title,
            artist: override.artist,
            album: override.album,
            artworkUrl: override.artworkUrl,
            externalUrl: override.externalUrl,
            statusMessage: override.statusMessage,
            expiresAt: override.expiresAt.toISOString(),
          },
        },
      });
    }

    // 2. Check for automatic now playing from connected accounts
    const np = await db.query.nowPlaying.findFirst({
      where: eq(nowPlaying.userId, userId),
    });

    if (np && np.trackId && np.source === 'automatic') {
      const track = await db.query.tracks.findFirst({
        where: eq(tracks.id, np.trackId),
      });

      if (track) {
        return NextResponse.json({
          success: true,
          data: {
            track: {
              id: track.id,
              title: track.title,
              artist: track.artist.name,
              album: track.album?.title || '',
              artworkUrl: track.artworkUrl || '',
              durationMs: track.durationMs || 0,
              externalUrl: track.externalIds?.spotify,
            },
            progressMs: np.progressMs || 0,
            progressPercent: np.progressPercent || 0,
            isPlaying: np.isPlaying || false,
            source: 'automatic',
            provider: np.provider,
            lastUpdated: np.lastUpdatedAt.toISOString(),
            expiresAt: np.expiresAt?.toISOString(),
          },
        });
      }
    }

    // 3. Fall back to last known listening event
    const lastEvent = await db.query.listeningEvents.findFirst({
      where: eq(listeningEvents.userId, userId),
      orderBy: desc(listeningEvents.playedAt),
      with: {
        track: {
          with: {
            artist: true,
            album: true,
          },
        },
      },
    });

    if (lastEvent && lastEvent.track) {
      const track = lastEvent.track;
      return NextResponse.json({
        success: true,
        data: {
          track: {
            id: track.id,
            title: track.title,
            artist: track.artist.name,
            album: track.album?.title || '',
            artworkUrl: track.artworkUrl || '',
            durationMs: track.durationMs || 0,
            externalUrl: track.externalIds?.spotify,
          },
          progressMs: 0,
          progressPercent: 0,
          isPlaying: false,
          source: 'last_known',
          provider: lastEvent.provider,
          lastUpdated: lastEvent.playedAt.toISOString(),
        },
      });
    }

    // 4. No data available
    return NextResponse.json({
      success: true,
      data: {
        track: null,
        progressMs: 0,
        progressPercent: 0,
        isPlaying: false,
        source: 'unavailable',
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching now playing:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch now playing',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized',
      }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const body = await request.json();
    const { title, artist, album, artworkUrl, externalUrl, statusMessage, expiresInMinutes = 60 } = body;

    if (!title || !artist) {
      return NextResponse.json({
        success: false,
        error: 'Title and artist are required',
      }, { status: 400 });
    }

    // Deactivate existing overrides
    await db.update(manualOverrides)
      .set({ isActive: false })
      .where(and(
        eq(manualOverrides.userId, userId),
        eq(manualOverrides.isActive, true)
      ));

    // Create new override
    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
    
    const [override] = await db.insert(manualOverrides).values({
      userId,
      title,
      artist,
      album,
      artworkUrl,
      externalUrl,
      statusMessage,
      expiresAt,
      isActive: true,
    }).returning();

    // Update nowPlaying record
    await db.insert(nowPlaying).values({
      userId,
      source: 'manual_override',
      lastUpdatedAt: new Date(),
      expiresAt,
    }).onConflictDoUpdate({
      target: nowPlaying.userId,
      set: {
        source: 'manual_override',
        lastUpdatedAt: new Date(),
        expiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: override.id,
        title: override.title,
        artist: override.artist,
        album: override.album,
        artworkUrl: override.artworkUrl,
        externalUrl: override.externalUrl,
        statusMessage: override.statusMessage,
        expiresAt: override.expiresAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('Error creating manual override:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create manual override',
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized',
      }, { status: 401 });
    }

    const userId = parseInt(session.user.id);

    // Deactivate all manual overrides
    await db.update(manualOverrides)
      .set({ isActive: false })
      .where(and(
        eq(manualOverrides.userId, userId),
        eq(manualOverrides.isActive, true)
      ));

    // Update nowPlaying to fall back to automatic
    await db.update(nowPlaying)
      .set({
        source: 'automatic',
        lastUpdatedAt: new Date(),
        expiresAt: null,
      })
      .where(eq(nowPlaying.userId, userId));

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Error cancelling manual override:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to cancel manual override',
    }, { status: 500 });
  }
}