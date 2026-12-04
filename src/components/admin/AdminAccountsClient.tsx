'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Plug,
  Plus,
  Settings,
  RefreshCw,
  Trash2,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Loader2,
  Wifi,
  WifiOff,
  Shield,
  Key,
  Clock,
  Database,
  Cloud,
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronRight,
  Edit,
  Eye,
  EyeOff,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { cn, formatTimeAgo } from '@/lib/utils';

interface Provider {
  id: string;
  name: string;
  displayName: string;
  icon: React.ReactNode;
  connected: boolean;
  status: 'active' | 'syncing' | 'error' | 'disconnected';
  lastSync: Date | null;
  eventsCount: number;
  scopes: string[];
  authUrl: string;
  description: string;
  color: string;
}

const providers: Provider[] = [
  {
    id: 'spotify',
    name: 'Spotify',
    displayName: 'Spotify',
    icon: <Music className="w-5 h-5" />,
    connected: true,
    status: 'active',
    lastSync: new Date(Date.now() - 1000 * 60 * 15),
    eventsCount: 4521,
    scopes: ['user-read-currently-playing', 'user-read-recently-played', 'user-top-read'],
    authUrl: '/api/auth/spotify',
    description: 'Stream music, access playlists, and get listening history',
    color: '#1DB954',
  },
  {
    id: 'apple_music',
    name: 'Apple Music',
    displayName: 'Apple Music',
    icon: <Music className="w-5 h-5" />,
    connected: true,
    status: 'active',
    lastSync: new Date(Date.now() - 1000 * 60 * 60 * 2),
    eventsCount: 2134,
    scopes: ['library:read', 'playback:read'],
    authUrl: '/api/auth/apple_music',
    description: 'Access Apple Music library and playback history',
    color: '#FA233B',
  },
  {
    id: 'lastfm',
    name: 'Last.fm',
    displayName: 'Last.fm',
    icon: <Music className="w-5 h-5" />,
    connected: true,
    status: 'active',
    lastSync: new Date(Date.now() - 1000 * 60 * 60 * 24),
    eventsCount: 1890,
    scopes: ['user_read'],
    authUrl: '/api/auth/lastfm',
    description: 'Scrobble tracking and detailed listening statistics',
    color: '#D51007',
  },
  {
    id: 'youtube_music',
    name: 'YouTube Music',
    displayName: 'YouTube Music',
    icon: <Play className="w-5 h-5" />,
    connected: false,
    status: 'disconnected',
    lastSync: null,
    eventsCount: 0,
    scopes: ['youtube.readonly', 'youtube.force-ssl'],
    authUrl: '/api/auth/youtube_music',
    description: 'YouTube Music playback history and playlists',
    color: '#FF0000',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    displayName: 'SoundCloud',
    icon: <Cloud className="w-5 h-5" />,
    connected: false,
    status: 'disconnected',
    lastSync: null,
    eventsCount: 0,
    scopes: ['*'],
    authUrl: '/api/auth/soundcloud',
    description: 'Independent artist tracks and uploads',
    color: '#FF5500',
  },
  {
    id: 'deezer',
    name: 'Deezer',
    displayName: 'Deezer',
    icon: <Music className="w-5 h-5" />,
    connected: false,
    status: 'disconnected',
    lastSync: null,
    eventsCount: 0,
    scopes: ['basic_access', 'email', 'listening_history'],
    authUrl: '/api/auth/deezer',
    description: 'HiFi streaming and global catalog access',
    color: '#FF549E',
  },
  {
    id: 'tidal',
    name: 'TIDAL',
    displayName: 'TIDAL',
    icon: <Music className="w-5 h-5" />,
    connected: false,
    status: 'disconnected',
    lastSync: null,
    eventsCount: 0,
    scopes: ['user.read', 'playback.stream'],
    authUrl: '/api/auth/tidal',
    description: 'Lossless audio and exclusive content',
    color: '#0078E8',
  },
  {
    id: 'listenbrainz',
    name: 'ListenBrainz',
    displayName: 'ListenBrainz',
    icon: <Database className="w-5 h-5" />,
    connected: false,
    status: 'disconnected',
    lastSync: null,
    eventsCount: 0,
    scopes: ['user:read', 'listens:read'],
    authUrl: '/api/auth/listenbrainz',
    description: 'Open source listening data and music discovery',
    color: '#0066CC',
  },
];

const statusConfig = {
  active: { label: 'Active', icon: CheckCircle, color: 'text-green-400 bg-green-500/20 border-green-500/30' },
  syncing: { label: 'Syncing', icon: Loader2, color: 'text-accent bg-accent/20 border-accent/30' },
  error: { label: 'Error', icon: AlertCircle, color: 'text-red-400 bg-red-500/20 border-red-500/30' },
  disconnected: { label: 'Disconnected', icon: WifiOff, color: 'text-muted bg-muted/20 border-muted/30' },
};

export function AdminAccountsClient() {
  const [syncingProvider, setSyncingProvider] = useState<string | null>(null);

  const handleConnect = (providerId: string) => {
    // In production, redirect to OAuth flow
    window.location.href = providers.find(p => p.id === providerId)!.authUrl;
  };

  const handleDisconnect = async (providerId: string) => {
    if (!confirm(`Disconnect ${providers.find(p => p.id === providerId)!.displayName}? This will remove all synced data.`)) {
      return;
    }
    // In production: await fetch(`/api/admin/accounts/${providerId}`, { method: 'DELETE' });
    alert('Disconnected! (Demo mode)');
  };

  const handleSync = async (providerId: string) => {
    setSyncingProvider(providerId);
    // In production: await fetch(`/api/admin/accounts/${providerId}/sync`, { method: 'POST' });
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSyncingProvider(null);
    alert('Sync complete! (Demo mode)');
  };

  const copyToken = async (providerId: string) => {
    // In production, copy actual token
    await navigator.clipboard.writeText(`demo-token-${providerId}-${Date.now()}`);
    alert('Token copied to clipboard! (Demo token)');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-display font-bold gradient-text">Connected Accounts</h1>
          <p className="text-body text-muted mt-1">Manage your music platform connections and sync settings</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Platform
          </button>
        </div>
      </div>

      {/* Provider Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((provider, index) => (
          <motion.article
            key={provider.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.05 + index * 0.05, duration: 0.4 }}
            className="glass-card p-6 relative overflow-hidden group"
            style={{ borderColor: provider.connected ? `${provider.color}40` : undefined }}
          >
            {/* Connected indicator */}
            {provider.connected && (
              <div className="absolute top-4 right-4">
                <span className="badge-success">
                  <CheckCircle className="w-3 h-3" />
                  Connected
                </span>
              </div>
            )}

            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-white flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${provider.color}, ${provider.color}dd)` }}
              >
                {provider.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-heading-md font-display font-bold truncate">{provider.displayName}</h3>
                <p className="text-body-sm text-muted">{provider.description}</p>
              </div>
            </div>

            {/* Status */}
            <div className="mb-6">
              const config = statusConfig[provider.status];
              const Icon = config.icon;
              <div className="flex items-center gap-3">
                <span className={cn('badge flex items-center gap-1.5', config.color)}>
                  <Icon className="w-3 h-3" />
                  {config.label}
                  {provider.status === 'syncing' && <Loader2 className="w-3 h-3 animate-spin" />}
                </span>
                {provider.connected && provider.lastSync && (
                  <span className="text-caption text-muted">
                    Last sync {formatTimeAgo(provider.lastSync)}
                  </span>
                )}
              </div>
            </div>

            {/* Stats */}
            {provider.connected && (
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-card-hover/50">
                <div className="text-center">
                  <p className="text-heading-md font-display font-bold text-accent">{provider.eventsCount.toLocaleString()}</p>
                  <p className="text-caption text-muted">Events Synced</p>
                </div>
                <div className="text-center">
                  <p className="text-heading-md font-display font-bold text-artist">{provider.scopes.length}</p>
                  <p className="text-caption text-muted">Permissions</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              {provider.connected ? (
                <>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleSync(provider.id)}
                      disabled={syncingProvider === provider.id || provider.status === 'syncing'}
                      className="btn btn-primary flex-1"
                    >
                      {syncingProvider === provider.id ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Syncing...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          Sync Now
                        </>
                      )}
                    </button>
                    <Link
                      href={`/admin/accounts/${provider.id}/settings`}
                      className="btn btn-secondary flex-1"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => copyToken(provider.id)}
                      className="btn btn-ghost flex-1"
                    >
                      <Key className="w-4 h-4" />
                      Copy Token
                    </button>
                    <button
                      onClick={() => handleDisconnect(provider.id)}
                      className="btn btn-ghost flex-1 text-red-400 hover:bg-red-500/10 border-red-500/30"
                    >
                      <Trash2 className="w-4 h-4" />
                      Disconnect
                    </button>
                  </div>
                </>
              ) : (
                <Link
                  href={provider.authUrl}
                  className="btn btn-primary w-full group"
                >
                  <Plus className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  Connect {provider.displayName}
                </Link>
              )}

              {/* Permissions details */}
              {provider.connected && (
                <details className="group">
                  <summary className="flex items-center justify-between text-caption text-muted cursor-pointer p-2 rounded-xl hover:bg-card-hover transition-colors">
                    <span>View Permissions & Scopes</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
                  </summary>
                  <div className="mt-2 p-3 rounded-xl bg-card border border-border">
                    <div className="flex flex-wrap gap-2">
                      {provider.scopes.map((scope, i) => (
                        <span key={i} className="badge-muted text-[10px]">{scope}</span>
                      ))}
                    </div>
                  </div>
                </details>
              )}
            </div>
          </motion.article>
        ))}
      </div>

      {/* OAuth Setup Guide */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <h2 className="text-heading-lg font-display font-bold gradient-text mb-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <Shield className="w-5 h-5" />
          </div>
          OAuth Setup Guide
        </h2>
        <p className="text-body text-muted mb-6">
          To connect music platforms, you need to create OAuth applications on each platform's developer portal.
          Here are the required redirect URIs for each platform:
        </p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {providers.map(provider => (
            <div key={provider.id} className="glass-panel p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ background: `linear-gradient(135deg, ${provider.color}, ${provider.color}dd)` }}>
                  {provider.icon}
                </div>
                <h4 className="font-semibold">{provider.displayName}</h4>
              </div>
              <div className="space-y-2 text-body-sm">
                <div className="text-muted">Redirect URI:</div>
                <code className="text-accent bg-card-hover px-2 py-1 rounded text-xs break-all block">
                  {typeof window !== 'undefined' ? window.location.origin : 'https://your-domain.com'}/api/auth/callback/{provider.id}
                </code>
                <a
                  href={`https://developer.${provider.id === 'apple_music' ? 'apple' : provider.id === 'youtube_music' ? 'google' : provider.id}.com`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm w-full"
                >
                  <ExternalLink className="w-3 h-3" />
                  Developer Portal
                </a>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}