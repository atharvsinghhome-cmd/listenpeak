'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  FolderKanban,
  Music,
  Star,
  Play,
  ExternalLink,
  ChevronRight,
  Search,
  Filter,
  Plus,
  Grid,
  List,
  Loader2,
  Eye,
  Lock,
  Calendar,
  Hash,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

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
  createdAt: Date;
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
    createdAt: new Date('2024-01-15'),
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
    createdAt: new Date('2024-02-01'),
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
    createdAt: new Date('2024-02-15'),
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
    createdAt: new Date('2024-03-01'),
  },
  {
    id: 5,
    title: 'Classic Rock Legends',
    slug: 'classic-rock-legends',
    description: 'The giants of classic rock. Led Zeppelin, Pink Floyd, The Rolling Stones, Queen, AC/DC, and more.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 41,
    isFeatured: false,
    visibility: 'public',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    createdAt: new Date('2024-03-15'),
  },
  {
    id: 6,
    title: 'Private Favorites',
    slug: 'private-favorites',
    description: 'My personal secret stash. Not for public consumption.',
    artworkUrl: null,
    trackCount: 15,
    isFeatured: false,
    visibility: 'private',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    createdAt: new Date('2024-04-01'),
  },
];

export function CollectionsClient() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVisibility, setFilterVisibility] = useState<'all' | 'public' | 'private'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'tracks'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      setCollections(mockCollections);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const filteredCollections = collections
    .filter(collection => {
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        return (
          collection.title.toLowerCase().includes(search) ||
          collection.description.toLowerCase().includes(search)
        );
      }
      return true;
    })
    .filter(collection => {
      if (filterVisibility !== 'all') {
        return collection.visibility === filterVisibility;
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.updatedAt.getTime() - a.updatedAt.getTime();
        case 'oldest':
          return a.updatedAt.getTime() - b.updatedAt.getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'tracks':
          return b.trackCount - a.trackCount;
      }
    });

  const hasActiveFilters = searchQuery || filterVisibility !== 'all';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-display-sm font-display font-bold gradient-text">Collections</h1>
            <p className="text-body text-muted">Curated music collections and personal playlists</p>
          </div>
        </div>
        
        <Link href="/admin/collections/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          New Collection
        </Link>
      </div>

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search collections..."
              className="input pl-10"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterVisibility}
              onChange={(e) => setFilterVisibility(e.target.value as any)}
              className="input w-40"
            >
              <option value="all">All</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="input w-40"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title A-Z</option>
              <option value="tracks">Most Tracks</option>
            </select>

            <div className="flex items-center gap-1 border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={cn('p-2 transition-colors', viewMode === 'grid' ? 'bg-accent text-black' : 'text-muted hover:text-foreground')}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn('p-2 transition-colors', viewMode === 'list' ? 'bg-accent text-black' : 'text-muted hover:text-foreground')}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn('btn btn-ghost', hasActiveFilters && 'text-accent border-accent/30')}
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-accent" />}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Collections Grid/List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={cn('space-y-4', viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : '')}
      >
        {isLoading ? (
          <div className={viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : ''}>
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-4 animate-pulse"
              >
                <div className="skeleton aspect-square w-full rounded-xl mb-4" />
                <div className="skeleton h-6 w-3/4 rounded-lg mb-2" />
                <div className="skeleton h-4 w-1/2 rounded-lg mb-2" />
                <div className="skeleton h-4 w-1/3 rounded-lg" />
              </motion.div>
            ))}
          </div>
        ) : filteredCollections.length === 0 ? (
          <div className="empty-state glass-card p-12 col-span-full">
            <FolderKanban className="empty-state-icon" />
            <h3 className="empty-state-title">
              {hasActiveFilters ? 'No collections match your filters' : 'No collections yet'}
            </h3>
            <p className="empty-state-description">
              {hasActiveFilters
                ? 'Try adjusting your filters or search terms.'
                : 'Create your first collection to organize your favorite tracks.'}
            </p>
            {!hasActiveFilters && (
              <Link href="/admin/collections/new" className="btn btn-primary mt-4">
                <Plus className="w-4 h-4" />
                Create Collection
              </Link>
            )}
            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterVisibility('all');
                }}
                className="btn btn-primary mt-4"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {filteredCollections.map((collection, index) => (
              <motion.article
                key={collection.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.05 + index * 0.03, duration: 0.4 }}
                className={cn('group relative', viewMode === 'list' ? 'flex gap-6 p-4' : 'flex flex-col')}
              >
                <Link
                  href={`/collections/${collection.slug}`}
                  className={cn(
                    'block glass-card-hover overflow-hidden transition-all duration-300 hover:shadow-glass-lg',
                    viewMode === 'grid' ? 'flex flex-col' : 'flex flex-row gap-6'
                  )}
                >
                  {/* Artwork */}
                  <div className={cn('relative overflow-hidden bg-card-hover flex-shrink-0', viewMode === 'grid' ? 'aspect-square' : 'w-32 h-32 rounded-xl')}>
                    {collection.artworkUrl ? (
                      <img
                        src={collection.artworkUrl}
                        alt={collection.title}
                        className={cn('w-full h-full object-cover transition-transform duration-500 ease-spring', viewMode === 'grid' ? 'group-hover:scale-105' : '')}
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-card to-card-hover">
                        <FolderKanban className={cn('text-muted', viewMode === 'grid' ? 'w-16 h-16' : 'w-10 h-10')} />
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

                    {/* Visibility badge */}
                    {collection.visibility === 'private' && (
                      <div className="absolute top-2 left-2">
                        <span className="badge-muted">
                          <Lock className="w-3 h-3" />
                          Private
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className={cn('p-4 pt-3 flex-1 min-w-0', viewMode === 'list' ? 'flex flex-col justify-center' : '')}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className={cn('font-semibold line-clamp-1 group-hover:text-accent transition-colors', viewMode === 'grid' ? 'text-body' : 'text-heading-sm')}>
                        {collection.title}
                      </h3>
                      {collection.isFeatured && (
                        <span className="badge-accent flex-shrink-0">
                          <Star className="w-3 h-3" />
                          Featured
                        </span>
                      )}
                    </div>
                    <p className={cn('text-muted line-clamp-2 mb-3', viewMode === 'grid' ? 'text-body-sm' : 'text-body')}>
                      {collection.description}
                    </p>
                    <div className={cn('flex flex-wrap items-center gap-2', viewMode === 'grid' ? '' : 'flex-row')}>
                      <span className="badge-muted text-[10px]">
                        <Music className="w-2.5 h-2.5" />
                        {collection.trackCount}
                      </span>
                      <time className="text-caption text-muted" dateTime={collection.updatedAt.toISOString()}>
                        Updated {format(collection.updatedAt, 'MMM d, yyyy')}
                      </time>
                      {collection.visibility === 'private' && (
                        <span className="badge-muted text-[10px]">
                          <Lock className="w-2.5 h-2.5" />
                          Private
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </>
        )}
      </motion.div>

      {/* Empty state for grid when no collections */}
      {!isLoading && filteredCollections.length === 0 && !hasActiveFilters && (
        <div className="empty-state glass-card p-12">
          <FolderKanban className="empty-state-icon" />
          <h3 className="empty-state-title">No collections yet</h3>
          <p className="empty-state-description">Create your first collection to organize your favorite tracks.</p>
          <Link href="/admin/collections/new" className="btn btn-primary mt-4">
            <Plus className="w-4 h-4" />
            Create Collection
          </Link>
        </div>
      )}
    </motion.div>
  );
}

// Missing import
import { X } from 'lucide-react';