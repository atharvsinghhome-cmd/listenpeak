'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Music,
  Plus,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Heart,
  Star,
  Play,
  Pause,
  ExternalLink,
  Loader2,
  X,
  Download,
  Upload,
  Cloud,
  Database,
  Tag,
  Calendar,
  Clock,
  ArrowUpDown,
  ArrowDownUp,
  MoreHorizontal,
} from 'lucide-react';
import { cn, formatTimeAgo, formatDuration } from '@/lib/utils';

interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  durationMs: number;
  genres: string[];
  releaseYear?: number;
  externalIds: Record<string, string>;
  playCount: number;
  isFavourite: boolean;
  source: 'collection' | 'listening' | 'manual';
  createdAt: Date;
}

interface MusicFilters {
  search: string;
  genre: string;
  source: string;
  sortBy: 'title' | 'artist' | 'album' | 'playCount' | 'createdAt' | 'releaseYear';
  sortOrder: 'asc' | 'desc';
  favouritesOnly: boolean;
}

const mockTracks: Track[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: ['Bohemian Rhapsody', 'Stairway to Heaven', 'Sweet Child O\' Mine', 'Smells Like Teen Spirit', 'Master of Puppets', 'Hotel California', 'Comfortably Numb', 'Enter Sandman', 'Black Dog', 'Kashmir'][i % 10],
  artist: ['Queen', 'Led Zeppelin', 'Guns N\' Roses', 'Nirvana', 'Metallica', 'Eagles', 'Pink Floyd', 'Metallica', 'Led Zeppelin', 'Led Zeppelin'][i % 10],
  album: ['A Night at the Opera', 'Led Zeppelin IV', 'Appetite for Destruction', 'Nevermind', 'Master of Puppets', 'Hotel California', 'The Wall', 'Metallica (The Black Album)', 'Led Zeppelin IV', 'Physical Graffiti'][i % 10],
  artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
  durationMs: 200000 + Math.random() * 400000,
  genres: [['Classic Rock', 'Metal', 'Grunge', 'Progressive Rock', 'Alternative'][i % 5]],
  releaseYear: 1970 + (i % 50),
  externalIds: { spotify: `spotify:track:${i}` },
  playCount: Math.floor(Math.random() * 100),
  isFavourite: i % 7 === 0,
  source: ['collection', 'listening', 'manual'][i % 3] as any,
  createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 365),
}));

const genres = ['All', 'Classic Rock', 'Metal', 'Grunge', 'Progressive Rock', 'Alternative', 'Nu Metal', 'Gothic Metal', 'Symphonic Rock', 'Indie Rock', 'Folk Rock', 'Synth-pop', 'Garage Rock', 'New Wave'];
const sources = ['All', 'Collection', 'Listening History', 'Manual'];

export function AdminMusicClient() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<MusicFilters>({
    search: '',
    genre: 'All',
    source: 'All',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    favouritesOnly: false,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTracks, setSelectedTracks] = useState<Set<number>>(new Set());
  const itemsPerPage = 25;
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      setTracks(mockTracks);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const filteredTracks = tracks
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
      if (filters.genre !== 'All') {
        return track.genres.includes(filters.genre);
      }
      return true;
    })
    .filter(track => {
      if (filters.source !== 'All') {
        const sourceMap: Record<string, string> = {
          'Collection': 'collection',
          'Listening History': 'listening',
          'Manual': 'manual',
        };
        return track.source === sourceMap[filters.source];
      }
      return true;
    })
    .filter(track => {
      if (filters.favouritesOnly) return track.isFavourite;
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (filters.sortBy) {
        case 'title': comparison = a.title.localeCompare(b.title); break;
        case 'artist': comparison = a.artist.localeCompare(b.artist); break;
        case 'album': comparison = a.album.localeCompare(b.album); break;
        case 'playCount': comparison = a.playCount - b.playCount; break;
        case 'createdAt': comparison = a.createdAt.getTime() - b.createdAt.getTime(); break;
        case 'releaseYear': comparison = (a.releaseYear || 0) - (b.releaseYear || 0); break;
      }
      return filters.sortOrder === 'asc' ? comparison : -comparison;
    });

  const totalPages = Math.ceil(filteredTracks.length / itemsPerPage);
  const paginatedTracks = filteredTracks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (sortBy: MusicFilters['sortBy']) => {
    setFilters(prev => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'desc' ? 'asc' : 'desc',
    }));
  };

  const toggleSelectAll = () => {
    if (selectedTracks.size === paginatedTracks.length) {
      setSelectedTracks(new Set());
    } else {
      setSelectedTracks(new Set(paginatedTracks.map(t => t.id)));
    }
  };

  const toggleTrack = (id: number) => {
    const newSelected = new Set(selectedTracks);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedTracks(newSelected);
  };

  const hasActiveFilters = filters.search || filters.genre !== 'All' || filters.source !== 'All' || filters.favouritesOnly;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-display font-bold gradient-text">Music Management</h1>
          <p className="text-body text-muted mt-1">Manage tracks, metadata, and favourites</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Track
          </button>
        </div>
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

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={filters.genre}
              onChange={(e) => setFilters({ ...filters, genre: e.target.value, page: 1 })}
              className="input w-44"
            >
              {genres.map(g => <option key={g} value={g}>{g}</option>)}
            </select>

            <select
              value={filters.source}
              onChange={(e) => setFilters({ ...filters, source: e.target.value, page: 1 })}
              className="input w-44"
            >
              {sources.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <label className="flex items-center gap-2 btn btn-ghost">
              <input
                type="checkbox"
                checked={filters.favouritesOnly}
                onChange={(e) => setFilters({ ...filters, favouritesOnly: e.target.checked, page: 1 })}
                className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
              />
              <span className="text-body-sm">Favourites only</span>
            </label>

            <div className="flex items-center gap-1 border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('table')}
                className={cn('p-2 transition-colors', viewMode === 'table' ? 'bg-accent text-black' : 'text-muted hover:text-foreground')}
                aria-label="Table view"
              >
                <Table className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={cn('p-2 transition-colors', viewMode === 'grid' ? 'bg-accent text-black' : 'text-muted hover:text-foreground')}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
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

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-border space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="label">Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleSort(e.target.value as MusicFilters['sortBy'])}
                    className="input"
                  >
                    <option value="title">Title</option>
                    <option value="artist">Artist</option>
                    <option value="album">Album</option>
                    <option value="playCount">Play Count</option>
                    <option value="createdAt">Date Added</option>
                    <option value="releaseYear">Release Year</option>
                  </select>
                </div>
                <div>
                  <label className="label">Order</label>
                  <select
                    value={filters.sortOrder}
                    onChange={(e) => setFilters({ ...filters, sortOrder: e.target.value as 'asc' | 'desc' })}
                    className="input"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results */}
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
              <span className="text-body text-muted">Loading tracks...</span>
            </div>
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="empty-state p-12">
            <Music className="empty-state-icon" />
            <h3 className="empty-state-title">No tracks found</h3>
            <p className="empty-state-description">
              {hasActiveFilters ? 'Try adjusting your filters or search terms.' : 'Add your first track to get started.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={() => {
                  setFilters({
                    search: '',
                    genre: 'All',
                    source: 'All',
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                    favouritesOnly: false,
                  });
                }}
                className="btn btn-primary mt-4"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Toolbar */}
            <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedTracks.size === paginatedTracks.length && paginatedTracks.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                    indeterminate={selectedTracks.size > 0 && selectedTracks.size < paginatedTracks.length}
                  />
                  <span className="text-body-sm text-muted">
                    {selectedTracks.size} of {paginatedTracks.length} selected
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleSort(e.target.value as MusicFilters['sortBy'])}
                  className="input w-40 text-body-sm"
                >
                  <option value="title">Title</option>
                  <option value="artist">Artist</option>
                  <option value="album">Album</option>
                  <option value="playCount">Play Count</option>
                  <option value="createdAt">Date Added</option>
                  <option value="releaseYear">Release Year</option>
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
            </div>

            {/* Table View */}
            {viewMode === 'table' && (
              <>
                {/* Table Header */}
                <div className="hidden md:grid grid-cols-[40px_50px_1fr_1fr_1fr_80px_80px_auto_auto] gap-4 px-6 py-3 text-caption text-muted font-medium border-b border-border sticky top-0 bg-bg-elevated/90 backdrop-blur z-10">
                  <span></span>
                  <span></span>
                  <span>Track</span>
                  <span>Artist</span>
                  <span>Album</span>
                  <span className="text-right">Plays</span>
                  <span className="text-right">Duration</span>
                  <span>Source</span>
                  <span></span>
                </div>

                {/* Table Rows */}
                <div className="divide-y divide-border">
                  {paginatedTracks.map((track, index) => (
                    <motion.div
                      key={track.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.01, duration: 0.3 }}
                      className={cn('md:grid grid-cols-[40px_50px_1fr_1fr_1fr_80px_80px_auto_auto] gap-4 px-6 py-4 items-center track-row group', selectedTracks.has(track.id) && 'bg-accent/5')}
                    >
                      {/* Checkbox */}
                      <label className="flex items-center justify-center md:hidden">
                        <input
                          type="checkbox"
                          checked={selectedTracks.has(track.id)}
                          onChange={(e) => e.target.checked ? toggleTrack(track.id) : toggleTrack(track.id)}
                          className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                        />
                      </label>
                      <div className="hidden md:flex items-center justify-center">
                        <input
                          type="checkbox"
                          checked={selectedTracks.has(track.id)}
                          onChange={(e) => e.target.checked ? toggleTrack(track.id) : toggleTrack(track.id)}
                          className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                        />
                      </div>

                      {/* Artwork */}
                      <div className="relative flex-shrink-0 w-10 h-10 rounded-xl overflow-hidden bg-card-hover">
                        <img
                          src={track.artworkUrl}
                          alt={`${track.title} by ${track.artist}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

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

                      {/* Plays */}
                      <div className="text-right hidden sm:block min-w-0">
                        <p className="text-body-sm font-medium">{formatNumber(track.playCount)}</p>
                        <p className="text-caption text-muted">plays</p>
                      </div>

                      {/* Duration */}
                      <div className="text-right hidden md:block min-w-0">
                        <p className="text-body-sm text-muted">{formatDuration(track.durationMs)}</p>
                      </div>

                      {/* Source */}
                      <div className="hidden lg:block min-w-0">
                        <span className={cn('badge text-[10px]', 
                          track.source === 'collection' ? 'badge-accent' : 
                          track.source === 'listening' ? 'badge-muted' : 'badge-warning'
                        )}>
                          {track.source.charAt(0).toUpperCase() + track.source.slice(1)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggleTrack(track.id)}
                          className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors"
                          aria-label="Select"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors" aria-label="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <Link
                          href={track.externalIds.spotify || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors"
                          aria-label="Open on platform"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button className="p-2 rounded-xl text-muted hover:text-red-400 hover:bg-card-hover transition-colors" aria-label="Delete">
                          <Trash2 className="w-4 h-4" />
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
                      <div className="flex items-start gap-3">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedTracks.has(track.id)}
                            onChange={() => toggleTrack(track.id)}
                            className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                          />
                        </label>
                        <div className="relative aspect-square w-12 h-12 rounded-xl overflow-hidden bg-card-hover flex-shrink-0">
                          <img
                            src={track.artworkUrl}
                            alt={`${track.title} by ${track.artist}`}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link href={`/track/${track.id}`} className="text-body-sm font-medium line-clamp-1">
                            {track.title}
                          </Link>
                          <p className="text-caption text-muted line-clamp-1">{track.artist}</p>
                          <p className="text-caption text-muted line-clamp-1">{track.album}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <span className="badge-muted text-[10px]">{track.source}</span>
                            <span className="text-caption text-muted">{formatNumber(track.playCount)} plays</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors" aria-label="Edit">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-2 rounded-xl text-muted hover:text-red-400 hover:bg-card-hover transition-colors" aria-label="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="p-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedTracks.map((track, index) => (
                  <motion.article
                    key={track.id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: index * 0.02, duration: 0.3 }}
                    className={cn('group relative glass-card-hover p-4', selectedTracks.has(track.id) && 'ring-2 ring-accent')}
                  >
                    <div className="flex items-start gap-3">
                      <label className="flex items-center flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={selectedTracks.has(track.id)}
                          onChange={() => toggleTrack(track.id)}
                          className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                        />
                      </label>
                      <div className="relative aspect-square w-16 h-16 rounded-xl overflow-hidden bg-card-hover flex-shrink-0">
                        <img
                          src={track.artworkUrl}
                          alt={`${track.title} by ${track.artist}`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/track/${track.id}`} className="text-body-sm font-medium line-clamp-1 group-hover:text-accent transition-colors">
                          {track.title}
                        </Link>
                        <p className="text-caption text-muted line-clamp-1">{track.artist}</p>
                        <p className="text-caption text-muted line-clamp-1">{track.album}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className={cn('badge text-[10px]', 
                            track.source === 'collection' ? 'badge-accent' : 
                            track.source === 'listening' ? 'badge-muted' : 'badge-warning'
                          )}>
                            {track.source}
                          </span>
                          <span className="text-caption text-muted">{formatNumber(track.playCount)} plays</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1 mt-3 pt-3 border-t border-border">
                      <button className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors" aria-label="Edit">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-xl text-muted hover:text-red-400 hover:bg-card-hover transition-colors" aria-label="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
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
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// Missing imports
import { Check, Table, Grid, ChevronLeft, ChevronRight } from 'lucide-react';