import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { tracks, artists, albums, listeningEvents, favourites } from '@/lib/db/schema';
import { eq, and, desc, like, or, count, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '25');
    const search = searchParams.get('search') || '';
    const genre = searchParams.get('genre') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const favouritesOnly = searchParams.get('favouritesOnly') === 'true';

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];
    
    if (search) {
      conditions.push(or(
        like(tracks.title, `%${search}%`),
        like(artists.name, `%${search}%`),
        like(albums.title, `%${search}%`)
      )!);
    }

    if (genre) {
      conditions.push(sql`${tracks.genres} @> ARRAY[${genre}]::text[]`);
    }

    if (favouritesOnly) {
      conditions.push(
        sql`EXISTS (SELECT 1 FROM ${favourites} WHERE ${favourites}.track_id = ${tracks}.id AND ${favourites}.user_id = ${userId})`
      );
    }

    // Build query
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [{ totalCount }] = await db.select({ totalCount: count() })
      .from(tracks)
      .leftJoin(artists, eq(tracks.artistId, artists.id))
      .leftJoin(albums, eq(tracks.albumId, albums.id))
      .where(whereClause);

    // Get tracks with relations
    const tracksData = await db.query.tracks.findMany({
      where: whereClause,
      with: {
        artist: true,
        album: true,
        favourites: {
          where: eq(favourites.userId, userId),
          limit: 1,
        },
        listeningEvents: {
          where: eq(listeningEvents.userId, userId),
          orderBy: desc(listeningEvents.playedAt),
          limit: 1,
        },
      },
      orderBy: sortOrder === 'asc' ? tracks[sortBy] : desc(tracks[sortBy]),
      limit,
      offset,
    });

    const formattedTracks = tracksData.map(track => ({
      id: track.id,
      title: track.title,
      artist: track.artist?.name,
      album: track.album?.title,
      artworkUrl: track.artworkUrl,
      durationMs: track.durationMs,
      genres: track.genres,
      releaseYear: track.releaseYear,
      playCount: track.listeningEvents?.length || 0,
      isFavourite: track.favourites?.length > 0,
      favouriteRating: track.favourites?.[0]?.rating,
      createdAt: track.createdAt?.toISOString(),
      lastPlayed: track.listeningEvents?.[0]?.playedAt?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: {
        tracks: formattedTracks,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
    });
  } catch (error) {
    console.error('Admin music fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tracks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const body = await request.json();
    const { title, artist, album, artworkUrl, durationMs, genres, releaseYear, externalIds } = body;

    if (!title || !artist) {
      return NextResponse.json({ error: 'Title and artist are required' }, { status: 400 });
    }

    // Find or create artist
    let artistId: number;
    const existingArtist = await db.query.artists.findFirst({
      where: eq(artists.normalizedName, artist.toLowerCase().replace(/[^a-z0-9]/g, '')),
    });

    if (existingArtist) {
      artistId = existingArtist.id;
    } else {
      const [newArtist] = await db.insert(artists).values({
        name: artist,
        normalizedName: artist.toLowerCase().replace(/[^a-z0-9]/g, ''),
        artworkUrl: body.artistArtworkUrl,
        genres: body.artistGenres || [],
      }).returning({ id: artists.id });
      artistId = newArtist.id;
    }

    // Find or create album
    let albumId: number | null = null;
    if (album) {
      const existingAlbum = await db.query.albums.findFirst({
        where: and(
          eq(albums.artistId, artistId),
          eq(albums.normalizedTitle, album.toLowerCase().replace(/[^a-z0-9]/g, '')),
        ),
      });

      if (existingAlbum) {
        albumId = existingAlbum.id;
      } else {
        const [newAlbum] = await db.insert(albums).values({
          artistId,
          title: album,
          normalizedTitle: album.toLowerCase().replace(/[^a-z0-9]/g, ''),
          releaseYear,
          artworkUrl,
          externalIds: {},
        }).returning({ id: albums.id });
        albumId = newAlbum.id;
      }
    }

    // Create track
    const [track] = await db.insert(tracks).values({
      artistId,
      albumId,
      title,
      normalizedTitle: title.toLowerCase().replace(/[^a-z0-9]/g, ''),
      durationMs,
      artworkUrl,
      genres: genres || [],
      releaseYear,
      externalIds: externalIds || {},
    }).returning({ id: tracks.id });

    return NextResponse.json({
      success: true,
      data: { id: track.id },
    });
  } catch (error) {
    console.error('Admin music create error:', error);
    return NextResponse.json(
      { error: 'Failed to create track' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get('id') || '0');

    if (!id) {
      return NextResponse.json({ error: 'Track ID required' }, { status: 400 });
    }

    await db.delete(tracks).where(eq(tracks.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin music delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete track' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Track ID required' }, { status: 400 });
    }

    await db.update(tracks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tracks.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin music update error:', error);
    return NextResponse.json(
      { error: 'Failed to update track' },
      { status: 500 }
    );
  }
}