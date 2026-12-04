'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  BookOpen,
  Calendar,
  Heart,
  Tag,
  Clock,
  ExternalLink,
  ChevronRight,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  ChevronDown,
} from 'lucide-react';
import { cn, formatTimeAgo } from '@/lib/utils';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';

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
  track?: { title: string; artist: string; id: number };
  artist?: { name: string; id: number };
  album?: { title: string; id: number };
}

const mockEntries: DiaryEntry[] = [
  {
    id: 1,
    slug: 'rediscovering-metallica-master-of-puppets',
    title: 'Rediscovering Master of Puppets',
    body: `There's something about the opening riff of Battery that still gives me chills after all these years. The precision, the aggression, the sheer musicality — it's thrash metal perfection.

I've been on a Metallica deep dive this week and honestly, **Master of Puppets** might be the greatest metal album ever recorded. The title track alone has more compositional brilliance than most bands' entire discographies.

**Highlights:**
- Battery - That galloping rhythm, the dual guitar harmonies
- Master of Puppets - The middle section breakdown is pure genius
- The Thing That Should Not Exist - Underrated track, Lovecraftian horror
- Welcome Home (Sanitarium) - The clean intro, the emotional weight
- Disposable Heroes - War theme, incredible drumming from Lars

James Hetfield's rhythm guitar is the tightest in the business. The downpicking endurance alone is superhuman. And Kirk's solos... they're not just fast, they're *melodic*. They tell a story.

Cliff Burton's bass presence is felt throughout. You can hear his influence in every song structure, every harmonic choice. This is the last album with his full creative input, and it shows.

If you haven't listened to this front-to-back recently, do yourself a favor. Crank it. Let the metal flow through you.`,
    bodyHtml: `<p>There's something about the opening riff of Battery that still gives me chills after all these years. The precision, the aggression, the sheer musicality — it's thrash metal perfection.</p><p>I've been on a Metallica deep dive this week and honestly, <strong>Master of Puppets</strong> might be the greatest metal album ever recorded. The title track alone has more compositional brilliance than most bands' entire discographies.</p><p><strong>Highlights:</strong></p><ul><li>Battery - That galloping rhythm, the dual guitar harmonies</li><li>Master of Puppets - The middle section breakdown is pure genius</li><li>The Thing That Should Not Exist - Underrated track, Lovecraftian horror</li><li>Welcome Home (Sanitarium) - The clean intro, the emotional weight</li><li>Disposable Heroes - War theme, incredible drumming from Lars</li></ul><p>James Hetfield's rhythm guitar is the tightest in the business. The downpicking endurance alone is superhuman. And Kirk's solos... they're not just fast, they're <em>melodic</em>. They tell a story.</p><p>Cliff Burton's bass presence is felt throughout. You can hear his influence in every song structure, every harmonic choice. This is the last album with his full creative input, and it shows.</p><p>If you haven't listened to this front-to-back recently, do yourself a favor. Crank it. Let the metal flow through you.</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Energized',
    tags: ['Metallica', 'Metal', 'Album Review', 'Thrash'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    track: { title: 'Master of Puppets', artist: 'Metallica', id: 1 },
  },
  {
    id: 2,
    slug: 'pink-floyd-dark-side-moon-anniversary',
    title: 'Dark Side of the Moon at 50',
    body: `Fifty years. Half a century since this masterpiece changed everything.

I put on the vinyl this morning and just... listened. No phone, no distractions. Just the sound of a heartbeat, a cash register, a woman's laughter, and David Gilmour's soul-stirring guitar.

**Time, Money, Us and Them** — each track a universe unto itself. The Great Gig in the Sky still brings tears. Clare Torry's wordless vocal is one of the most emotional moments in recorded music history.

The themes — time, money, conflict, mental health, death — are more relevant now than ever. Roger Waters' lyrics cut deep. "The time is gone, the song is over, thought I'd something more to say."

This album taught me that music can be *about* something. It can have weight. It can make you think and feel simultaneously.

Pink Floyd didn't just make songs. They crafted *experiences*.`,
    bodyHtml: `<p>Fifty years. Half a century since this masterpiece changed everything.</p><p>I put on the vinyl this morning and just... listened. No phone, no distractions. Just the sound of a heartbeat, a cash register, a woman's laughter, and David Gilmour's soul-stirring guitar.</p><p><strong>Time, Money, Us and Them</strong> — each track a universe unto itself. The Great Gig in the Sky still brings tears. Clare Torry's wordless vocal is one of the most emotional moments in recorded music history.</p><p>The themes — time, money, conflict, mental health, death — are more relevant now than ever. Roger Waters' lyrics cut deep. "The time is gone, the song is over, thought I'd something more to say."</p><p>This album taught me that music can be <em>about</em> something. It can have weight. It can make you think and feel simultaneously.</p><p>Pink Floyd didn't just make songs. They crafted <em>experiences</em>.</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Reflective',
    tags: ['Pink Floyd', 'Progressive Rock', 'Anniversary', 'Vinyl'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    album: { title: 'The Dark Side of the Moon', id: 2 },
  },
  {
    id: 3,
    slug: 'grunge-era-nostalgia-nirvana-unplugged',
    title: 'MTV Unplugged in New York — The Raw Truth',
    body: `Watching Nirvana Unplugged again. The vulnerability in Kurt's voice on Where Did You Sleep Last Night? The way the band strips everything down to its emotional core.

This isn't just an acoustic set — it's a confession.

The Meat Puppets covers (Plateau, Oh Me, Lake of Fire) bring this beautiful, strange folk-punk energy. Kurt's admiration for them shines through.

The Lead Belly cover (Where Did You Sleep Last Night) — that final scream. It haunts me every time.

All Apologies, stripped bare. "Everyone is gay" — the line hits different now.

Come As You Are, the cello adding this melancholic depth.

Pennyroyal Tea, the lyrics about stomach pain and suffering — knowing what came after makes it unbearably poignant.

Grunge wasn't just a sound. It was honesty. It was refusing to pretend everything was okay when it wasn't.

Kurt didn't want to be a voice of a generation. He just wanted to make music that meant something. And he did.`,
    bodyHtml: `<p>Watching Nirvana Unplugged again. The vulnerability in Kurt's voice on Where Did You Sleep Last Night? The way the band strips everything down to its emotional core.</p><p>This isn't just an acoustic set — it's a confession.</p><p>The Meat Puppets covers (Plateau, Oh Me, Lake of Fire) bring this beautiful, strange folk-punk energy. Kurt's admiration for them shines through.</p><p>The Lead Belly cover (Where Did You Sleep Last Night) — that final scream. It haunts me every time.</p><p>All Apologies, stripped bare. "Everyone is gay" — the line hits different now.</p><p>Come As You Are, the cello adding this melancholic depth.</p><p>Pennyroyal Tea, the lyrics about stomach pain and suffering — knowing what came after makes it unbearably poignant.</p><p>Grunge wasn't just a sound. It was honesty. It was refusing to pretend everything was okay when it wasn't.</p><p>Kurt didn't want to be a voice of a generation. He just wanted to make music that meant something. And he did.</p>`,
    imageUrl: null,
    mood: 'Melancholic',
    tags: ['Nirvana', 'Grunge', 'MTV Unplugged', 'Acoustic'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    artist: { name: 'Nirvana', id: 3 },
  },
];

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function DiaryClient() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [filterVisibility, setFilterVisibility] = useState<'all' | 'public' | 'private'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [showFilters, setShowFilters] = useState(false);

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
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-display-sm font-display font-bold gradient-text">Music Diary</h1>
            <p className="text-body text-muted">Your musical thoughts, reviews, and memories</p>
          </div>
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

          <div className="flex items-center gap-2 sm:hidden">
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
                  <label className="label">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="input"
                  >
                    <option value="all">All</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="label">Visibility</label>
                  <select
                    value={filterVisibility}
                    onChange={(e) => setFilterVisibility(e.target.value as any)}
                    className="input"
                  >
                    <option value="all">All</option>
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <div>
                  <label className="label">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="input"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="title">Title A-Z</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-body-sm text-muted">
                  {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} found
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilterStatus('all');
                      setFilterVisibility('all');
                    }}
                    className="btn btn-ghost btn-sm"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Entries List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-4 animate-pulse"
              >
                <div className="flex gap-4">
                  <div className="skeleton w-16 h-16 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div className="skeleton h-6 w-1/3 rounded-lg" />
                    <div className="skeleton h-5 w-3/4 rounded-lg" />
                    <div className="skeleton h-4 w-1/2 rounded-lg" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="empty-state glass-card p-12">
            <BookOpen className="empty-state-icon" />
            <h3 className="empty-state-title">
              {hasActiveFilters ? 'No entries match your filters' : 'No diary entries yet'}
            </h3>
            <p className="empty-state-description">
              {hasActiveFilters
                ? 'Try adjusting your filters or search terms.'
                : 'Start documenting your musical journey. Write about albums, concerts, discoveries, and memories.'}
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
          <div className="space-y-4">
            {filteredEntries.map((entry, index) => (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + index * 0.03, duration: 0.4 }}
                className="group relative"
              >
                <Link
                  href={`/diary/${entry.slug}`}
                  className="block glass-card-hover p-4 hover:shadow-glass transition-all duration-300"
                >
                  <div className="flex gap-4">
                    {/* Thumbnail */}
                    <div className="relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-card-hover">
                      {entry.imageUrl ? (
                        <img
                          src={entry.imageUrl}
                          alt=""
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-card to-card-hover">
                          <BookOpen className="w-8 h-8 text-muted" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <time className="text-caption text-muted" dateTime={entry.publishedAt.toISOString()}>
                          {format(entry.publishedAt, 'MMM d, yyyy')}
                        </time>
                        {entry.mood && (
                          <span className="badge-accent text-[10px]">
                            <Heart className="w-2.5 h-2.5" />
                            {entry.mood}
                          </span>
                        )}
                        <span className={cn('badge text-[10px]', entry.status === 'published' ? 'badge-success' : 'badge-warning')}>
                          {entry.status === 'published' ? <Eye className="w-2.5 h-2.5" /> : <Edit className="w-2.5 h-2.5" />}
                          {entry.status}
                        </span>
                        <span className={cn('badge text-[10px]', entry.visibility === 'public' ? 'badge-accent' : 'badge-muted')}>
                          {entry.visibility === 'public' ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                          {entry.visibility}
                        </span>
                      </div>

                      <h2 className="text-body font-semibold line-clamp-1 mb-1 group-hover:text-accent transition-colors">
                        {entry.title}
                      </h2>

                      <p className="text-body-sm text-muted line-clamp-2 mb-2">
                        {truncateText(entry.body.replace(/[#*_`]/g, ''), 200)}
                      </p>

                      {/* Music attachment */}
                      {(entry.track || entry.artist || entry.album) && (
                        <div className="flex items-center gap-2 text-caption text-muted mb-2">
                          <Music className="w-3 h-3" />
                          <span>
                            {entry.track ? `${entry.track.title} — ${entry.track.artist}` : ''}
                            {entry.artist ? ` • ${entry.artist.name}` : ''}
                            {entry.album ? ` • ${entry.album.title}` : ''}
                          </span>
                        </div>
                      )}

                      {/* Tags */}
                      {entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {entry.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-card-hover text-muted">
                              #{tag}
                            </span>
                          ))}
                          {entry.tags.length > 4 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-card-hover text-muted">
                              +{entry.tags.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Chevron */}
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-muted group-hover:text-accent transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}