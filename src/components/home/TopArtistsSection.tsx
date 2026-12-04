'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { User, Music, TrendingUp, ExternalLink, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Artist {
  id: number;
  name: string;
  artworkUrl?: string;
  playCount: number;
  genres: string[];
}

const mockArtists: Artist[] = [
  { id: 1, name: 'Metallica', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 234, genres: ['Metal', 'Thrash'] },
  { id: 2, name: 'Pink Floyd', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 189, genres: ['Progressive Rock', 'Psychedelic'] },
  { id: 3, name: 'Led Zeppelin', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 167, genres: ['Classic Rock', 'Hard Rock'] },
  { id: 4, name: 'Queen', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 156, genres: ['Classic Rock', 'Arena Rock'] },
  { id: 5, name: 'Nirvana', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 134, genres: ['Grunge', 'Alternative'] },
  { id: 6, name: 'The Rolling Stones', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 112, genres: ['Classic Rock', 'Blues Rock'] },
  { id: 7, name: 'AC/DC', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 98, genres: ['Hard Rock', 'Classic Rock'] },
  { id: 8, name: 'Radiohead', artworkUrl: 'https://i.scdn.co/image/ab6761610000e5eb7c3e8a4f3b2a1c5d6e7f8a9b', playCount: 87, genres: ['Alternative', 'Experimental'] },
];

export function TopArtistsSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6"
      aria-labelledby="top-artists-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <motion.h2
          id="top-artists-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-artist">
            <User className="w-5 h-5" />
          </div>
          Top Artists
        </motion.h2>
        <Link
          href="/statistics?tab=artists"
          className="btn btn-ghost btn-sm group"
        >
          View All
          <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        {mockArtists.map((artist, index) => (
          <motion.article
            key={artist.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1 + index * 0.05, duration: 0.4 }}
            className="group relative"
          >
            <Link
              href={`/artist/${artist.id}`}
              className="relative aspect-square rounded-xl overflow-hidden bg-card-hover block"
              aria-label={artist.name}
            >
              {artist.artworkUrl ? (
                <img
                  src={artist.artworkUrl}
                  alt={artist.name}
                  className="w-full h-full object-cover transition-transform duration-500 ease-spring group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-card to-card-hover">
                  <User className="w-12 h-12 text-muted" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <div className="w-full flex items-center justify-between">
                  <div>
                    <p className="text-caption text-accent font-medium uppercase tracking-wider">
                      {artist.playCount.toLocaleString()} plays
                    </p>
                  </div>
                  <button className="w-8 h-8 rounded-full bg-black/50 text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 hover:bg-accent hover:text-black">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Link>
            <div className="mt-3 text-center">
              <h3 className="text-body-sm font-semibold line-clamp-1 group-hover:text-accent transition-colors">
                {artist.name}
              </h3>
              <p className="text-caption text-muted">{artist.playCount.toLocaleString()} plays</p>
              <div className="flex flex-wrap justify-center gap-1 mt-1">
                {artist.genres.slice(0, 2).map((genre) => (
                  <span key={genre} className="text-[10px] px-1.5 py-0.5 rounded bg-card-hover text-muted">
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link href="/statistics?tab=artists" className="btn btn-secondary">
          View All Artists
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}