'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import {
  BookOpen,
  Calendar,
  Heart,
  Tag,
  Clock,
  ExternalLink,
  ChevronLeft,
  ArrowLeft,
  Music,
  User,
  Album,
  Eye,
  Lock,
  Globe,
  Share2,
  Copy,
  Edit,
  Trash2,
  ChevronRight,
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

interface DiaryEntryClientProps {
  entry: DiaryEntry;
}

export function DiaryEntryClient({ entry }: DiaryEntryClientProps) {
  const [copied, setCopied] = useState(false);

  const copyUrl = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-3xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/diary"
          className="btn btn-ghost btn-sm group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Diary
        </Link>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost btn-sm" onClick={copyUrl} aria-label={copied ? 'Copied!' : 'Copy link'}>
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button className="btn btn-ghost btn-sm" aria-label="Share">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Featured Image */}
      {entry.imageUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="relative aspect-video rounded-2xl overflow-hidden bg-card-hover"
        >
          <img
            src={entry.imageUrl}
            alt={entry.title}
            className="w-full h-full object-cover"
            loading="eager"
          />
          {/* Mood badge on image */}
          {entry.mood && (
            <div className="absolute top-4 left-4">
              <span className="badge-accent">
                <Heart className="w-3 h-3" />
                {entry.mood}
              </span>
            </div>
          )}
        </motion.div>
      )}

      {/* Entry Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <time className="text-caption text-muted" dateTime={entry.publishedAt.toISOString()}>
            Published {format(entry.publishedAt, 'MMMM d, yyyy')} at {format(entry.publishedAt, 'h:mm a')}
          </time>
          {entry.updatedAt > entry.publishedAt && (
            <span className="text-caption text-muted">
              Updated {format(entry.updatedAt, 'MMMM d, yyyy')}
            </span>
          )}
          <span className={cn('badge text-[10px]', entry.status === 'published' ? 'badge-success' : 'badge-warning')}>
            {entry.status === 'published' ? <Eye className="w-2.5 h-2.5" /> : <Edit className="w-2.5 h-2.5" />}
            {entry.status.charAt(0).toUpperCase() + entry.status.slice(1)}
          </span>
          <span className={cn('badge text-[10px]', entry.visibility === 'public' ? 'badge-accent' : 'badge-muted')}>
            {entry.visibility === 'public' ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
            {entry.visibility.charAt(0).toUpperCase() + entry.visibility.slice(1)}
          </span>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-display-sm sm:text-display-md font-display font-bold gradient-text"
        >
          {entry.title}
        </motion.h1>
      </motion.div>

      {/* Music Attachments */}
      {(entry.track || entry.artist || entry.album) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-panel p-4 space-y-3"
        >
          <div className="flex items-center gap-2 text-caption text-muted">
            <Music className="w-4 h-4 text-accent" />
            <span>Listening to:</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {entry.track && (
              <Link
                href={`/track/${entry.track.id}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card-hover border border-border hover:border-accent/30 transition-colors"
              >
                <Music className="w-4 h-4 text-accent" />
                <span className="text-body-sm font-medium">{entry.track.title}</span>
                <span className="text-muted">—</span>
                <span className="text-body-sm text-muted">{entry.track.artist}</span>
              </Link>
            )}
            {entry.artist && (
              <Link
                href={`/artist/${entry.artist.id}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card-hover border border-border hover:border-artist/30 transition-colors"
              >
                <User className="w-4 h-4 text-artist" />
                <span className="text-body-sm font-medium">{entry.artist.name}</span>
              </Link>
            )}
            {entry.album && (
              <Link
                href={`/album/${entry.album.id}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card-hover border border-border hover:border-muted/30 transition-colors"
              >
                <Album className="w-4 h-4 text-muted" />
                <span className="text-body-sm font-medium">{entry.album.title}</span>
              </Link>
            )}
          </div>
        </motion.div>
      )}

      {/* Tags */}
      {entry.tags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap gap-2"
        >
          {entry.tags.map((tag) => (
            <Link
              key={tag}
              href={`/diary?tag=${encodeURIComponent(tag)}`}
              className="badge-muted hover:bg-accent/10 hover:text-accent hover:border-accent/30 transition-all"
            >
              <Tag className="w-3 h-3" />
              {tag}
            </Link>
          ))}
        </motion.div>
      )}

      {/* Body Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.6 }}
        className="prose prose-invert max-w-none glass-card p-6 lg:p-8"
      >
        <ReactMarkdown
          components={{
            h1: ({ children }) => <h1 className="text-heading-xl font-display font-bold mb-4 mt-8">{children}</h1>,
            h2: ({ children }) => <h2 className="text-heading-lg font-display font-bold mb-3 mt-8 pb-2 border-b border-border">{children}</h2>,
            h3: ({ children }) => <h3 className="text-heading-md font-display font-bold mb-2 mt-6">{children}</h3>,
            p: ({ children }) => <p className="text-body text-muted/90 mb-4 leading-relaxed">{children}</p>,
            strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
            em: ({ children }) => <em className="italic text-foreground">{children}</em>,
            ul: ({ children }) => <ul className="list-disc list-inside space-y-2 mb-4 text-muted/90">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal list-inside space-y-2 mb-4 text-muted/90">{children}</ol>,
            li: ({ children }) => <li className="leading-relaxed">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-accent pl-4 italic text-muted/80 my-4">
                {children}
              </blockquote>
            ),
            code: ({ children }) => (
              <code className="bg-card-hover px-1.5 py-0.5 rounded text-sm font-mono text-accent">
                {children}
              </code>
            ),
            pre: ({ children }) => (
              <pre className="bg-card-hover p-4 rounded-xl overflow-x-auto mb-4">
                {children}
              </pre>
            ),
            a: ({ children, href }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline underline-offset-2 hover:text-accent/70 transition-colors"
              >
                {children}
                <ExternalLink className="w-3 h-3 inline-block ml-1" />
              </a>
            ),
            img: ({ src, alt }) => (
              <div className="my-6 rounded-xl overflow-hidden">
                <img src={src} alt={alt} className="w-full h-auto" loading="lazy" />
              </div>
            ),
            hr: () => <hr className="divider my-8" />,
          }}
        >
          {entry.body}
        </ReactMarkdown>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <Link href="/diary" className="text-body-sm text-muted hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4 inline mr-1" />
            All Entries
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/diary/${entry.id}/edit`}
            className="btn btn-ghost btn-sm"
          >
            <Edit className="w-4 h-4" />
            Edit
          </Link>
        </div>
      </motion.div>
    </motion.article>
  );
}

// Missing imports
import { useState } from 'react';
import { Check, Globe, Lock } from 'lucide-react';