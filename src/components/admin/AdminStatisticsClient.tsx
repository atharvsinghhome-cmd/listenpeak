'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Headphones,
  Music,
  User,
  Award,
  Calendar,
  Target,
  Crown,
  PieChart,
  Activity,
  ChevronRight,
  Download,
  RefreshCw,
  Filter,
  DateRange,
} from 'lucide-react';
import { cn, formatNumber, formatDuration } from '@/lib/utils';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from 'recharts';

const COLORS = ['#00d4aa', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#22c55e', '#f97316'];

interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  trend?: { value: number; label: string };
  color?: 'accent' | 'artist' | 'muted';
  subtitle?: string;
}

function StatCard({ icon, value, label, trend, color = 'accent', subtitle }: StatCardProps) {
  const colorClasses = {
    accent: 'text-accent bg-accent/10 border-accent/20',
    artist: 'text-artist bg-artist/10 border-artist/20',
    muted: 'text-muted bg-muted/10 border-muted/20',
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
        {trend && (
          <span className={cn('text-caption font-medium flex items-center gap-1', trend.value >= 0 ? 'text-green-400' : 'text-red-400')}>
            <TrendingUp className={cn('w-3 h-3', trend.value >= 0 ? '' : 'rotate-180')} />
            {Math.abs(trend.value)}%
          </span>
        )}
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

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

function ChartCard({ title, subtitle, children, action }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      className="glass-card p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-heading-md font-display font-bold">{title}</h3>
          {subtitle && <p className="text-body-sm text-muted mt-1">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="h-72">{children}</div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-3 min-w-[150px]"
      >
        <p className="text-caption text-muted mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-body-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </motion.div>
    );
  }
  return null;
};

export function AdminStatisticsClient() {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year' | 'all'>('month');
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - in production, fetch from API
  const stats = {
    totalListens: 1247,
    totalHours: 342,
    uniqueArtists: 342,
    uniqueAlbums: 567,
    uniqueTracks: 1890,
    topGenre: 'Metal',
    longestStreak: 47,
    currentStreak: 12,
    mostActiveDay: 'Friday',
    mostActiveHour: '21:00',
    thisWeek: { listens: 34, hours: 8.5 },
    lastWeek: { listens: 28, hours: 7.2 },
    thisMonth: { listens: 156, hours: 42 },
    lastMonth: { listens: 134, hours: 36 },
  };

  const weeklyTrend = stats.thisWeek.listens > stats.lastWeek.listens
    ? { value: Math.round(((stats.thisWeek.listens - stats.lastWeek.listens) / stats.lastWeek.listens) * 100), label: 'vs last week' }
    : { value: -Math.round(((stats.lastWeek.listens - stats.thisWeek.listens) / stats.lastWeek.listens) * 100), label: 'vs last week' };

  const monthlyTrend = stats.thisMonth.listens > stats.lastMonth.listens
    ? { value: Math.round(((stats.thisMonth.listens - stats.lastMonth.listens) / stats.lastMonth.listens) * 100), label: 'vs last month' }
    : { value: -Math.round(((stats.lastMonth.listens - stats.thisMonth.listens) / stats.lastMonth.listens) * 100), label: 'vs last month' };

  // Weekly activity data
  const weeklyData = [
    { day: 'Mon', listens: 12, hours: 2.5 },
    { day: 'Tue', listens: 19, hours: 3.2 },
    { day: 'Wed', listens: 8, hours: 1.8 },
    { day: 'Thu', listens: 24, hours: 4.1 },
    { day: 'Fri', listens: 35, hours: 5.6 },
    { day: 'Sat', listens: 28, hours: 4.8 },
    { day: 'Sun', listens: 15, hours: 3.0 },
  ];

  // Monthly trend data
  const monthlyData = [
    { month: 'Jan', listens: 98, hours: 26 },
    { month: 'Feb', listens: 112, hours: 31 },
    { month: 'Mar', listens: 134, hours: 36 },
    { month: 'Apr', listens: 156, hours: 42 },
    { month: 'May', listens: 123, hours: 34 },
    { month: 'Jun', listens: 145, hours: 39 },
  ];

  // Genre distribution
  const genreData = [
    { name: 'Metal', value: 35, color: COLORS[0] },
    { name: 'Classic Rock', value: 28, color: COLORS[1] },
    { name: 'Grunge', value: 18, color: COLORS[2] },
    { name: 'Progressive', value: 12, color: COLORS[3] },
    { name: 'Alternative', value: 7, color: COLORS[4] },
  ];

  // Top artists
  const topArtists = [
    { name: 'Metallica', plays: 234, color: COLORS[0] },
    { name: 'Pink Floyd', plays: 189, color: COLORS[1] },
    { name: 'Led Zeppelin', plays: 167, color: COLORS[2] },
    { name: 'Queen', plays: 156, color: COLORS[3] },
    { name: 'Nirvana', plays: 134, color: COLORS[4] },
    { name: 'The Rolling Stones', plays: 112, color: COLORS[5] },
    { name: 'AC/DC', plays: 98, color: COLORS[6] },
    { name: 'Radiohead', plays: 87, color: COLORS[7] },
  ];

  // Top albums
  const topAlbums = [
    { name: 'Master of Puppets', artist: 'Metallica', plays: 89, color: COLORS[0] },
    { name: 'The Dark Side of the Moon', artist: 'Pink Floyd', plays: 76, color: COLORS[1] },
    { name: 'Led Zeppelin IV', artist: 'Led Zeppelin', plays: 72, color: COLORS[2] },
    { name: 'Rust in Peace', artist: 'Megadeth', plays: 65, color: COLORS[3] },
    { name: 'Nevermind', artist: 'Nirvana', plays: 58, color: COLORS[4] },
    { name: 'Appetite for Destruction', artist: 'Guns N\' Roses', plays: 54, color: COLORS[5] },
  ];

  // Hourly heatmap data
  const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${hour.toString().padStart(2, '0')}:00`,
    value: Math.floor(Math.random() * 50) + (hour >= 18 && hour <= 23 ? 30 : 0),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-display-sm font-display font-bold gradient-text">Statistics</h1>
            <p className="text-body text-muted">Your listening analytics and insights</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="input w-40"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </select>
          <button className="btn btn-secondary">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="btn btn-ghost">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard
          icon={<Headphones className="w-5 h-5" />}
          value={stats.totalListens.toLocaleString()}
          label="Total Listens"
          trend={monthlyTrend}
          color="accent"
        />
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          value={formatDuration(stats.totalHours * 60 * 60 * 1000)}
          label="Total Time"
          trend={monthlyTrend}
          color="artist"
        />
        <StatCard
          icon={<Music className="w-5 h-5" />}
          value={stats.uniqueArtists}
          label="Unique Artists"
          color="accent"
        />
        <StatCard
          icon={<Award className="w-5 h-5" />}
          value={stats.uniqueAlbums}
          label="Unique Albums"
          color="artist"
        />
        <StatCard
          icon={<Music className="w-5 h-5" />}
          value={stats.uniqueTracks}
          label="Unique Tracks"
          color="accent"
        />
        <StatCard
          icon={<Crown className="w-5 h-5" />}
          value={stats.topGenre}
          label="Top Genre"
          subtitle={`${stats.currentStreak} day streak`}
          color="artist"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Weekly Listening Activity" subtitle="Last 7 days">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorListens" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" vertical={false} />
              <XAxis dataKey="day" stroke="#6b6b80" fontSize={12} tickMargin={10} />
              <YAxis stroke="#6b6b80" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="listens" stroke="#00d4aa" strokeWidth={2} fillOpacity={1} fill="url(#colorListens)" />
              <Area type="monotone" dataKey="hours" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-accent" />
              <span className="text-body-sm text-muted">Listens</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-artist" />
              <span className="text-body-sm text-muted">Hours</span>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Monthly Trend" subtitle="Last 6 months">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" vertical={false} />
              <XAxis dataKey="month" stroke="#6b6b80" fontSize={12} tickMargin={10} />
              <YAxis stroke="#6b6b80" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="listens" fill="#00d4aa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Genre Distribution" subtitle="By listening time">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={genreData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {genreData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </RechartsPieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
            {genreData.map((genre, i) => (
              <div key={genre.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: genre.color }} />
                <span className="text-body-sm">{genre.name}</span>
                <span className="text-body-sm text-muted">{(genre.value)}%</span>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Top Artists" subtitle="By play count">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topArtists.slice().reverse()} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" horizontal={false} />
              <XAxis type="number" stroke="#6b6b80" fontSize={12} />
              <YAxis type="category" dataKey="name" stroke="#6b6b80" fontSize={12} width={120} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="plays" radius={[0, 4, 4, 0]}>
                {topArtists.slice().reverse().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 3 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Top Albums" subtitle="By play count">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topAlbums.slice().reverse()} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" horizontal={false} />
              <XAxis type="number" stroke="#6b6b80" fontSize={12} />
              <YAxis type="category" dataKey="name" stroke="#6b6b80" fontSize={12} width={160} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="plays" radius={[0, 4, 4, 0]}>
                {topAlbums.slice().reverse().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {topAlbums.map((album, i) => (
              <div key={album.name} className="flex items-center justify-between text-body-sm group">
                <div className="flex items-center gap-3">
                  <span className="text-muted w-6 text-right">{i + 1}.</span>
                  <div>
                    <p className="font-medium group-hover:text-accent transition-colors">{album.name}</p>
                    <p className="text-caption text-muted">{album.artist}</p>
                  </div>
                </div>
                <span className="text-accent font-medium">{album.plays} plays</span>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Listening by Hour" subtitle="24-hour activity heatmap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" vertical={false} />
              <XAxis dataKey="hour" stroke="#6b6b80" fontSize={11} tickMargin={5} interval={2} />
              <YAxis stroke="#6b6b80" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                {hourlyData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={index >= 18 || index <= 5 ? '#00d4aa' : '#f59e0b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-accent" />
              <span className="text-body-sm text-muted">Day (6am-6pm)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-artist" />
              <span className="text-body-sm text-muted">Night (6pm-6am)</span>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Insights Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InsightCard
          icon={<Target className="w-5 h-5" />}
          title="Peak Listening Day"
          value={stats.mostActiveDay}
          description="Most active day of the week"
          color="accent"
        />
        <InsightCard
          icon={<Clock className="w-5 h-5" />}
          title="Peak Listening Hour"
          value={stats.mostActiveHour}
          description="When you listen most"
          color="artist"
        />
        <InsightCard
          icon={<Crown className="w-5 h-5" />}
          title="Longest Streak"
          value={`${stats.longestStreak} days`}
          description={`Current streak: ${stats.currentStreak} days`}
          color="accent"
        />
        <InsightCard
          icon={<Activity className="w-5 h-5" />}
          title="Avg. Daily Listens"
          value={Math.round(stats.totalListens / 365)}
          description="Average over all time"
          color="artist"
        />
      </div>
    </motion.div>
  );
}

function InsightCard({ icon, title, value, description, color = 'accent' }: { icon: React.ReactNode; title: string; value: string; description: string; color?: 'accent' | 'artist' }) {
  const colorClasses = {
    accent: 'text-accent bg-accent/10 border-accent/20',
    artist: 'text-artist bg-artist/10 border-artist/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      className={cn('glass-card p-5 relative overflow-hidden', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}
    >
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}>
        {icon}
      </div>
      <div className="relative z-10">
        <p className="text-caption text-muted uppercase tracking-wider mb-1">{title}</p>
        <p className="text-heading-md font-display font-bold text-foreground mb-1">{value}</p>
        <p className="text-body-sm text-muted">{description}</p>
      </div>
      <div className={cn('absolute bottom-0 left-0 right-0 h-1', colorClasses[color].replace('border-', 'bg-').replace('/20', ''))} />
    </motion.div>
  );
}