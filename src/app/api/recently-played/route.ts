import { db } from "@/lib/db";

export async function GET() {
  try {
    // Get recently played listening events from the database
    const events = db.prepare(`
      SELECT le.id, le.played_at, le.source,
             t.title, t.artist, t.album, t.artwork_url, t.platform, t.platform_track_id, t.url
      FROM listening_events le
      JOIN tracks t ON le.track_id = t.id
      ORDER BY le.played_at DESC
      LIMIT 10
    `).all();

    const songs = (events as any[]).map((event: any) => ({
      id: event.id,
      title: event.title,
      artist: event.artist,
      album: event.album,
      artwork_url: event.artwork_url || `https://via.placeholder.com/300x300/1a1a24/ffffff?text=${encodeURIComponent(event.title)}`,
      platform: event.platform || "Unknown",
      played_at: event.played_at,
    }));

    return NextResponse.json({ success: true, songs });
  } catch (error) {
    console.error("Error fetching recently played:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch recently played" },
      { status: 500 }
    );
  }
}