import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import db from "@/lib/db";

// GET - Show admin login page or dashboard based on auth status
export async function GET(request: Request) {
  const session = await auth();

  if (!session) {
    // Show login page
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Show dashboard
  try {
    const userId = (session as any).userId;

    // Get stats
    const totalTracks = db.prepare("SELECT COUNT(*) as count FROM tracks").get() as any;
    const totalRecommendations = db.prepare("SELECT COUNT(*) as count FROM recommendations").get() as any;
    const pendingRecommendations = db.prepare("SELECT COUNT(*) as count FROM recommendations WHERE status = 'PENDING'").get() as any;
    const totalListened = db.prepare("SELECT COUNT(*) as count FROM listened_tracks").get() as any;
    const totalFavourites = db.prepare("SELECT COUNT(*) as count FROM favourites").get() as any;
    const totalConnected = db.prepare("SELECT COUNT(*) as count FROM connected_accounts").get() as any;

    // Recent recommendation activity
    const recentRecommendations = db.prepare(`
      SELECT r.*, u.username as submitter_username
      FROM recommendations r
      LEFT JOIN users u ON r.submitter_nickname = u.username
      ORDER BY r.submitted_at DESC
      LIMIT 5
    `).all();

    // Recently marked listened
    const recentlyListened = db.prepare(`
      SELECT lt.*, t.title, t.artist, t.album, t.artwork_url
      FROM listened_tracks lt
      JOIN tracks t ON lt.track_id = t.id
      ORDER BY lt.listened_at DESC
      LIMIT 5
    `).all();

    // Songs awaiting review
    const awaitingReview = db.prepare(`
      SELECT r.id, r.title, r.artist, r.status, r.submitted_at
      FROM recommendations r
      WHERE r.status = 'PENDING'
      ORDER BY r.submitted_at ASC
      LIMIT 10
    `).all();

    return NextResponse.json({
      success: true,
      user: session.user,
      stats: {
        totalTracks: totalTracks?.count || 0,
        totalRecommendations: totalRecommendations?.count || 0,
        pendingRecommendations: pendingRecommendations?.count || 0,
        totalListened: totalListened?.count || 0,
        totalFavourites: totalFavourites?.count || 0,
        totalConnected: totalConnected?.count || 0,
      },
      recentRecommendations,
      recentlyListened,
      awaitingReview,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load dashboard" },
      { status: 500 }
    );
  }
}