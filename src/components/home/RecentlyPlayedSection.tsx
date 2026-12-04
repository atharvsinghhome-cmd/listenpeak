'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Play, Music, Clock, ExternalLink, Heart, MoreHorizontal } from 'lucide-react';
import { cn, formatTimeAgo } from '@/lib/utils';

interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  provider: string;
  playedAt: Date;
  externalUrl?: string;
}

const mockTracks: Track[] = [
  { id: 1, title: 'Bohemian Rhapsody', artist: 'Queen', album: 'A Night at the Opera', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 15) },
  { id: 2, title: 'Stairway to Heaven', artist: 'Led Zeppelin', album: 'Led Zeppelin IV', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 45) },
  { id: 3, title: 'Sweet Child O\' Mine', artist: 'Guns N\' Roses', album: 'Appetite for Destruction', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 2) },
  { id: 4, title: 'Smells Like Teen Spirit', artist: 'Nirvana', album: 'Nevermind', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 5) },
  { id: 5, title: 'Master of Puppets', artist: 'Metallica', album: 'Master of Puppets', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 12) },
  { id: 6, title: 'Hotel California', artist: 'Eagles', album: 'Hotel California', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 24) },
  { id: 7, title: 'Comfortably Numb', artist: 'Pink Floyd', album: 'The Wall', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 36) },
  { id: 8, title: 'Enter Sandman', artist: 'Metallica', album: 'Metallica (The Black Album)', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 48) },
  { id: 9, title: 'Black Dog', artist: 'Led Zeppelin', album: 'Led Zeppelin IV', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 72) },
  { id: 10, title: 'Kashmir', artist: 'Led Zeppelin', album: 'Physical Graffiti', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', provider: 'Spotify', playedAt: new Date(Date.now() - 1000 * 60 * 60 * 96) },
];

export function RecentlyPlayedSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6"
      aria-labelledby="recently-played-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <motion.h2
          id="recently-played-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <Music className="w-5 h-5" />
          </div>
          Recently Played
        </motion.h2>
        <Link
          href="/history"
          className="btn btn-ghost btn-sm group"
        >
          View All
          <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {mockTracks.map((track, index) => (
          <motion.article
            key={track.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05, duration: 0.4 }}
            className="group track-row relative"
          >
            <Link
              href={`/track/${track.id}`}
              className="relative block aspect-square rounded-xl overflow-hidden bg-card-hover flex-shrink-0 w-20 sm:w-24"
              aria-label={`${track.title} by ${track.artist}`}
            >
              <img
                src={track.artworkUrl}
                alt={`${track.title} by ${track.artist}`}
                className="w-full h-full object-cover transition-transform duration-500 ease-spring group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <button className="w-10 h-10 rounded-full bg-accent text-black flex items-center justify-center shadow-glass transform scale-95 group-hover:scale-100 transition-transform duration-300">
                  <Play className="w-5 h-5 ml-1" />
                </button>
              </div>
            </Link>
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h3 className="text-body-sm font-semibold line-clamp-1 group-hover:text-accent transition-colors">
                  {track.title}
                </h3>
                <p className="text-body-sm text-muted line-clamp-1">{track.artist}</p>
                <p className="text-caption text-muted line-clamp-1">{track.album}</p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="badge-muted text-[10px]">
                  {track.provider}
                </span>
                <span className="text-caption text-muted">
                  {formatTimeAgo(track.playedAt)}
                </span>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link href="/history" className="btn btn-secondary">
          View Full History
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}