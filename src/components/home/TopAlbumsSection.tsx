'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Album, Music, TrendingUp, ExternalLink, Heart, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlbumData {
  id: number;
  title: string;
  artist: string;
  artworkUrl?: string;
  playCount: number;
  releaseYear?: number;
}

const mockAlbums: AlbumData[] = [
  { id: 1, title: 'Master of Puppets', artist: 'Metallica', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 89, releaseYear: 1986 },
  { id: 2, title: 'The Dark Side of the Moon', artist: 'Pink Floyd', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 76, releaseYear: 1973 },
  { id: 3, title: 'Led Zeppelin IV', artist: 'Led Zeppelin', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 72, releaseYear: 1971 },
  { id: 4, title: 'Rust in Peace', artist: 'Megadeth', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 65, releaseYear: 1990 },
  { id: 5, title: 'Nevermind', artist: 'Nirvana', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 58, releaseYear: 1991 },
  { id: 6, title: 'Appetite for Destruction', artist: 'Guns N\' Roses', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 54, releaseYear: 1987 },
  { id: 7, title: 'The Wall', artist: 'Pink Floyd', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 49, releaseYear: 1979 },
  { id: 8, title: 'Metallica (The Black Album)', artist: 'Metallica', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', playCount: 47, releaseYear: 1991 },
];

export function TopAlbumsSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6"
      aria-labelledby="top-albums-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <motion.h2
          id="top-albums-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <Album className="w-5 h-5" />
          </div>
          Top Albums
        </motion.h2>
        <Link
          href="/statistics?tab=albums"
          className="btn btn-ghost btn-sm group"
        >
          View All
          <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        {mockAlbums.map((album, index) => (
          <motion.article
            key={album.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1 + index * 0.05, duration: 0.4 }}
            className="group relative"
          >
            <Link
              href={`/album/${album.id}`}
              className="relative aspect-square rounded-xl overflow-hidden bg-card-hover block"
              aria-label={`${album.title} by ${album.artist}`}
            >
              {album.artworkUrl ? (
                <img
                  src={album.artworkUrl}
                  alt={`${album.title} by ${album.artist}`}
                  className="w-full h-full object-cover transition-transform duration-500 ease-spring group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-card to-card-hover">
                  <Album className="w-12 h-12 text-muted" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <div className="w-full flex items-center justify-between">
                  <div>
                    <p className="text-caption text-accent font-medium uppercase tracking-wider">
                      {album.playCount} plays
                    </p>
                  </div>
                  <button className="w-8 h-8 rounded-full bg-black/50 text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 hover:bg-accent hover:text-black">
                    <Play className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </Link>
            <div className="mt-3 text-center">
              <h3 className="text-body-sm font-semibold line-clamp-1 group-hover:text-accent transition-colors">
                {album.title}
              </h3>
              <p className="text-caption text-muted">{album.artist}</p>
              <p className="text-caption text-muted">{album.playCount} plays {album.releaseYear && `• ${album.releaseYear}`}</p>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link href="/statistics?tab=albums" className="btn btn-secondary">
          View All Albums
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}