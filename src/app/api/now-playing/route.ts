import { db } from "@/lib/db";

export async function GET() {
  try {
    // Check for connected accounts and get currently playing
    const connectedAccounts = db.prepare(`
      SELECT ca.*, mp.name as provider_name
      FROM connected_accounts ca
      JOIN music_providers mp ON ca.provider_id = mp.id
      WHERE ca.is_active = 1
    `).all();

    if (connectedAccounts.length === 0) {
      return NextResponse.json({
        success: false,
        song: null,
        message: "No music platforms connected",
      });
    }

    // For demo: return the first connected account's status
    // In a real app, this would query each provider's API
    const firstAccount = connectedAccounts[0] as any;

    // Simulate currently playing data based on connected platform
    // In production, this would call the provider's API
    const nowPlaying = {
      id: Math.floor(Math.random() * 10000),
      title: getRandomTrack(firstAccount.provider_name),
      artist: getRandomArtist(firstAccount.provider_name),
      album: getRandomAlbum(firstAccount.provider_name),
      artwork_url: `https://via.placeholder.com/300x300/1a1a24/ffffff?text=${Math.random().toString(36).slice(2)}`,
      platform: firstAccount.provider_name,
      progress: Math.random() > 0.3 ? Math.round(Math.random() * 100) : undefined,
      played_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
    };

    return NextResponse.json({ success: true, song: nowPlaying });
  } catch (error) {
    console.error("Error fetching now playing:", error);
    return NextResponse.json(
      { success: false, song: null, error: "Failed to fetch now playing" },
      { status: 500 }
    );
  }
}

// Helper functions for demo data
function getRandomTrack(platform: string): string {
  const tracks: Record<string, string> = {
    Spotify: "Bohemian Rhapsody",
    Apple Music: "Stairway to Heaven",
    YouTube Music: "Smells Like Teen Spirit",
    SoundCloud: "Midnight City",
    Deezer: "Enjoy the Silence",
    TIDAL: "Master of Puppets",
  };
  return tracks[platform] || "Bohemian Rhapsody";
}

function getRandomArtist(platform: string): string {
  const artists: Record<string, string> = {
    Spotify: "Queen",
    Apple Music: "Led Zeppelin",
    YouTube Music: "Nirvana",
    SoundCloud: "M83",
    Deeche: "Depeche Mode",
    TIDAL: "Metallica",
  };
  return artists[platform] || "Queen";
}

function getRandomAlbum(platform: string): string {
  const albums: Record<string, string> = {
    Spotify: "A Night at the Opera",
    Apple Music: "Led Zeppelin IV",
    YouTube Music: "Nevermind",
    SoundCloud: "Hurtscratch",
    Deezer: "Violator",
    TIDAL: "Master of Puppets",
  };
  return albums[platform] || "A Night at the Opera";
}