import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { diaryEntries, tracks, artists, albums } from '@/lib/db/schema';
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
    const status = searchParams.get('status') || 'all';
    const visibility = searchParams.get('visibility') || 'all';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [eq(diaryEntries.userId, userId)];
    
    if (search) {
      conditions.push(or(
        like(diaryEntries.title, `%${search}%`),
        like(diaryEntries.body, `%${search}%`),
        sql`${diaryEntries.tags} @> ARRAY[${search}]::text[]`
      )!);
    }

    if (status !== 'all') {
      conditions.push(eq(diaryEntries.status, status as 'draft' | 'published'));
    }

    if (visibility !== 'all') {
      conditions.push(eq(diaryEntries.visibility, visibility as 'public' | 'private'));
    }

    // Get total count
    const [{ totalCount }] = await db.select({ totalCount: count() })
      .from(diaryEntries)
      .where(and(...conditions));

    // Get entries with relations
    const entries = await db.query.diaryEntries.findMany({
      where: and(...conditions),
      with: {
        track: {
          with: { artist: true, album: true },
        },
        artist: true,
        album: true,
      },
      orderBy: sortOrder === 'asc' ? diaryEntries[sortBy] : desc(diaryEntries[sortBy]),
      limit,
      offset,
    });

    const formattedEntries = entries.map(entry => ({
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      body: entry.body,
      bodyHtml: entry.bodyHtml,
      imageUrl: entry.imageUrl,
      mood: entry.mood,
      tags: entry.tags,
      status: entry.status,
      visibility: entry.visibility,
      publishedAt: entry.publishedAt?.toISOString(),
      createdAt: entry.createdAt?.toISOString(),
      updatedAt: entry.updatedAt?.toISOString(),
      track: entry.track ? {
        id: entry.track.id,
        title: entry.track.title,
        artist: entry.track.artist?.name,
        album: entry.track.album?.title,
        artworkUrl: entry.track.artworkUrl,
      } : null,
      artist: entry.artist ? {
        id: entry.artist.id,
        name: entry.artist.name,
      } : null,
      album: entry.album ? {
        id: entry.album.id,
        title: entry.album.title,
      } : null,
    }));

    return NextResponse.json({
      success: true,
      data: {
        entries: formattedEntries,
        pagination: {
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '20'),
          totalCount,
          totalPages: Math.ceil(totalCount / parseInt(searchParams.get('limit') || '20')),
        },
      },
    });
  } catch (error) {
    console.error('Admin diary fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch diary entries' },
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
    const { title, body: bodyText, imageUrl, imageAlt, mood, tags, status = 'draft', visibility = 'private', trackId, artistId, albumId } = body;

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 200);

    // Check for slug collision
    let finalSlug = slug;
    let counter = 1;
    while (await db.query.diaryEntries.findFirst({
      where: eq(diaryEntries.slug, finalSlug),
    })) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    // Convert markdown to HTML (in production, use a proper markdown library)
    const bodyHtml = bodyText
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/\n\n/gim, '</p><p>')
      .replace(/\n/gim, '<br>');

    const [entry] = await db.insert(diaryEntries).values({
      userId,
      slug: finalSlug,
      title,
      body: bodyText,
      bodyHtml: `<p>${bodyHtml}</p>`,
      imageUrl,
      imageAlt,
      mood,
      tags: tags || [],
      status: status as 'draft' | 'published',
      visibility: visibility as 'public' | 'private',
      trackId: trackId ? parseInt(trackId) : null,
      artistId: artistId ? parseInt(artistId) : null,
      albumId: albumId ? parseInt(albumId) : null,
      publishedAt: status === 'published' ? new Date() : null,
    }).returning({ id: diaryEntries.id, slug: diaryEntries.slug });

    return NextResponse.json({
      success: true,
      data: { id: entry.id, slug: entry.slug },
    });
  } catch (error) {
    console.error('Admin diary create error:', error);
    return NextResponse.json(
      { error: 'Failed to create diary entry' },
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
      return NextResponse.json({ error: 'Entry ID required' }, { status: 400 });
    }

    // If publishing for the first time, set publishedAt
    if (updates.status === 'published') {
      const existing = await db.query.diaryEntries.findFirst({
        where: eq(diaryEntries.id, parseInt(id)),
      });
      
      if (existing && existing.status === 'draft') {
        updates.publishedAt = new Date();
      }
    }

    // If title changed, update slug
    if (updates.title) {
      const slug = updates.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 200);
      
      // Check for collision
      let finalSlug = slug;
      let counter = 1;
      while (await db.query.diaryEntries.findFirst({
        where: and(
          eq(diaryEntries.slug, finalSlug),
          // Exclude current entry
          sql`${diaryEntries.id} != ${parseInt(id)}`
        ),
      })) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }
      updates.slug = finalSlug;
    }

    // Convert markdown to HTML if body changed
    if (updates.body) {
      updates.bodyHtml = `<p>${updates.body
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/\n\n/gim, '</p><p>')
        .replace(/\n/gim, '<br>')}</p>`;
    }

    await db.update(diaryEntries)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(diaryEntries.id, parseInt(id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin diary update error:', error);
    return NextResponse.json(
      { error: 'Failed to update diary entry' },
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
      return NextResponse.json({ error: 'Entry ID required' }, { status: 400 });
    }

    await db.delete(diaryEntries).where(eq(diaryEntries.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin diary delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete diary entry' },
      { status: 500 }
    );
  }
}