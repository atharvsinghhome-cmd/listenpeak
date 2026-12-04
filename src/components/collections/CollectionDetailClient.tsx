'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  FolderKanban,
  Music,
  Star,
  Play,
  Pause,
  ExternalLink,
  ChevronLeft,
  ArrowLeft,
  Heart,
  Clock,
  Hash,
  Share2,
  Copy,
  Edit,
  MoreHorizontal,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { cn, formatDuration } from '@/lib/utils';
import { format } from 'date-fns';

interface Track {
  position: number;
  id: number;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  durationMs: number;
  externalUrl?: string;
}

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
  tracks: Track[];
}

interface CollectionDetailClientProps {
  collection: Collection;
}

export function CollectionDetailClient({ collection }: CollectionDetailClientProps) {
  const [copied, setCopied] = useState(false);
  const [playingTrackId, setPlayingTrackId] = useState<number | null>(null);

  const copyUrl = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalDuration = collection.tracks.reduce((sum, track) => sum + track.durationMs, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/collections"
          className="btn btn-ghost btn-sm group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Collections
        </Link>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost btn-sm" onClick={copyUrl} aria-label={copied ? 'Copied!' : 'Copy link'}>
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button className="btn btn-ghost btn-sm" aria-label="Share">
            <Share2 className="w-4 h-4" />
          </button>
          <Link href={`/admin/collections/${collection.id}/edit`} className="btn btn-ghost btn-sm">
            <Edit className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Collection Hero */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <div className="relative aspect-square max-w-sm mx-auto md:max-w-md lg:max-w-lg rounded-2xl overflow-hidden bg-card-hover shadow-glass-lg">
          {collection.artworkUrl ? (
            <img
              src={collection.artworkUrl}
              alt={collection.title}
              className="w-full h-full object-cover"
              loading="eager"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-card to-card-hover">
              <FolderKanban className="w-24 h-24 text-muted" />
            </div>
          )}
          
          {/* Visibility badge */}
          {collection.visibility === 'private' && (
            <div className="absolute top-4 left-4">
              <span className="badge-muted">
                <Lock className="w-3 h-3" />
                Private
              </span>
            </div>
          )}

          {/* Featured badge */}
          {collection.isFeatured && (
            <div className="absolute top-4 right-4">
              <span className="badge-accent">
                <Star className="w-3 h-3" />
                Featured
              </span>
            </div>
          )}
        </div>

        {/* Play All Button */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button className="btn btn-primary btn-lg group">
            <Play className="w-5 h-5" />
            Play All ({collection.trackCount} tracks)
          </button>
          <button className="btn btn-secondary btn-lg">
            <Heart className="w-5 h-5" />
            Save Collection
          </button>
        </div>
      </motion.div>

      {/* Collection Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="text-center space-y-4"
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          {collection.isFeatured && (
            <span className="badge-accent">
              <Star className="w-3 h-3" />
              Featured
            </span>
          )}
          <span className="badge-muted">
            <Music className="w-3 h-3" />
            {collection.trackCount} tracks
          </span>
          <span className="badge-muted">
            <Clock className="w-3 h-3" />
            {formatDuration(totalDuration)}
          </span>
          <span className={cn('badge text-[10px]', collection.visibility === 'public' ? 'badge-accent' : 'badge-muted')}>
            {collection.visibility === 'public' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            {collection.visibility.charAt(0).toUpperCase() + collection.visibility.slice(1)}
          </span>
        </div>

        <h1 className="text-display-sm sm:text-display-md font-display font-bold gradient-text">
          {collection.title}
        </h1>

        <p className="text-body-lg text-muted max-w-2xl mx-auto">
          {collection.description}
        </p>

        <div className="flex items-center justify-center gap-6 text-body-sm text-muted">
          <span>Created {format(collection.createdAt, 'MMMM d, yyyy')}</span>
          <span>Updated {format(collection.updatedAt, 'MMMM d, yyyy')}</span>
        </div>
      </motion.div>

      {/* Tracklist */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="glass-card overflow-hidden"
        aria-labelledby="tracklist-title"
      >
        <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 id="tracklist-title" className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3">
            <Hash className="w-5 h-5 text-accent" />
            Tracklist ({collection.trackCount})
          </h2>
          <div className="flex items-center gap-3">
            <span className="badge-muted text-sm">
              {collection.trackCount} tracks · {formatDuration(totalDuration)}
            </span>
          </div>
        </div>

        <div className="divide-y divide-border">
          {collection.tracks.map((track, index) => (
            <TrackRow
              key={track.id}
              track={track}
              index={index}
              isPlaying={playingTrackId === track.id}
              onPlay={() => setPlayingTrackId(playingTrackId === track.id ? null : track.id)}
            />
          ))}
        </div>

        {collection.tracks.length === 0 && (
          <div className="empty-state p-12">
            <Music className="empty-state-icon" />
            <h3 className="empty-state-title">No tracks in this collection</h3>
            <p className="empty-state-description">Add tracks from the admin panel to build your collection.</p>
            <Link href={`/admin/collections/${collection.id}/edit`} className="btn btn-primary mt-4">
              <Plus className="w-4 h-4" />
              Add Tracks
            </Link>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}

function TrackRow({ track, index, isPlaying, onPlay }: { track: Track; index: number; isPlaying: boolean; onPlay: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02, duration: 0.3 }}
      className={cn('px-6 py-3 track-row group', isPlaying && 'bg-accent/5')}
    >
      {/* Position */}
      <div className="flex-shrink-0 w-12 text-center text-caption text-muted">
        {isPlaying ? (
          <motion.div
            className="flex items-center justify-center w-6 h-6 mx-auto text-accent"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <Pause className="w-4 h-4" />
          </motion.div>
        ) : (
          <span>{track.position}.</span>
        )}
      </div>

      {/* Artwork */}
      <div className="flex-shrink-0 w-10 h-10 rounded-xl overflow-hidden bg-card-hover relative">
        <img
          src={track.artworkUrl}
          alt={`${track.title} by ${track.artist}`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <button
          onClick={onPlay}
          className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white ml-1" />}
        </button>
      </div>

      {/* Track Info */}
      <div className="flex-1 min-w-0">
        <Link href={`/track/${track.id}`} className="text-body-sm font-medium line-clamp-1 group-hover:text-accent transition-colors">
          {track.title}
        </Link>
        <p className="text-caption text-muted line-clamp-1">{track.artist}</p>
        <p className="text-caption text-muted line-clamp-1">{track.album}</p>
      </div>

      {/* Duration */}
      <div className="flex-shrink-0 w-24 text-right text-caption text-muted">
        {formatDuration(track.durationMs)}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-1">
        <button className="p-2 rounded-xl text-muted hover:text-red-400 hover:bg-card-hover transition-colors" aria-label="Add to favourites">
          <Heart className="w-4 h-4" />
        </button>
        <Link
          href={track.externalUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors"
          aria-label="Open on platform"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
        <button className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors" aria-label="More options">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

// Missing imports
import { Check, Globe, Lock, ExternalLink, Plus } from 'lucide-react';