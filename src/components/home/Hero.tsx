'use client';

import { motion } from 'framer-motion';
import { Music, Headphones, BarChart3, BookOpen, FolderKanban, Sparkles, Zap, Compass } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Hero() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      {/* Background decorative elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
          style={{ background: 'linear-gradient(135deg, var(--accent), var(--artist))' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
          style={{ background: 'linear-gradient(135deg, var(--artist), var(--accent))' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl opacity-5"
          style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, delay: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
        />
      </div>

      <div className="relative z-10 glass-card-lg p-8 sm:p-12 lg:p-16 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-caption font-medium mb-8"
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>Your Personal Music Identity</span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          id="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-display-xl sm:text-display-lg lg:text-display-xl font-display font-extrabold tracking-tighter mb-6 bg-gradient-to-r from-foreground via-accent to-artist bg-clip-text text-transparent"
        >
          listen to what i{' '}
          <span className="relative">
            <span className="relative z-10">am</span>
            <span className="absolute bottom-1 left-0 right-0 h-2 bg-accent/30" />
          </span>{' '}
          listening to
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-body-lg sm:text-heading-sm text-muted max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Curated collections, listening history, musical memories — all in one place.
          Not a social network. Just your music, your way.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/collections/the-rock-archive"
            className="btn btn-primary btn-lg group"
          >
            <Compass className="w-5 h-5" />
            Explore THE ROCK ARCHIVE
            <Zap className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/now-playing"
            className="btn btn-secondary btn-lg"
          >
            <Headphones className="w-5 h-5" />
            Now Playing
          </Link>
        </motion.div>

        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
        >
          <FeatureHighlight
            icon={<Music className="w-6 h-6" />}
            label="100 Tracks"
            description="THE ROCK ARCHIVE"
          />
          <FeatureHighlight
            icon={<BarChart3 className="w-6 h-6" />}
            label="Live Stats"
            description="Real listening data"
          />
          <FeatureHighlight
            icon={<BookOpen className="w-6 h-6" />}
            label="Music Diary"
            description="Your musical thoughts"
          />
          <FeatureHighlight
            icon={<FolderKanban className="w-6 h-6" />}
            label="Collections"
            description="Curated playlists"
          />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted"
        aria-hidden="true"
      >
        <span className="text-caption">Scroll to explore</span>
        <motion.div
          className="w-1 h-6 bg-gradient-to-b from-accent to-transparent rounded-full"
          animate={{ scaleY: [1, 0.3, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </section>
  );
}

function FeatureHighlight({ icon, label, description }: { icon: React.ReactNode; label: string; description: string }) {
  return (
    <div className="p-4 rounded-xl hover:bg-card-hover transition-all duration-300 group">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-card border border-border mb-3 group-hover:border-accent/30 group-hover:bg-card-hover transition-all duration-300 text-accent">
        {icon}
      </div>
      <p className="text-heading-sm font-display font-bold mb-1">{label}</p>
      <p className="text-body-sm text-muted">{description}</p>
    </div>
  );
}