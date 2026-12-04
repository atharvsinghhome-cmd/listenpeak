'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { FolderKanban, Music, Star, Play, ExternalLink, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Collection {
  id: number;
  title: string;
  slug: string;
  description: string;
  artworkUrl?: string;
  trackCount: number;
  isFeatured: boolean;
  visibility: 'public' | 'private';
  updatedAt: Date;
}

const mockCollections: Collection[] = [
  {
    id: 1,
    title: 'THE ROCK ARCHIVE',
    slug: 'the-rock-archive',
    description: '100 tracks. Decades of noise. A curated collection spanning classic rock, metal, grunge, alternative, progressive, and more.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 100,
    isFeatured: true,
    visibility: 'public',
    updatedAt: new Date(),
  },
  {
    id: 2,
    title: 'Metal Essentials',
    slug: 'metal-essentials',
    description: 'The heaviest, most essential metal tracks from the 80s to today. Thrash, death, black, progressive — all the classics.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 47,
    isFeatured: true,
    visibility: 'public',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
  },
  {
    id: 3,
    title: 'Grunge & Alternative 90s',
    slug: 'grunge-alternative-90s',
    description: 'Seattle sound and beyond. Nirvana, Pearl Jam, Soundgarden, Alice in Chains, and the alternative explosion.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 32,
    isFeatured: true,
    visibility: 'public',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
  },
  {
    id: 4,
    title: 'Progressive Masterpieces',
    slug: 'progressive-masterpieces',
    description: 'Complex compositions, odd time signatures, and musical journeys. Rush, Tool, Yes, King Crimson, and more.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 28,
    isFeatured: false,
    visibility: 'public',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
  },
];

export function FeaturedCollections() {
  const featuredCollections = mockCollections.filter(c => c.isFeatured);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6"
      aria-labelledby="collections-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <motion.h2
          id="collections-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <FolderKanban className="w-5 h-5" />
          </div>
          Featured Collections
        </motion.h2>
        <Link
          href="/collections"
          className="btn btn-ghost btn-sm group"
        >
          Browse All
          <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {featuredCollections.length === 0 ? (
        <div className="empty-state">
          <FolderKanban className="empty-state-icon" />
          <h3 className="empty-state-title">No featured collections</h3>
          <p className="empty-state-description">Create collections in the admin panel and mark them as featured to showcase them here.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCollections.map((collection, index) => (
            <motion.article
              key={collection.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.1 + index * 0.08, duration: 0.4 }}
              className="group relative"
            >
              <Link
                href={`/collections/${collection.slug}`}
                className="block glass-card-hover overflow-hidden transition-all duration-300 hover:shadow-glass-lg"
              >
                {/* Artwork */}
                <div className="relative aspect-square overflow-hidden bg-card-hover">
                  {collection.artworkUrl ? (
                    <img
                      src={collection.artworkUrl}
                      alt={collection.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-spring group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-card to-card-hover">
                      <FolderKanban className="w-16 h-16 text-muted" />
                    </div>
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <div className="w-full flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="badge-accent">
                          <Music className="w-3 h-3" />
                          {collection.trackCount} tracks
                        </span>
                        {collection.isFeatured && (
                          <span className="badge-accent">
                            <Star className="w-3 h-3" />
                            Featured
                          </span>
                        )}
                      </div>
                      <button className="w-10 h-10 rounded-full bg-accent text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 hover:bg-accent/90 hover:scale-105 shadow-glass">
                        <Play className="w-5 h-5 ml-1" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 pt-3">
                  <h3 className="text-body font-semibold line-clamp-1 mb-1 group-hover:text-accent transition-colors">
                    {collection.title}
                  </h3>
                  <p className="text-body-sm text-muted line-clamp-2 mb-3">
                    {collection.description}
                  </p>
                  <div className="flex items-center justify-between text-caption text-muted">
                    <span>Updated {formatRelativeTime(collection.updatedAt)}</span>
                    <span className="flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" />
                      View
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      )}

      <div className="mt-6 text-center">
        <Link href="/collections" className="btn btn-secondary">
          View All Collections
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </motion.section>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor(diffMs / (1000 * 60));

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return `${Math.floor(diffDays / 7)}w ago`;
}