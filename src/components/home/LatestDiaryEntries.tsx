'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Calendar, Heart, Tag, Clock, ExternalLink, ChevronRight } from 'lucide-react';
import { cn, formatTimeAgo } from '@/lib/utils';
import { format } from 'date-fns';

interface DiaryEntry {
  id: number;
  slug: string;
  title: string;
  body: string;
  imageUrl?: string;
  mood?: string;
  tags: string[];
  publishedAt: Date;
  track?: { title: string; artist: string };
  artist?: { name: string };
  album?: { title: string };
}

const mockEntries: DiaryEntry[] = [
  {
    id: 1,
    slug: 'discovering-metallica-master-of-puppets',
    title: 'Rediscovering Master of Puppets',
    body: 'There\'s something about the opening riff of Battery that still gives me chills after all these years. The precision, the aggression, the sheer musicality — it\'s thrash metal perfection. I\'ve been on a Metallica deep dive this week and honestly, Master of Puppets might be the greatest metal album ever recorded. The title track alone has more compositional brilliance than most bands\' entire discographies.',
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Energized',
    tags: ['Metallica', 'Metal', 'Album Review', 'Thrasonic'],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    track: { title: 'Master of Puppets', artist: 'Metallica' },
  },
  {
    id: 2,
    slug: 'pink-floyd-dark-side-moon-anniversary',
    title: 'Dark Side of the Moon at 50',
    body: 'Fifty years. Half a century since this masterpiece changed everything. I put on the vinyl this morning and just... listened. No phone, no distractions. Just the sound of a heartbeat, a cash register, a woman\'s laughter, and David Gilmour\'s soul-stirring guitar. Time, Money, Us and Them — each track a universe unto itself. The Great Gig in the Sky still brings tears. Music this powerful is rare.',
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Reflective',
    tags: ['Pink Floyd', 'Progressive Rock', 'Anniversary', 'Vinyl'],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    album: { title: 'The Dark Side of the Moon' },
  },
  {
    id: 3,
    slug: 'grunge-era-nostalgia-nirvana-unplugged',
    title: 'MTV Unplugged in New York — The Raw Truth',
    body: 'Watching Nirvana Unplugged again. The vulnerability in Kurt\'s voice on Where Did You Sleep Last Night? The way the band strips everything down to its emotional core. This isn\'t just an acoustic set — it\'s a confession. The Meat Puppets covers, the Lead Belly cover, All Apologies... each song hits different when you\'re older. Grunge wasn\'t just a sound. It was honesty.',
    mood: 'Melancholic',
    tags: ['Nirvana', 'Grunge', 'MTV Unplugged', 'Acoustic'],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    artist: { name: 'Nirvana' },
  },
];

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export function LatestDiaryEntries() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6"
      aria-labelledby="diary-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <motion.h2
          id="diary-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <BookOpen className="w-5 h-5" />
          </div>
          Music Diary
        </motion.h2>
        <Link
          href="/diary"
          className="btn btn-ghost btn-sm group"
        >
          View All Entries
          <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {mockEntries.length === 0 ? (
        <div className="empty-state">
          <BookOpen className="empty-state-icon" />
          <h3 className="empty-state-title">No diary entries yet</h3>
          <p className="empty-state-description">Start documenting your musical journey. Write about albums, concerts, discoveries, and memories.</p>
          <Link href="/admin/diary/new" className="btn btn-primary mt-4">
            <BookOpen className="w-4 h-4" />
            Write First Entry
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {mockEntries.map((entry, index) => (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.08, duration: 0.4 }}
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
                    </div>

                    <h3 className="text-body font-semibold line-clamp-1 mb-1 group-hover:text-accent transition-colors">
                      {entry.title}
                    </h3>

                    <p className="text-body-sm text-muted line-clamp-2 mb-2">
                      {truncateText(entry.body, 200)}
                    </p>

                    {/* Music attachment */}
                    {(entry.track || entry.artist || entry.album) && (
                      <div className="flex items-center gap-2 text-caption text-muted">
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
                      <div className="flex flex-wrap gap-1 mt-2">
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
    </motion.section>
  );
}