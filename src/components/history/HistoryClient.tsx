'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Music,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Calendar,
  Clock,
  ExternalLink,
  Play,
  Heart,
  Loader2,
  X,
  ArrowUpDown,
  ArrowDownUp,
} from 'lucide-react';
import { cn, formatTimeAgo } from '@/lib/utils';

interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  provider: string;
  playedAt: Date;
  durationMs?: number;
  externalUrl?: string;
}

interface HistoryFilters {
  search: string;
  provider: string;
  sortBy: 'playedAt' | 'title' | 'artist' | 'album';
  sortOrder: 'asc' | 'desc';
  dateFrom?: Date;
  dateTo?: Date;
}

const mockTracks: Track[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: ['Bohemian Rhapsody', 'Stairway to Heaven', 'Sweet Child O\' Mine', 'Smells Like Teen Spirit', 'Master of Puppets', 'Hotel California', 'Comfortably Numb', 'Enter Sandman', 'Black Dog', 'Kashmir'][i % 10],
  artist: ['Queen', 'Led Zeppelin', 'Guns N\' Roses', 'Nirvana', 'Metallica', 'Eagles', 'Pink Floyd', 'Metallica', 'Led Zeppelin', 'Led Zeppelin'][i % 10],
  album: ['A Night at the Opera', 'Led Zeppelin IV', 'Appetite for Destruction', 'Nevermind', 'Master of Puppets', 'Hotel California', 'The Wall', 'Metallica (The Black Album)', 'Led Zeppelin IV', 'Physical Graffiti'][i % 10],
  artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
  provider: ['Spotify', 'Apple Music', 'YouTube Music', 'Last.fm'][i % 4],
  playedAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 30),
  durationMs: 200000 + Math.random() * 300000,
  externalUrl: 'https://open.spotify.com/track/example',
}));

const providers = ['All', 'Spotify', 'Apple Music', 'YouTube Music', 'Last.fm', 'SoundCloud', 'Deezer', 'TIDAL'];

export function HistoryClient() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<HistoryFilters>({
    search: '',
    provider: 'All',
    sortBy: 'playedAt',
    sortOrder: 'desc',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Simulate data fetching
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      setTracks(mockTracks);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const filteredTracks = useMemo(() => {
    return tracks
      .filter(track => {
        if (filters.search) {
          const search = filters.search.toLowerCase();
          return (
            track.title.toLowerCase().includes(search) ||
            track.artist.toLowerCase().includes(search) ||
            track.album.toLowerCase().includes(search)
          );
        }
        return true;
      })
      .filter(track => {
        if (filters.provider !== 'All') {
          return track.provider === filters.provider;
        }
        return true;
      })
      .filter(track => {
        if (filters.dateFrom && track.playedAt < filters.dateFrom) return false;
        if (filters.dateTo && track.playedAt > filters.dateTo) return false;
        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        switch (filters.sortBy) {
          case 'playedAt':
            comparison = a.playedAt.getTime() - b.playedAt.getTime();
            break;
          case 'title':
            comparison = a.title.localeCompare(b.title);
            break;
          case 'artist':
            comparison = a.artist.localeCompare(b.artist);
            break;
          case 'album':
            comparison = a.album.localeCompare(b.album);
            break;
        }
        return filters.sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [tracks, filters]);

  const totalPages = Math.ceil(filteredTracks.length / itemsPerPage);
  const paginatedTracks = filteredTracks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (sortBy: HistoryFilters['sortBy']) => {
    setFilters(prev => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'desc' ? 'asc' : 'desc',
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      provider: 'All',
      sortBy: 'playedAt',
      sortOrder: 'desc',
    });
  };

  const hasActiveFilters = filters.search || filters.provider !== 'All' || filters.dateFrom || filters.dateTo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-display-sm font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <Music className="w-6 h-6" />
          </div>
          Listening History
        </motion.h1>
        
        <div className="flex items-center gap-3">
          <span className="badge-muted">
            {filteredTracks.length} {filteredTracks.length === 1 ? 'track' : 'tracks'}
          </span>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              placeholder="Search tracks, artists, albums..."
              className="input pl-10"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({ ...filters, search: '' })}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Provider Filter */}
          <div className="relative">
            <select
              value={filters.provider}
              onChange={(e) => setFilters({ ...filters, provider: e.target.value, page: 1 })}
              className="input appearance-none pr-10"
            >
              {providers.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <select
              value={filters.sortBy}
              onChange={(e) => handleSort(e.target.value as HistoryFilters['sortBy'])}
              className="input w-40"
            >
              <option value="playedAt">Date Played</option>
              <option value="title">Title</option>
              <option value="artist">Artist</option>
              <option value="album">Album</option>
            </select>
            <button
              onClick={() => setFilters(prev => ({
                ...prev,
                sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc',
              }))}
              className="p-2 rounded-xl bg-card-hover text-muted hover:text-foreground hover:bg-card transition-colors"
              aria-label={filters.sortOrder === 'asc' ? 'Sort descending' : 'Sort ascending'}
            >
              {filters.sortOrder === 'asc' ? <ArrowUpDown className="w-4 h-4" /> : <ArrowDownUp className="w-4 h-4" />}
            </button>
          </div>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn btn-ghost', hasActiveFilters && 'text-accent border-accent/30')}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-accent" />}
          </button>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="btn btn-ghost text-muted hover:text-red-400"
            >
              Clear
            </button>
          )}
        </div>

        {/* Advanced Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-border space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">From Date</label>
                  <input
                    type="date"
                    value={filters.dateFrom?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value ? new Date(e.target.value) : undefined, page: 1 })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">To Date</label>
                  <input
                    type="date"
                    value={filters.dateTo?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setFilters({ ...filters, dateTo: e.target.value ? new Date(e.target.value) : undefined, page: 1 })}
                    className="input"
                  />
                </div>
              </div>
              <p className="text-body-sm text-muted">
                {filteredTracks.length} tracks match your filters
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card overflow-hidden"
      >
        {isLoading ? (
          <div className="p-8">
            <div className="flex items-center justify-center gap-4">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
              <span className="text-body text-muted">Loading history...</span>
            </div>
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="empty-state p-12">
            <Music className="empty-state-icon" />
            <h3 className="empty-state-title">No tracks found</h3>
            <p className="empty-state-description">
              {hasActiveFilters ? 'Try adjusting your filters or search terms.' : 'Your listening history will appear here once you connect your music platforms.'}
            </p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="btn btn-primary mt-4">
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="hidden md:grid grid-cols-[60px_1fr_1fr_1fr_auto_auto] gap-4 px-6 py-4 text-caption text-muted font-medium border-b border-border">
              <span></span>
              <span>Track</span>
              <span>Artist</span>
              <span>Album</span>
              <span className="text-right">Provider</span>
              <span className="text-right">Played</span>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-border">
              {paginatedTracks.map((track, index) => (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02, duration: 0.3 }}
                  className="md:grid grid-cols-[60px_1fr_1fr_1fr_auto_auto] gap-4 px-6 py-4 items-center track-row group"
                >
                  {/* Artwork */}
                  <Link
                    href={`/track/${track.id}`}
                    className="relative aspect-square w-12 h-12 rounded-xl overflow-hidden bg-card-hover flex-shrink-0"
                    aria-label={`${track.title} by ${track.artist}`}
                  >
                    <img
                      src={track.artworkUrl}
                      alt={`${track.title} by ${track.artist}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <Play className="w-5 h-5 text-white" />
                    </div>
                  </Link>

                  {/* Track Info */}
                  <div className="min-w-0">
                    <Link href={`/track/${track.id}`} className="text-body-sm font-medium line-clamp-1 group-hover:text-accent transition-colors">
                      {track.title}
                    </Link>
                    <p className="text-caption text-muted line-clamp-1">{track.artist}</p>
                  </div>

                  <div className="hidden md:block min-w-0">
                    <p className="text-body-sm text-muted line-clamp-1">{track.album}</p>
                  </div>

                  <div className="hidden lg:block min-w-0">
                    <p className="text-caption text-muted line-clamp-1">{track.album}</p>
                  </div>

                  {/* Provider & Date */}
                  <div className="flex flex-col items-end gap-1 text-right min-w-[140px]">
                    <span className="badge-muted text-[10px]">{track.provider}</span>
                    <time className="text-caption text-muted" dateTime={track.playedAt.toISOString()}>
                      {formatTimeAgo(track.playedAt)}
                    </time>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={track.externalUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors"
                      aria-label="Open on platform"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button className="p-2 rounded-xl text-muted hover:text-red-400 hover:bg-card-hover transition-colors" aria-label="Add to favourites">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden">
              {paginatedTracks.map((track, index) => (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className="p-4 border-b border-border last:border-0 track-row"
                >
                  <div className="flex gap-3">
                    <Link
                      href={`/track/${track.id}`}
                      className="relative aspect-square w-14 h-14 rounded-xl overflow-hidden bg-card-hover flex-shrink-0"
                    >
                      <img
                        src={track.artworkUrl}
                        alt={`${track.title} by ${track.artist}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/track/${track.id}`} className="text-body-sm font-medium line-clamp-1">
                        {track.title}
                      </Link>
                      <p className="text-caption text-muted line-clamp-1">{track.artist}</p>
                      <p className="text-caption text-muted line-clamp-1">{track.album}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="badge-muted text-[10px]">{track.provider}</span>
                        <time className="text-caption text-muted" dateTime={track.playedAt.toISOString()}>
                          {formatTimeAgo(track.playedAt)}
                        </time>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-body-sm text-muted">
                Page {currentPage} of {totalPages} • {filteredTracks.length} tracks
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn btn-ghost btn-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={cn(
                        'w-8 h-8 rounded-xl text-body-sm font-medium transition-all',
                        currentPage === pageNum
                          ? 'bg-accent text-black'
                          : 'text-muted hover:text-foreground hover:bg-card-hover'
                      )}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn btn-ghost btn-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// Missing imports
import { AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';