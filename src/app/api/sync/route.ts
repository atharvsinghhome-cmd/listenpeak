import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { SyncJobManager, triggerUserSync } from '@/lib/sync/sync-jobs';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const body = await request.json();
    const { provider, type = 'incremental' } = body;

    if (!provider) {
      return NextResponse.json({ error: 'Provider required' }, { status: 400 });
    }

    const result = await triggerUserSync(userId, provider, type);
    
    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Sync trigger error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Sync failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');

    // In a real implementation, you'd query the database for sync jobs
    // For now, return mock data
    return NextResponse.json({
      success: true,
      data: {
        jobs: [
          {
            id: 1,
            provider: 'spotify',
            status: 'completed',
            type: 'incremental',
            startedAt: new Date(Date.now() - 3600000).toISOString(),
            completedAt: new Date(Date.now() - 3500000).toISOString(),
            eventsProcessed: 45,
            eventsAdded: 12,
            eventsSkipped: 33,
          },
          {
            id: 2,
            provider: 'lastfm',
            status: 'completed',
            type: 'full',
            startedAt: new Date(Date.now() - 86400000).toISOString(),
            completedAt: new Date(Date.now() - 86300000).toISOString(),
            eventsProcessed: 1234,
            eventsAdded: 1234,
            eventsSkipped: 0,
          },
        ],
      },
    });
  } catch (error) {
    console.error('Sync jobs fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sync jobs' },
      { status: 500 }
    );
  }
}