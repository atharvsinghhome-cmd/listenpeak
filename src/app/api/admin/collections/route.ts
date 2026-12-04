import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { collections, collectionTracks, tracks, artists, albums } from '@/lib/db/schema';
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
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const visibility = searchParams.get('visibility') || 'all';
    const featured = searchParams.get('featured') === 'true';
    const sortBy = searchParams.get('sortBy') || 'updatedAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [eq(collections.userId, userId)];
    
    if (search) {
      conditions.push(or(
        like(collections.title, `%${search}%`),
        like(collections.description, `%${search}%`)
      )!);
    }

    if (visibility !== 'all') {
      conditions.push(eq(collections.visibility, visibility as 'public' | 'private'));
    }

    if (featured) {
      conditions.push(eq(collections.isFeatured, true));
    }

    // Get total count
    const [{ totalCount }] = await db.select({ totalCount: count() })
      .from(collections)
      .where(and(...conditions));

    // Get collections with track counts
    const collectionsData = await db.query.collections.findMany({
      where: and(...conditions),
      with: {
        collectionTracks: {
          with: {
            track: {
              with: { artist: true, album: true },
            },
            orderBy: (collectionTracks, { asc }) => [asc(collectionTracks.position)],
            limit: 4, // Preview first 4 tracks
          },
        },
      },
      orderBy: sortOrder === 'asc' ? collections[sortBy] : desc(collections[sortBy]),
      limit: parseInt(searchParams.get('limit') || '20'),
      offset: (parseInt(searchParams.get('page') || '1') - 1) * parseInt(searchParams.get('limit') || '20'),
    });

    const formattedCollections = collectionsData.map(collection => ({
      id: collection.id,
      title: collection.title,
      slug: collection.slug,
      description: collection.description,
      artworkUrl: collection.artworkUrl,
      trackCount: collection.collectionTracks?.length || 0,
      isFeatured: collection.isFeatured,
      visibility: collection.visibility,
      createdAt: collection.createdAt?.toISOString(),
      updatedAt: collection.updatedAt?.toISOString(),
      previewTracks: collection.collectionTracks?.slice(0, 4).map(ct => ({
        position: ct.position,
        track: ct.track ? {
          id: ct.track.id,
          title: ct.track.title,
          artist: ct.track.artist?.name,
          album: ct.track.album?.title,
          artworkUrl: ct.track.artworkUrl,
        } : null,
      })) || [],
    }));

    return NextResponse.json({
      success: true,
      data: {
        collections: formattedCollections,
        pagination: {
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '20'),
          totalCount,
          totalPages: Math.ceil(totalCount / parseInt(searchParams.get('limit') || '20')),
        },
      },
    });
  } catch (error) {
    console.error('Admin collections fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections' },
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
    const { title, description, artworkUrl, visibility = 'public', isFeatured = false } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // Generate slug from title
    let slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 200);

    // Check for slug collision
    let finalSlug = slug;
    let counter = 1;
    while (await db.query.collections.findFirst({
      where: eq(collections.slug, finalSlug),
    })) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    const [collection] = await db.insert(collections).values({
      userId,
      title,
      slug: finalSlug,
      description,
      artworkUrl,
      visibility: visibility as 'public' | 'private',
      isFeatured,
    }).returning({ id: collections.id, slug: collections.slug });

    return NextResponse.json({
      success: true,
      data: { id: collection.id, slug: collection.slug },
    });
  } catch (error) {
    console.error('Admin collections create error:', error);
    return NextResponse.json(
      { error: 'Failed to create collection' },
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
      return NextResponse.json({ error: 'Collection ID required' }, { status: 400 });
    }

    // If title changed, update slug
    if (updates.title) {
      let slug = updates.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 200);
      
      let finalSlug = slug;
      let counter = 1;
      while (await db.query.collections.findFirst({
        where: and(
          eq(collections.slug, finalSlug),
          sql`${collections.id} != ${parseInt(id)}`
        ),
      })) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }
      updates.slug = finalSlug;
    }

    await db.update(collections)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(collections.id, parseInt(id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin collections update error:', error);
    return NextResponse.json(
      { error: 'Failed to update collection' },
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
      return NextResponse.json({ error: 'Collection ID required' }, { status: 400 });
    }

    // Delete collection tracks first (cascade should handle this, but explicit is safer)
    await db.delete(collectionTracks).where(eq(collectionTracks.collectionId, id));
    await db.delete(collections).where(eq(collections.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin collections delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete collection' },
      { status: 500 }
    );
  }
}