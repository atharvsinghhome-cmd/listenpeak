'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Music,
  Headphones,
  BookOpen,
  FolderKanban,
  BarChart3,
  Plug,
  TrendingUp,
  Clock,
  Users,
  Play,
  Pause,
  Zap,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Loader2,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Calendar,
  Star,
  Award,
  Crown,
  Target,
  Activity,
  Shield,
  Bell,
  Settings,
  Search,
  Filter,
  Download,
  Upload,
  Database,
  Cloud,
  Key,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { cn, formatTimeAgo, formatNumber } from '@/lib/utils';

interface DashboardStats {
  totalTracks: number;
  totalListeningEvents: number;
  totalDiaryEntries: number;
  totalCollections: number;
  connectedAccounts: number;
  activeProviders: number;
  nowPlayingStatus: 'playing' | 'paused' | 'unavailable';
  lastSync: Date | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
}

interface RecentActivity {
  id: string;
  type: 'listen' | 'diary' | 'collection' | 'sync' | 'override';
  title: string;
  description: string;
  timestamp: Date;
  metadata?: any;
}

const mockStats: DashboardStats = {
  totalTracks: 1247,
  totalListeningEvents: 8934,
  totalDiaryEntries: 47,
  totalCollections: 6,
  connectedAccounts: 4,
  activeProviders: 3,
  nowPlayingStatus: 'playing',
  lastSync: new Date(Date.now() - 1000 * 60 * 15),
  syncStatus: 'success',
};

const mockRecentActivity: RecentActivity[] = [
  {
    id: '1',
    type: 'listen',
    title: 'Bohemian Rhapsody — Queen',
    description: 'Played on Spotify',
    timestamp: new Date(Date.now() - 1000 * 60 * 10),
  },
  {
    id: '2',
    type: 'diary',
    title: 'Rediscovering Master of Puppets',
    description: 'New diary entry published',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
  {
    id: '3',
    type: 'sync',
    title: 'Spotify Sync Complete',
    description: 'Added 23 new listening events',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    id: '4',
    type: 'collection',
    title: 'Metal Essentials',
    description: 'Collection updated with 5 new tracks',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
  },
  {
    id: '5',
    type: 'override',
    title: 'Manual Override Set',
    description: 'Stairway to Heaven — Led Zeppelin (expires in 45m)',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12),
  },
];

const mockProviders = [
  { name: 'Spotify', connected: true, lastSync: new Date(Date.now() - 1000 * 60 * 15), status: 'active', events: 4521 },
  { name: 'Apple Music', connected: true, lastSync: new Date(Date.now() - 1000 * 60 * 60 * 2), status: 'active', events: 2134 },
  { name: 'Last.fm', connected: true, lastSync: new Date(Date.now() - 1000 * 60 * 60 * 24), status: 'active', events: 1890 },
  { name: 'YouTube Music', connected: false, lastSync: null, status: 'disconnected', events: 0 },
  { name: 'SoundCloud', connected: false, lastSync: null, status: 'disconnected', events: 0 },
  { name: 'Deezer', connected: false, lastSync: null, status: 'disconnected', events: 0 },
];

export function AdminDashboardClient() {
  const [stats, setStats] = useState<DashboardStats>(mockStats);
  const [recentActivity] = useState<RecentActivity[]>(mockRecentActivity);
  const [providers] = useState(mockProviders);
  const [isLoading, setIsLoading] = useState(false);
  const [nowPlaying, setNowPlaying] = useState({
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    isPlaying: true,
    progress: 36,
    provider: 'Spotify',
  });

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      // In production: const response = await fetch('/api/admin/stats');
      // For now, just simulate
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active': return { label: 'Active', icon: CheckCircle, color: 'text-green-400 bg-green-500/20 border-green-500/30' };
      case 'syncing': return { label: 'Syncing', icon: Loader2, color: 'text-accent bg-accent/20 border-accent/30' };
      case 'error': return { label: 'Error', icon: AlertCircle, color: 'text-red-400 bg-red-500/20 border-red-500/30' };
      default: return { label: 'Disconnected', icon: WifiOff, color: 'text-muted bg-muted/20 border-muted/30' };
    }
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
          <h1 className="text-display-sm font-display font-bold gradient-text">Dashboard</h1>
          <p className="text-body text-muted mt-1">Overview of your music identity</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost" onClick={fetchStats} disabled={isLoading}>
            <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
            Refresh
          </button>
          <Link href="/admin/music/new" className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Track
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={<Music className="w-5 h-5" />}
          value={formatNumber(stats.totalTracks)}
          label="Total Tracks"
          color="accent"
        />
        <StatCard
          icon={<Headphones className="w-5 h-5" />}
          value={formatNumber(stats.totalListeningEvents)}
          label="Listening Events"
          color="artist"
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5" />}
          value={stats.totalDiaryEntries}
          label="Diary Entries"
          color="accent"
        />
        <StatCard
          icon={<FolderKanban className="w-5 h-5" />}
          value={stats.totalCollections}
          label="Collections"
          color="artist"
        />
        <StatCard
          icon={<Plug className="w-5 h-5" />}
          value={stats.connectedAccounts}
          label="Connected Accounts"
          subtitle={`${stats.activeProviders} active`}
          color="accent"
        />
        <StatCard
          icon={<Shield className="w-5 h-5" />}
          value={stats.nowPlayingStatus === 'playing' ? 'Live' : 'Idle'}
          label="Now Playing"
          color="artist"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Now Playing & Provider Status */}
        <div className="lg:col-span-2 space-y-6">
          {/* Now Playing */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-lg p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
                  <Music className="w-5 h-5" />
                </div>
                Now Playing
              </h2>
              <div className="flex items-center gap-3">
                <span className={cn('badge', stats.nowPlayingStatus === 'playing' ? 'badge-success' : stats.nowPlayingStatus === 'paused' ? 'badge-warning' : 'badge-muted')}>
                  {stats.nowPlayingStatus === 'playing' && <Play className="w-3 h-3" />}
                  {stats.nowPlayingStatus === 'paused' && <Pause className="w-3 h-3" />}
                  {stats.nowPlayingStatus === 'unavailable' && <Zap className="w-3 h-3" />}
                  {stats.nowPlayingStatus.charAt(0).toUpperCase() + stats.nowPlayingStatus.slice(1)}
                </span>
                <Link href="/now-playing" className="btn btn-ghost btn-sm" target="_blank">
                  <ExternalLink className="w-4 h-4" />
                  View Public
                </Link>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6">
              <div className="relative flex-shrink-0 w-48 h-48 sm:w-56 sm:h-56 rounded-xl overflow-hidden bg-card-hover shadow-glass">
                <img
                  src={nowPlaying.artworkUrl}
                  alt={`${nowPlaying.title} by ${nowPlaying.artist}`}
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                <div className="absolute bottom-3 right-3">
                  <button className="w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center shadow-glass-lg hover:bg-accent/90 transition-all">
                    {nowPlaying.isPlaying ? <Pause className="w-5 h-5 ml-1" /> : <Play className="w-5 h-5 ml-1" />}
                  </button>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-3">
                  <span className="badge-accent">
                    <Zap className="w-3 h-3" />
                    {nowPlaying.provider}
                  </span>
                  <span className="badge-muted">
                    {nowPlaying.progress}%
                  </span>
                </div>
                <h3 className="text-heading-lg font-display font-bold mb-1">{nowPlaying.title}</h3>
                <p className="text-body text-artist font-medium mb-1">{nowPlaying.artist}</p>
                <p className="text-body-sm text-muted mb-4">from {nowPlaying.album}</p>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-caption text-muted mb-2">
                    <span>0:00</span>
                    <span>5:54</span>
                  </div>
                  <div className="progress-bar h-2">
                    <motion.div
                      className="progress-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${nowPlaying.progress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link href="/admin/music" className="btn btn-secondary">
                    <Edit className="w-4 h-4" />
                    Manage Music
                  </Link>
                  <Link href="/now-playing" className="btn btn-ghost" target="_blank">
                    <ExternalLink className="w-4 h-4" />
                    View Public Page
                  </Link>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Provider Status */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
                  <Plug className="w-5 h-5" />
                </div>
                Connected Accounts
              </h2>
              <Link href="/admin/accounts" className="btn btn-ghost btn-sm">
                Manage All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-3">
              {providers.map((provider, index) => {
                const config = getStatusConfig(provider.status);
                const Icon = config.icon;
                return (
                  <motion.div
                    key={provider.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + index * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-xl bg-card-hover hover:bg-card transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-accent to-artist text-black">
                        {provider.name === 'Spotify' && <Music className="w-5 h-5" />}
                        {provider.name === 'Apple Music' && <Music className="w-5 h-5" />}
                        {provider.name === 'Last.fm' && <Music className="w-5 h-5" />}
                        {provider.name === 'YouTube Music' && <Play className="w-5 h-5" />}
                        {provider.name === 'SoundCloud' && <Cloud className="w-5 h-5" />}
                        {provider.name === 'Deezer' && <Music className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium">{provider.name}</p>
                        <p className="text-caption text-muted">
                          {provider.connected ? `${formatNumber(provider.events)} events • Last sync ${formatTimeAgo(provider.lastSync!)}` : 'Not connected'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn('badge', config.color)}>
                        <Icon className="w-3 h-3" />
                        {config.label}
                      </span>
                      {provider.connected && (
                        <Link href={`/admin/accounts/${provider.name.toLowerCase()}`} className="btn btn-ghost btn-sm">
                          <Settings className="w-4 h-4" />
                        </Link>
                      )}
                      {!provider.connected && (
                        <Link href="/admin/accounts" className="btn btn-primary btn-sm">
                          <Plus className="w-4 h-4" />
                          Connect
                        </Link>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* Right Column - Quick Stats & Recent Activity */}
        <div className="space-y-6">
          {/* Quick Insights */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <h2 className="text-heading-lg font-display font-bold gradient-text mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
                <Target className="w-5 h-5" />
              </div>
              Quick Insights
            </h2>
            <div className="space-y-4">
              <InsightRow
                icon={<Award className="w-5 h-5" />}
                title="Top Genre"
                value="Metal"
                subtitle="35% of listening time"
                color="accent"
              />
              <InsightRow
                icon={<Crown className="w-5 h-5" />}
                title="Top Artist"
                value="Metallica"
                subtitle="234 plays this year"
                color="artist"
              />
              <InsightRow
                icon={<Activity className="w-5 h-5" />}
                title="Current Streak"
                value="12 days"
                subtitle="Longest: 47 days"
                color="accent"
              />
              <InsightRow
                icon={<Calendar className="w-5 h-5" />}
                title="Most Active Day"
                value="Friday"
                subtitle="Avg. 28 plays"
                color="artist"
              />
              <InsightRow
                icon={<Clock className="w-5 h-5" />}
                title="Peak Hour"
                value="21:00"
                subtitle="Evening listening sessions"
                color="accent"
              />
            </div>
          </motion.section>

          {/* Recent Activity */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
                  <Activity className="w-5 h-5" />
                </div>
                Recent Activity
              </h2>
              <Link href="/admin/activity" className="btn btn-ghost btn-sm">
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-3">
              {recentActivity.map((activity, index) => {
                const typeConfig = {
                  listen: { icon: Headphones, color: 'accent' },
                  diary: { icon: BookOpen, color: 'artist' },
                  collection: { icon: FolderKanban, color: 'accent' },
                  sync: { icon: RefreshCw, color: 'artist' },
                  override: { icon: Zap, color: 'accent' },
                }[activity.type];

                const Icon = typeConfig.icon;
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + index * 0.05 }}
                    className="flex items-start gap-4 p-3 rounded-xl hover:bg-card-hover transition-colors"
                  >
                    <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', `text-${typeConfig.color} bg-${typeConfig.color}/10`)}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-body-sm text-muted">{activity.description}</p>
                    </div>
                    <time className="text-caption text-muted flex-shrink-0" dateTime={activity.timestamp.toISOString()}>
                      {formatTimeAgo(activity.timestamp)}
                    </time>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          {/* Sync Status */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
                  <Database className="w-5 h-5" />
                </div>
                Sync Status
              </h2>
              <span className={cn('badge', stats.syncStatus === 'success' ? 'badge-success' : stats.syncStatus === 'syncing' ? 'badge-warning' : 'badge-danger')}>
                {stats.syncStatus === 'syncing' && <Loader2 className="w-3 h-3 animate-spin" />}
                {stats.syncStatus === 'success' && <CheckCircle className="w-3 h-3" />}
                {stats.syncStatus === 'error' && <AlertCircle className="w-3 h-3" />}
                {stats.syncStatus.charAt(0).toUpperCase() + stats.syncStatus.slice(1)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="glass-panel p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-caption text-muted">Last Successful Sync</p>
                    <p className="font-medium">{stats.lastSync ? formatTimeAgo(stats.lastSync) : 'Never'}</p>
                  </div>
                </div>
                <div className="text-body-sm text-muted">
                  {stats.activeProviders} of 6 providers active
                </div>
              </div>
              <div className="glass-panel p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-artist/10 border border-artist/20 flex items-center justify-center text-artist">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-caption text-muted">Next Scheduled Sync</p>
                    <p className="font-medium">In 15 minutes</p>
                  </div>
                </div>
                <div className="text-body-sm text-muted">
                  Automatic sync every 15 minutes
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button className="btn btn-primary flex-1" disabled={stats.syncStatus === 'syncing'}>
                <RefreshCw className={cn('w-4 h-4', stats.syncStatus === 'syncing' && 'animate-spin')} />
                Sync Now
              </button>
              <Link href="/admin/accounts" className="btn btn-secondary flex-1">
                <Settings className="w-4 h-4" />
                Manage Providers
              </Link>
            </div>
          </motion.section>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, value, label, color = 'accent', subtitle }: { icon: React.ReactNode; value: string | number; label: string; color?: 'accent' | 'artist'; subtitle?: string }) {
  const colorClasses = {
    accent: 'text-accent bg-accent/10 border-accent/20',
    artist: 'text-artist bg-artist/10 border-artist/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      className={cn('glass-card p-5 relative overflow-hidden group', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}>
          {icon}
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-heading-lg font-display font-bold text-foreground mb-1">{value}</p>
        <p className="text-body-sm text-muted">{label}</p>
        {subtitle && <p className="text-caption text-muted mt-1">{subtitle}</p>}
      </div>
      <div className={cn('absolute bottom-0 left-0 right-0 h-1', colorClasses[color].replace('border-', 'bg-').replace('/20', ''))} />
    </motion.div>
  );
}

function InsightRow({ icon, title, value, subtitle, color = 'accent' }: { icon: React.ReactNode; title: string; value: string; subtitle: string; color?: 'accent' | 'artist' }) {
  const colorClasses = {
    accent: 'text-accent bg-accent/10 border-accent/20',
    artist: 'text-artist bg-artist/10 border-artist/20',
  };

  return (
    <div className="flex items-center gap-4 p-3 rounded-xl bg-card-hover/50 hover:bg-card-hover/100 transition-colors">
      <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-caption text-muted">{title}</p>
        <p className="font-medium text-foreground">{value}</p>
        <p className="text-caption text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

// Missing imports
import { Pause, ChevronRight, Settings, Link, Activity, Calendar, Clock, Target, Crown, Award, Database, Cloud, Bell, RefreshCw, CheckCircle, AlertCircle, Loader2, WifiOff, Key, Wifi, Upload, Download, Filter, Search, Plus, Edit, Trash2, Eye, EyeOff, ExternalLink, ChevronDown, Menu, X, Sun, Moon, Shield, User, LogOut, Music, Plug, BookOpen, FolderKanban, BarChart3, Settings2, LayoutDashboard } from 'lucide-react';