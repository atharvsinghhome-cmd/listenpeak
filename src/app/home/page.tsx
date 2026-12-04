"use client";

import { notFound, useEffect, useState } from "react";
import Link from "next/link";
import { LuMusic, LuHistory, LuStar, LuSearch, LuRefreshCw, LuDownload } from "react-icons/lu";
import { db } from "@/lib/db";

interface NowPlayingSong {
  id: number;
  title: string;
  artist: string;
  album: string;
  artwork_url: string;
  platform: string;
  progress?: number;
  played_at: string;
}

interface RecentlyPlayedSong {
  id: number;
  title: string;
  artist: string;
  album: string;
  artwork_url: string;
  platform: string;
  played_at: string;
}

export default function HomePage() {
  const [nowPlaying, setNowPlaying] = useState<NowPlayingSong | null>(null);
  const [recentlyPlayed, setRecentlyPlayed] = useState<RecentlyPlayedSong[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch currently playing song
  useEffect(() => {
    fetchCurrentlyPlaying();
    // Set up interval to check for updates
    const intervalId = setInterval(fetchCurrentlyPlaying, 5000);
    return () => clearInterval(intervalId);
  }, []);

  // Fetch recently played songs
  useEffect(() => {
    fetchRecentlyPlayed();
  }, []);

  async function fetchCurrentlyPlaying() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/now-playing", {
        cache: "no-store",
      });
      const data = await response.json();
      
      if (data.success && data.song) {
        setNowPlaying({
          id: data.song.id,
          title: data.song.title,
          artist: data.song.artist,
          album: data.song.album,
          artwork_url: data.song.artwork_url,
          platform: data.song.platform,
          progress: data.song.progress,
          played_at: data.song.played_at,
        });
        setLastUpdated(new Date());
      } else {
        // No song currently playing, show last played
        setNowPlaying(null);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error("Error fetching now playing:", error);
      setIsLoading(false);
    }
  }

  async function fetchRecentlyPlayed() {
    try {
      const response = await fetch("/api/recently-played", {
        cache: "no-store",
      });
      const data = await response.json();
      
      if (data.success && data.songs) {
        setRecentlyPlayed(data.songs);
      }
    } catch (error) {
      console.error("Error fetching recently played:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass-card p-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-glow)] flex items-center justify-center">
              <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 7c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 4c-1.7 0-3.08.87-3.68 2h7.32c-.6 1.13-2 2-3.68 2C15 15.87 13.2 15 12 15z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tick">LISTEN PEAK</h2>
              <p className="text-[var(--muted)]">Loading your music...</p>
            </div>
          </div>
          <p className="text-[var(--muted)] mt-4">Connect your music platforms to see what you're listening to.</p>
        </div>
      </div>
    );
  }

  // Custom caption system
  const captionsMap: Record<string, string> = {
    "The Unforgiven": "I dub thee unforgiven.",
    "Bohemian Rhapsody": "Rock on, darling.",
    "Stairway to Heaven": "When she gets here, she knows",
  };

  const defaultCaptions: string[] = [
    "I dub thee unforgiven.",
    "Another day, another questionable musical decision.",
    "The world can wait.",
    "Currently unavailable for normal human interaction.",
    "Some songs just understand.",
  ];

  // Get caption for a song
  const getCaption = (title: string): string => {
    // Check custom captions first
    if (captionsMap[title]) {
      return captionsMap[title];
    }
    // Return random default caption
    return defaultCaptions[Math.floor(Math.random() * defaultCaptions.length)];
  };

  // Format played-at time
  const formatTime = (playedAt: string) => {
    const date = new Date(playedAt);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    
    if (diffMinutes < 1) {
      return "Just now";
    } else if (diffMinutes < 60) {
      return `${diffMinutes} min ago`;
    } else if (diffMinutes < 1440) {
      const diffHours = Math.floor(diffMinutes / 60);
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    } else {
      const diffDays = Math.floor(diffMinutes / 1440);
      return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--foreground)]">
      {/* Header with headline */}
      <header className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-lg py-6">
        <div className="max-w-[1600px] mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-glow)] flex items-center justify-center">
              <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 7c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 4c-1.7 0-3.08.87-3.68 2h7.32c-.6 1.13-2 2-3.68 2C15 15.87 13.2 15 12 15zM2 4.8C2 3.24 3.24 2 4.8 2h14.4c1.56 0 2.81. 3.52.8l7.18 7.18c.39.39.39 1.02 0 1.41l-7.18 7.18c-.88.88-2.05.89-2.93-.02L18.8 15H5.2l-.76 7.18c-.12.54-.38 1.02-.74 1.41L4.8 21.8C3.34 22.96 1.8 22.39 1.2 21.35l-1.19-1.18C1.63 19.09 2 16.68 2 14.8V4.8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tighter">
              listen to what i'm listening to
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[var(--muted)] text-sm">Last updated: 
              {lastUpdated ? 
                lastUpdated.toLocaleTimeString([], { 
                  minute: '2-digit', 
                  hour: '2-digit' 
                }) 
                : "Just now"
              }
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-[1600px] mx-auto py-12 px-6">

        {/* Currently Playing Section */}
        <section className="mb-12">
          {nowPlaying ? (
            <div className="glass-card p-6 md:p-8">
              {/* Progress bar */}
              <div className="mb-4">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: nowPlaying.progress || 0 }} />
                </div>
                <p className="text-[var(--muted)] text-xs mt-2">
                  {nowPlaying.progress ? `${Math.round(nowPlaying.progress)}% listened` : "Progress unknown"}
                </p>
              </div>

              {/* Artwork */}
              <div className="relative mb-6">
                <img 
                  src={nowPlaying.artwork_url}
                  alt={nowPlaying.title}
                  className="w-full h-64 md:h-[400px] object-cover rounded-2xl border border-[var(--border)]"
                  loading="lazy"
                />
                <div className="absolute inset-0 rounded-2xl opacity-60 bg-gradient-to-t from-black to-transparent"></div>
              </div>

              {/* Song info */}
              <div className="text-center">
                <h2 className="text-2xl font-bold tracking-tight mb-2">
                  {nowPlaying.title}
                </h2>
                <p className="text-[var(--accent)] text-lg font-medium">
                  {nowPlaying.artist}
                </p>
                <p className="text-[var(--muted)] text-sm mt-1">
                  {nowPlaying.album && `from ${nowPlaying.album}`}
                </p>
              </div>

              {/* Platform and controls */}
              <div className="flex flex-col sm:flex-row justify-center gap-3 mt-4">
                <span className="text-[var(--muted)] text-sm platform-tag">
                  {nowPlaying.platform}
                </span>
                <Link
                  href={nowPlaying.url || "#"}
                  PassHref={false}
                  className="btn btn-primary btn-lg">
                  OPEN FULL SONG
                </Link>
              </div>
            </div>
          ) : (
            // No song playing - show last played
            <div className="glass-card p-6 md:p-8 text-center">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--muted)] to-[var(--bg)] flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-[var(--muted)]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7L8 5zM12 3v6h6V3h-6zm0 3v6h6v-6H12zm6.75 9.25l3 3L19 7l-3 3-1.43-1.43L14 10.61V5h2v5.61l-1.07 1.07L17.67 8.5l-3.35 3.35L22 12.75l-5.75 2.25L16 17l2.58 1.11L12 21l-5-2.08l-1.45 1.45L8.53 16l3.35-3.35L5 12.75l5.75-2.25L1 7l1.43 1.43L5.75 5l6.75 6.75z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">No music currently playing</h3>
              <p className="text-[var(--muted)] mb-4">Your music will appear here when you start listening on one of your connected platforms.</p>
              <p className="text-[var(--muted)]">
                Showing <strong>last played song</strong> instead
              </p>
            </div>
          )}

          {/* Custom caption */}
          {nowPlaying && (
            <div className="mt-6 pt-6 border-t border-[var(--border)]">
              <p className="text-[var(--accent)] text-sm font-medium uppercase tracking-widest">
                {getCaption(nowPlaying.title)}
              </p>
            </div>
          )}
        </section>

        {/* Recently Played Section */}
        <section>
          <h2 className="text-xl font-bold mb-6">RECENTLY PLAYED</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentlyPlayed.slice(0, 10).map((song) => (
              <div
                key={song.id}
                className="glass-card p-4 hover:glass-card-hover transition-all duration-300 cursor-pointer"
                onClick={() => window.open(song.url || "#", "_blank")}
              >
                <div className="relative w-full h-40 mb-3">
                  <img 
                    src={song.artwork_url}
                    alt={song.title}
                    className="w-full h-full rounded-xl object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 rounded-xl opacity-70 bg-black"></div>
                </div>

                <div>
                  <h3 className="text-sm font-medium line-clamp-1">{song.title}</h3>
                  <p className="text-[var(--muted)] text-xs line-clamp-1">
                    {song.artist}
                  </p>
                  <p className="text-[var(--muted)] text-xs mt-1">
                    {song.album && `• ${song.album}`}
                  </p>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-[var(--muted)] text-xs platform-tag">
                    {song.platform}
                  </span>
                  <span className="text-[var(--muted)] text-xs">
                    {formatTime(song.played_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Show more text if less than 10 songs */}
          {recentlyPlayed.length < 10 && (
            <p className="text-center text-[var(--muted)] mt-4">
              Only {recentlyPlayed.length} song{'s'.repeat(recentlyPlayed.length !== 1)} in history
            </p>
          )}
        </section>

      </main>
    </div>
  );
}