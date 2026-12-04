'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Calendar,
  Clock,
  Tag,
  Heart,
  Music,
  User,
  Album,
  Globe,
  Lock,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
  Download,
  Upload,
  ArrowUpDown,
  ArrowDownUp,
  MoreHorizontal,
  FileText,
  Image,
  Smile,
} from 'lucide-react';
import { cn, formatTimeAgo } from '@/lib/utils';
import { format } from 'date-fns';

interface DiaryEntry {
  id: number;
  slug: string;
  title: string;
  body: string;
  bodyHtml: string;
  imageUrl?: string;
  mood?: string;
  tags: string[];
  status: 'draft' | 'published';
  visibility: 'public' | 'private';
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  track?: { title: string; artist: string; id: number };
  artist?: { name: string; id: number };
  album?: { title: string; id: number };
}

const mockEntries: DiaryEntry[] = [
  {
    id: 1,
    slug: 'rediscovering-metallica-master-of-puppets',
    title: 'Rediscovering Master of Puppets',
    body: `There's something about the opening riff of Battery that still gives me chills after all these years...`,
    bodyHtml: `<p>There's something about the opening riff of Battery that still gives me chills after all these years...</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Energized',
    tags: ['Metallica', 'Metal', 'Album Review', 'Thrash'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    track: { title: 'Master of Puppets', artist: 'Metallica', id: 1 },
  },
  {
    id: 2,
    slug: 'pink-floyd-dark-side-moon-anniversary',
    title: 'Dark Side of the Moon at 50',
    body: `Fifty years. Half a century since this masterpiece changed everything...`,
    bodyHtml: `<p>Fifty years. Half a century since this masterpiece changed everything...</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Reflective',
    tags: ['Pink Floyd', 'Progressive Rock', 'Anniversary', 'Vinyl'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    album: { title: 'The Dark Side of the Moon', id: 2 },
  },
  {
    id: 3,
    slug: 'grunge-era-nostalgia-nirvana-unplugged',
    title: 'MTV Unplugged in New York — The Raw Truth',
    body: `Watching Nirvana Unplugged again. The vulnerability in Kurt's voice...`,
    bodyHtml: `<p>Watching Nirova Unplugged again. The vulnerability in Kurt's voice...</p>`,
    imageUrl: null,
    mood: 'Melancholic',
    tags: ['Nirvana', 'Grunge', 'MTV Unplugged', 'Acoustic'],
    status: 'draft',
    visibility: 'private',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    artist: { name: 'Nirvana', id: 3 },
  },
  {
    id: 4,
    slug: 'dream-theater-metropolis-pt2-analysis',
    title: 'Dream Theater — Metropolis Pt. 2: Scenes from a Memory',
    body: `A progressive metal masterpiece that tells a complete story...`,
    bodyHtml: `<p>A progressive metal masterpiece that tells a complete story...</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Inspired',
    tags: ['Dream Theater', 'Progressive Metal', 'Concept Album'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    album: { title: 'Metropolis Pt. 2: Scenes from a Memory', id: 4 },
  },
  {
    id: 5,
    slug: 'first-concert-memory-metallica-1991',
    title: 'My First Concert: Metallica in 1991',
    body: `I was 14 years old when my older brother took me to see Metallica...`,
    bodyHtml: `<p>I was 14 years old when my older brother took me to see Metallica...</p>`,
    imageUrl: null,
    mood: 'Nostalgic',
    tags: ['Metallica', 'Concert', 'Memory', '1991'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
  },
];

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function AdminDiaryClient() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [filterVisibility, setFilterVisibility] = useState<'all' | 'public' | 'private'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEntries, setSelectedEntries] = useState<Set<number>>(new Set());
  const itemsPerPage = 20;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      setEntries(mockEntries);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const filteredEntries = entries
    .filter(entry => {
      if (filterStatus !== 'all' && entry.status !== filterStatus) return false;
      if (filterVisibility !== 'all' && entry.visibility !== filterVisibility) return false;
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        return (
          entry.title.toLowerCase().includes(search) ||
          entry.body.toLowerCase().includes(search) ||
          entry.tags.some(tag => tag.toLowerCase().includes(search))
        );
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.publishedAt.getTime() - a.publishedAt.getTime();
        case 'oldest':
          return a.publishedAt.getTime() - b.publishedAt.getTime();
        case 'title':
          return a.title.localeCompare(b.title);
      }
    });

  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (newSortBy: 'newest' | 'oldest' | 'title') => {
    setSortBy(newSortBy);
  };

  const toggleSelectAll = () => {
    if (selectedEntries.size === paginatedEntries.length) {
      setSelectedEntries(new Set());
    } else {
      setSelectedEntries(new Set(paginatedEntries.map(e => e.id)));
    }
  };

  const toggleEntry = (id: number) => {
    const newSelected = new Set(selectedEntries);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedEntries(newSelected);
  };

  const hasActiveFilters = searchQuery || filterStatus !== 'all' || filterVisibility !== 'all';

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
          <h1 className="text-display-sm font-display font-bold gradient-text">Diary Management</h1>
          <p className="text-body text-muted mt-1">Write, edit, and manage your music diary entries</p>
        </div>
        <Link href="/admin/diary/new" className="btn btn-primary">
          <Plus className="w-4 h-4" />
          New Entry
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
              placeholder="Search entries, tags, music..."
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

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="input w-36"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={filterVisibility}
              onChange={(e) => setFilterVisibility(e.target.value as any)}
              className="input w-36"
            >
              <option value="all">All Visibility</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="input w-36"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title A-Z</option>
            </select>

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
              <span className="text-body text-muted">Loading entries...</span>
            </div>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="empty-state p-12">
            <BookOpen className="empty-state-icon" />
            <h3 className="empty-state-title">No entries found</h3>
            <p className="empty-state-description">
              {hasActiveFilters ? 'Try adjusting your filters or search terms.' : 'Create your first diary entry to get started.'}
            </p>
            {!hasActiveFilters && (
              <Link href="/admin/diary/new" className="btn btn-primary mt-4">
                <Plus className="w-4 h-4" />
                Write First Entry
              </Link>
            )}
            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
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
            {/* Toolbar */}
            <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedEntries.size === paginatedEntries.length && paginatedEntries.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                    indeterminate={selectedEntries.size > 0 && selectedEntries.size < paginatedEntries.length}
                  />
                  <span className="text-body-sm text-muted">
                    {selectedEntries.size} of {paginatedEntries.length} selected
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="input w-36 text-body-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title">Title A-Z</option>
                </select>
                <button
                  onClick={() => setSortBy(sortBy === 'newest' ? 'oldest' : 'newest')}
                  className="p-2 rounded-xl bg-card-hover text-muted hover:text-foreground hover:bg-card transition-colors"
                  aria-label={sortBy === 'newest' ? 'Sort oldest first' : 'Sort newest first'}
                >
                  {sortBy === 'newest' ? <ArrowDownUp className="w-4 h-4" /> : <ArrowUpDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="divide-y divide-border">
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-[40px_1fr_1fr_100px_100px_100px_120px_auto] gap-4 px-6 py-3 text-caption text-muted font-medium border-b border-border sticky top-0 bg-bg-elevated/90 backdrop-blur z-10">
                <span></span>
                <span>Title</span>
                <span>Music</span>
                <span>Status</span>
                <span>Visibility</span>
                <span>Published</span>
                <span>Updated</span>
                <span></span>
              </div>

              {/* Table Rows */}
              <div>
                {paginatedEntries.map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.01, duration: 0.3 }}
                    className="md:grid grid-cols-[40px_1fr_1fr_100px_100px_100px_120px_auto] gap-4 px-6 py-4 items-center track-row group"
                  >
                    {/* Checkbox */}
                    <div className="hidden md:flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={selectedEntries.has(entry.id)}
                        onChange={() => toggleEntry(entry.id)}
                        className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                      </div>

                      {/* Title */}
                      <div className="min-w-0">
                        <Link href={`/diary/${entry.slug}`} target="_blank" className="text-body-sm font-medium line-clamp-1 group-hover:text-accent transition-colors">
                          {entry.title}
                        </Link>
                        <p className="text-caption text-muted line-clamp-1">{truncateText(entry.body.replace(/[#*_`]/g, ''), 80)}</p>
                      </div>

                      {/* Music attachment */}
                      <div className="hidden lg:block min-w-0">
                        <div className="flex items-center gap-2 text-caption">
                          {(entry.track || entry.artist || entry.album) && <Music className="w-3 h-3 text-accent" />}
                          <span className="line-clamp-1">
                            {entry.track ? `${entry.track.title} — ${entry.track.artist}` : ''}
                            {entry.artist ? ` • ${entry.artist.name}` : ''}
                            {entry.album ? ` • ${entry.album.title}` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="hidden md:block min-w-0">
                        <span className={cn('badge text-[10px]', entry.status === 'published' ? 'badge-success' : 'badge-warning')}>
                          {entry.status === 'published' ? <Eye className="w-2.5 h-2.5" /> : <FileText className="w-2.5 h-2.5" />}
                          {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
                        </span>
                      </div>

                      {/* Visibility */}
                      <div className="hidden md:block min-w-0">
                        <span className={cn('badge text-[10px]', entry.visibility === 'public' ? 'badge-accent' : 'badge-muted')}>
                          {entry.visibility === 'public' ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                          {entry.visibility.charAt(0).toUpperCase() + entry.visibility.slice(1)}
                        </span>
                      </div>

                      {/* Published */}
                      <div className="hidden md:block min-w-0 text-right">
                        <time className="text-caption text-muted" dateTime={entry.publishedAt.toISOString()}>
                          {format(entry.publishedAt, 'MMM d, yyyy')}
                        </time>
                      </div>

                      {/* Updated */}
                      <div className="hidden lg:block min-w-0 text-right">
                        <time className="text-caption text-muted" dateTime={entry.updatedAt.toISOString()}>
                          {format(entry.updatedAt, 'MMM d, yyyy')}
                        </time>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-1">
                        <input
                          type="checkbox"
                          checked={selectedEntries.has(entry.id)}
                          onChange={() => toggleEntry(entry.id)}
                          className="md:hidden w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                        />
                        <Link
                          href={`/admin/diary/${entry.id}/edit`}
                          className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors"
                          aria-label="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/diary/${entry.slug}`}
                          target="_blank"
                          className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors"
                          aria-label="View public"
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
                {paginatedEntries.map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="p-4 border-b border-border last:border-0 track-row"
                  >
                    <div className="flex items-start gap-3">
                      <label className="flex items-center flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={selectedEntries.has(entry.id)}
                          onChange={() => toggleEntry(entry.id)}
                          className="w-4 h-4 rounded border-border bg-card text-accent focus:ring-accent"
                        />
                      </label>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn('badge text-[10px]', entry.status === 'published' ? 'badge-success' : 'badge-warning')}>
                            {entry.status}
                          </span>
                          <span className={cn('badge text-[10px]', entry.visibility === 'public' ? 'badge-accent' : 'badge-muted')}>
                            {entry.visibility}
                          </span>
                        </div>
                        <Link href={`/diary/${entry.slug}`} target="_blank" className="text-body-sm font-medium line-clamp-1">
                          {entry.title}
                        </Link>
                        <p className="text-caption text-muted line-clamp-2">{truncateText(entry.body.replace(/[#*_`]/g, ''), 120)}</p>
                        {(entry.track || entry.artist || entry.album) && (
                          <div className="flex items-center gap-2 text-caption text-muted mt-1">
                            <Music className="w-3 h-3" />
                            <span className="line-clamp-1">
                              {entry.track ? `${entry.track.title} — ${entry.track.artist}` : ''}
                              {entry.artist ? ` • ${entry.artist.name}` : ''}
                              {entry.album ? ` • ${entry.album.title}` : ''}
                            </span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {entry.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-card-hover text-muted">
                              #{tag}
                            </span>
                          ))}
                          {entry.tags.length > 3 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-card-hover text-muted">
                              +{entry.tags.length - 3}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <time className="text-caption text-muted" dateTime={entry.updatedAt.toISOString()}>
                            Updated {format(entry.updatedAt, 'MMM d, yyyy')}
                          </time>
                          <div className="flex items-center gap-1">
                            <Link href={`/admin/diary/${entry.id}/edit`} className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors" aria-label="Edit">
                              <Edit className="w-4 h-4" />
                            </Link>
                            <Link href={`/diary/${entry.slug}`} target="_blank" className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors" aria-label="View public">
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-border">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <p className="text-body-sm text-muted">
                    Page {currentPage} of {totalPages} • {filteredEntries.length} entries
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
import { ArrowUpDown, ChevronLeft, ChevronRight, ExternalLink, FileText, Image, Smile } from 'lucide-react';