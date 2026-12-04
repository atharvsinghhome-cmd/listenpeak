'use client';

import { motion } from 'framer-motion';
import { Play, Pause, Headphones, Music, ExternalLink, Clock, Zap, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface NowPlayingProps {
  // In production, fetch from API
}

export function NowPlayingSection() {
  // Mock data - replace with real API data
  const nowPlaying = {
    track: {
      id: 1,
      title: 'Bohemian Rhapsody',
      artist: 'Queen',
      album: 'A Night at the Opera',
      artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
      durationMs: 354000,
    },
    progressMs: 127000,
    progressPercent: 36,
    isPlaying: true,
    source: 'automatic', // 'automatic', 'manual', 'last_known', 'unavailable'
    provider: 'Spotify',
    lastUpdated: new Date(),
  };

  if (!nowPlaying) {
    return <NoMusicPlaying />;
  }

  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    return `${mins}:${(secs % 60).toString().padStart(2, '0')}`;
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card-lg p-6 sm:p-8"
      aria-labelledby="now-playing-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <motion.h2
          id="now-playing-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <Music className="w-5 h-5" />
          </div>
          Now Playing
        </motion.h2>
        <div className="flex items-center gap-3">
          <SourceBadge source={nowPlaying.source} provider={nowPlaying.provider} />
          <span className="badge-muted">
            <Clock className="w-3 h-3" />
            Updated {formatTimeAgo(nowPlaying.lastUpdated)}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Album Artwork */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="relative flex-shrink-0"
        >
          <div className="w-48 h-48 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-xl overflow-hidden bg-card-hover shadow-glass-lg">
            <img
              src={nowPlaying.track.artworkUrl}
              alt={`${nowPlaying.track.title} by ${nowPlaying.track.artist}`}
              className="w-full h-full object-cover transition-transform duration-500 ease-spring hover:scale-105"
              loading="lazy"
            />
          </div>
          
          {/* Play/Pause overlay */}
          <div className="absolute bottom-4 right-4">
            <button
              className="w-14 h-14 rounded-full bg-accent text-black flex items-center justify-center shadow-glass-lg hover:bg-accent/90 hover:scale-105 transition-all duration-300 group"
              aria-label={nowPlaying.isPlaying ? 'Pause' : 'Play'}
            >
              {nowPlaying.isPlaying ? (
                <Pause className="w-6 h-6 ml-1" />
              ) : (
                <Play className="w-6 h-6 ml-1" />
              )}
            </button>
          </div>
        </motion.div>

        {/* Track Info */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1 min-w-0 flex flex-col justify-center"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="badge-accent">
              <Zap className="w-3 h-3" />
              LIVE
            </span>
          </div>
          
          <h3 className="text-heading-lg sm:text-heading-xl font-display font-bold mb-2 line-clamp-1">
            {nowPlaying.track.title}
          </h3>
          
          <p className="text-body text-artist font-medium mb-1">
            {nowPlaying.track.artist}
          </p>
          
          <p className="text-body-sm text-muted mb-4">
            from {nowPlaying.track.album}
          </p>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-caption text-muted mb-2">
              <span>{formatTime(nowPlaying.progressMs)}</span>
              <span>{formatTime(nowPlaying.track.durationMs)}</span>
            </div>
            <div className="progress-bar">
              <motion.div
                className="progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${nowPlaying.progressPercent}%` }}
                transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
                style={{ width: `${nowPlaying.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`https://open.spotify.com/track/${nowPlaying.track.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary group"
            >
              <ExternalLink className="w-4 h-4" />
              Open on Spotify
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <button className="btn btn-secondary">
              <Heart className="w-4 h-4" />
              Add to Favourites
            </button>
          </div>
        </motion.div>
      </div>

      {/* Visualizer bars when playing */}
      {nowPlaying.isPlaying && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex items-end justify-center gap-1.5 h-8"
          aria-hidden="true"
        >
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 rounded-full bg-gradient-to-t from-accent to-artist"
              animate={{ scaleY: [0.1, 1, 0.1] }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.05,
                ease: 'easeInOut',
              }}
              style={{ height: `${20 + Math.random() * 60}%` }}
            />
          ))}
        </motion.div>
      )}
    </motion.section>
  );
}

function SourceBadge({ source, provider }: { source: string; provider: string }) {
  const sourceConfig = {
    manual_override: { label: 'Manual', icon: Zap, color: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30' },
    automatic: { label: 'Auto', icon: Zap, color: 'text-accent bg-accent/20 border-accent/30' },
    last_known: { label: 'Last Known', icon: Clock, color: 'text-muted bg-card-hover border-border' },
    unavailable: { label: 'Unavailable', icon: Music, color: 'text-muted bg-card-hover border-border' },
  };

  const config = sourceConfig[source as keyof typeof sourceConfig] || sourceConfig.unavailable;
  const Icon = config.icon;

  return (
    <span className={cn('badge flex items-center gap-1.5', config.color)}>
      <Icon className="w-3 h-3" />
      {config.label}
      {provider && <span className="text-[10px] opacity-70">{provider}</span>}
    </span>
  );
}

function NoMusicPlaying() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      className="glass-card-lg p-8 sm:p-12 lg:p-16 text-center"
    >
      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-card border border-border flex items-center justify-center text-muted">
        <Headphones className="w-10 h-10" />
      </div>
      <h2 className="text-heading-lg font-display font-bold mb-3">No music currently playing</h2>
      <p className="text-body text-muted mb-6 max-w-md mx-auto">
        Connect your music platforms in the admin panel to see your live listening activity.
      </p>
      <Link href="/admin/accounts" className="btn btn-primary">
        <Headphones className="w-4 h-4" />
        Connect Platforms
      </Link>
    </motion.section>
  );
}

function formatTimeAgo(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}