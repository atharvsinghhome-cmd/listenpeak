'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ExternalLink,
  Heart,
  Music,
  Headphones,
  Zap,
  Clock,
  ChevronRight,
  RefreshCw,
  Settings,
  Edit,
  X,
  Calendar,
  User,
  Globe,
  Lock,
  AlertCircle,
  Info,
} from 'lucide-react';
import { cn, formatTimeAgo, formatDuration } from '@/lib/utils';

interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  durationMs: number;
  externalUrl?: string;
}

interface NowPlayingData {
  track?: Track;
  progressMs: number;
  progressPercent: number;
  isPlaying: boolean;
  source: 'manual_override' | 'automatic' | 'last_known' | 'unavailable';
  provider?: string;
  lastUpdated: Date;
  expiresAt?: Date;
  override?: {
    id: number;
    title: string;
    artist: string;
    album?: string;
    artworkUrl?: string;
    externalUrl?: string;
    statusMessage?: string;
    expiresAt: Date;
  };
}

const sourceConfig = {
  manual_override: { label: 'Manual Override', icon: Edit, color: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30', description: 'Manually set by you' },
  automatic: { label: 'Automatic', icon: Zap, color: 'text-accent bg-accent/20 border-accent/30', description: 'Live from connected platform' },
  last_known: { label: 'Last Known', icon: Clock, color: 'text-muted bg-card-hover border-border', description: 'Last recorded playback' },
  unavailable: { label: 'Unavailable', icon: AlertCircle, color: 'text-muted bg-card-hover border-border', description: 'No active playback detected' },
};

export function NowPlayingClient() {
  const [data, setData] = useState<NowPlayingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOverrideForm, setShowOverrideForm] = useState(false);
  const [overrideForm, setOverrideForm] = useState({
    title: '',
    artist: '',
    album: '',
    artworkUrl: '',
    externalUrl: '',
    statusMessage: '',
    expiresInMinutes: 60,
  });

  // Fetch now playing data
  const fetchNowPlaying = async () => {
    try {
      const response = await fetch('/api/now-playing', { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to fetch');
      const result = await response.json();
      if (result.success) {
        setData({
          ...result.data,
          lastUpdated: new Date(result.data.lastUpdated),
          expiresAt: result.data.expiresAt ? new Date(result.data.expiresAt) : undefined,
          override: result.data.override ? {
            ...result.data.override,
            expiresAt: new Date(result.data.override.expiresAt),
          } : undefined,
        });
      }
      setError(null);
    } catch (err) {
      setError('Failed to load now playing data');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/now-playing/override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrideForm),
      });
      if (response.ok) {
        setShowOverrideForm(false);
        fetchNowPlaying();
      }
    } catch (err) {
      console.error('Failed to set override:', err);
    }
  };

  const handleCancelOverride = async () => {
    try {
      await fetch('/api/now-playing/override', { method: 'DELETE' });
      fetchNowPlaying();
    } catch (err) {
      console.error('Failed to cancel override:', err);
    }
  };

  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    return `${mins}:${(secs % 60).toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return <NowPlayingSkeleton />;
  }

  if (!data || data.source === 'unavailable') {
    return <NoMusicPlaying onSetOverride={() => setShowOverrideForm(true)} />;
  }

  const config = sourceConfig[data.source as keyof typeof sourceConfig];
  const Icon = config.icon;
  const track = data.track!;
  const isOverride = data.source === 'manual_override' && data.override;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      {/* Header with source indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-display-sm font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <Music className="w-6 h-6" />
          </div>
          Now Playing
        </motion.h1>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Source badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn('badge flex items-center gap-1.5', config.color)}
          >
            <Icon className="w-3 h-3" />
            {config.label}
            {data.provider && <span className="text-[10px] opacity-70">{data.provider}</span>}
          </motion.div>

          {/* Override expiry timer */}
          {isOverride && data.override?.expiresAt && (
            <OverrideTimer expiresAt={data.override.expiresAt} />
          )}

          {/* Last updated */}
          <span className="badge-muted">
            <Clock className="w-3 h-3" />
            Updated {formatTimeAgo(data.lastUpdated)}
          </span>

          {/* Actions */}
          {isOverride ? (
            <button
              onClick={handleCancelOverride}
              className="btn btn-ghost btn-sm"
              aria-label="Cancel manual override"
            >
              <X className="w-4 h-4" />
              Cancel Override
            </button>
          ) : (
            <button
              onClick={() => setShowOverrideForm(true)}
              className="btn btn-secondary btn-sm"
            >
              <Edit className="w-4 h-4" />
              Set Manual Override
            </button>
          )}
        </div>
      </div>

      {/* Main Now Playing Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="glass-card-lg p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Album Artwork */}
          <div className="relative flex-shrink-0 lg:w-64">
            <div className="aspect-square rounded-xl overflow-hidden bg-card-hover shadow-glass-lg">
              <img
                src={isOverride ? (data.override?.artworkUrl || track.artworkUrl) : track.artworkUrl}
                alt={`${track.title} by ${track.artist}`}
                className="w-full h-full object-cover transition-transform duration-500 ease-spring"
                loading="eager"
              />
            </div>

            {/* Play/Pause Button Overlay */}
            <div className="absolute bottom-4 right-4">
              <button
                className="w-16 h-16 rounded-full bg-accent text-black flex items-center justify-center shadow-glass-lg hover:bg-accent/90 hover:scale-105 active:scale-95 transition-all duration-200"
                aria-label={data.isPlaying ? 'Pause' : 'Play'}
              >
                {data.isPlaying ? (
                  <Pause className="w-7 h-7 ml-1" />
                ) : (
                  <Play className="w-7 h-7 ml-1" />
                )}
              </button>
            </div>

            {/* Source indicator on artwork */}
            <div className="absolute top-4 left-4">
              <span className={cn('badge', config.color)}>
                <Icon className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Track Info & Controls */}
          <div className="flex-1 flex flex-col justify-center lg:justify-between min-w-0">
            <div>
              {/* Status badge */}
              <div className="flex items-center gap-3 mb-4">
                <span className={cn('badge', config.color)}>
                  <Icon className="w-3 h-3" />
                  {isOverride ? 'Manual Override Active' : 'Live Playback'}
                </span>
                {isOverride && data.override?.statusMessage && (
                  <span className="text-body-sm text-muted italic max-w-md truncate">
                    "{data.override.statusMessage}"
                  </span>
                )}
              </div>

              {/* Track Title */}
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-heading-xl sm:text-display-sm font-display font-bold mb-2 line-clamp-1"
              >
                {isOverride ? data.override!.title : track.title}
              </motion.h2>

              {/* Artist */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="text-body-lg text-artist font-medium mb-1"
              >
                {isOverride ? data.override!.artist : track.artist}
              </motion.p>

              {/* Album */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-body text-muted mb-4"
              >
                from {isOverride ? data.override!.album || 'Unknown Album' : track.album}
              </motion.p>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-caption text-muted mb-2">
                  <span>{formatTime(data.progressMs)}</span>
                  <span>{formatTime(track.durationMs)}</span>
                </div>
                <div className="progress-bar relative h-2" role="slider" aria-label="Playback progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={data.progressPercent}>
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${data.progressPercent}%` }}
                    transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                  />
                  {/* Scrubber handle */}
                  <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-accent border-2 border-bg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>

              {/* Override expiry info */}
              {isOverride && data.override?.expiresAt && (
                <div className="badge-muted mb-4 flex items-center gap-1.5">
                  <Info className="w-3 h-3" />
                  Expires {formatTimeAgo(data.override.expiresAt)} ({formatRelativeTime(data.override.expiresAt)})
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border">
              <Link
                href={isOverride ? (data.override?.externalUrl || '#') : (track.externalUrl || '#')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary group"
                aria-label="Open on music platform"
              >
                <ExternalLink className="w-4 h-4" />
                Open Full Song
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <button className="btn btn-secondary">
                <Heart className="w-4 h-4" />
                Add to Favourites
              </button>
              <button className="btn btn-ghost">
                <Headphones className="w-4 h-4" />
                Queue
              </button>
              <button className="btn btn-ghost">
                <User className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Visualizer when playing */}
      {data.isPlaying && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-end justify-center gap-1.5 h-10"
          aria-hidden="true"
        >
          {[...Array(24)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1.5 rounded-full bg-gradient-to-t from-accent to-artist"
              animate={{ scaleY: [0.05, 1, 0.05] }}
              transition={{
                duration: 0.6 + Math.random() * 0.4,
                repeat: Infinity,
                delay: i * 0.03,
                ease: 'easeInOut',
              }}
              style={{ height: `${15 + Math.random() * 85}%` }}
            />
          ))}
        </motion.div>
      )}

      {/* Override Form Modal */}
      {showOverrideForm && (
        <OverrideForm
          onClose={() => setShowOverrideForm(false)}
          onSubmit={handleOverrideSubmit}
          defaultValues={overrideForm}
        />
      )}

      {/* Source Explanation */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-100px' }}
        className="glass-panel p-4"
      >
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-body-sm font-semibold mb-1">About this playback</h3>
            <p className="text-body-sm text-muted">
              {config.description}
              {data.source === 'automatic' && data.provider && ` Currently streaming from ${data.provider}.`}
              {data.source === 'last_known' && ' This was the last track detected from your connected platforms.'}
              {data.source === 'manual_override' && ' This manual entry will expire automatically or when you cancel it.'}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function OverrideTimer({ expiresAt }: { expiresAt: Date }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = expiresAt.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Expiring...');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <span className="badge-warning flex items-center gap-1.5 animate-pulse">
      <Clock className="w-3 h-3" />
      {timeLeft}
    </span>
  );
}

function NoMusicPlaying({ onSetOverride }: { onSetOverride: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-lg p-8 sm:p-12 lg:p-16 text-center space-y-6"
    >
      <div className="w-24 h-24 mx-auto rounded-2xl bg-card border border-border flex items-center justify-center text-muted">
        <Headphones className="w-12 h-12" />
      </div>
      <h2 className="text-heading-lg font-display font-bold">No music currently playing</h2>
      <p className="text-body text-muted max-w-md mx-auto">
        Connect your music platforms in the admin panel to see your live listening activity, or set a manual override.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button onClick={onSetOverride} className="btn btn-primary">
          <Edit className="w-4 h-4" />
          Set Manual Override
        </button>
        <Link href="/admin/accounts" className="btn btn-secondary">
          <Settings className="w-4 h-4" />
          Connect Platforms
        </Link>
      </div>
    </motion.div>
  );
}

function OverrideForm({
  onClose,
  onSubmit,
  defaultValues,
}: {
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  defaultValues: {
    title: string;
    artist: string;
    album: string;
    artworkUrl: string;
    externalUrl: string;
    statusMessage: string;
    expiresInMinutes: number;
  };
}) {
  const [form, setForm] = useState(defaultValues);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="override-form-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="glass-card-lg w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="override-form-title" className="text-heading-lg font-display font-bold">
            Set Manual Override
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="label">Track Title *</label>
            <input
              id="title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Enter track title"
              required
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="artist" className="label">Artist *</label>
            <input
              id="artist"
              type="text"
              value={form.artist}
              onChange={(e) => setForm({ ...form, artist: e.target.value })}
              className="input"
              placeholder="Enter artist name"
              required
            />
          </div>

          <div>
            <label htmlFor="album" className="label">Album (optional)</label>
            <input
              id="album"
              type="text"
              value={form.album}
              onChange={(e) => setForm({ ...form, album: e.target.value })}
              className="input"
              placeholder="Enter album name"
            />
          </div>

          <div>
            <label htmlFor="artworkUrl" className="label">Artwork URL (optional)</label>
            <input
              id="artworkUrl"
              type="url"
              value={form.artworkUrl}
              onChange={(e) => setForm({ ...form, artworkUrl: e.target.value })}
              className="input"
              placeholder="https://example.com/artwork.jpg"
            />
          </div>

          <div>
            <label htmlFor="externalUrl" className="label">External Link (optional)</label>
            <input
              id="externalUrl"
              type="url"
              value={form.externalUrl}
              onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
              className="input"
              placeholder="https://open.spotify.com/track/..."
            />
          </div>

          <div>
            <label htmlFor="statusMessage" className="label">Status Message (optional)</label>
            <textarea
              id="statusMessage"
              value={form.statusMessage}
              onChange={(e) => setForm({ ...form, statusMessage: e.target.value })}
              className="input min-h-[80px] resize-y"
              placeholder="What are you listening to? Any thoughts?"
              rows={3}
            />
          </div>

          <div>
            <label htmlFor="expiresInMinutes" className="label">Expires In (minutes)</label>
            <input
              id="expiresInMinutes"
              type="number"
              value={form.expiresInMinutes}
              onChange={(e) => setForm({ ...form, expiresInMinutes: parseInt(e.target.value) || 60 })}
              className="input"
              min="5"
              max="10080"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1">
              Set Override
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `in ${diffMins} minutes`;
  if (diffHours < 24) return `in ${diffHours} hours`;
  return `in ${diffDays} days`;
}

function NowPlayingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="skeleton h-10 w-48 rounded-lg" />
        <div className="flex gap-3">
          <div className="skeleton h-10 w-32 rounded-full" />
          <div className="skeleton h-10 w-24 rounded-full" />
        </div>
      </div>
      <div className="glass-card-lg p-8 animate-pulse">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="skeleton w-64 h-64 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-6">
            <div className="skeleton h-6 w-48 rounded-lg" />
            <div className="skeleton h-4 w-32 rounded-lg" />
            <div className="skeleton h-4 w-24 rounded-lg" />
            <div className="skeleton h-2 w-full rounded-full" />
            <div className="flex gap-3">
              <div className="skeleton h-10 w-40 rounded-full" />
              <div className="skeleton h-10 w-32 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}