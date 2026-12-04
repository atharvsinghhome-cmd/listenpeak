'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BarChart3, TrendingUp, Clock, Headphones, Music, Calendar, Target, Award } from 'lucide-react';
import { cn, formatNumber, formatDuration } from '@/lib/utils';

interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  trend?: { value: number; label: string };
  color?: 'accent' | 'artist' | 'muted';
}

function StatCard({ icon, value, label, trend, color = 'accent' }: StatCardProps) {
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
      className={cn('glass-card p-5 relative overflow-hidden group', colorClasses[color] && `border-${color}/20`)}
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
      </div>
      {/* Decorative accent line */}
      <div className={cn('absolute bottom-0 left-0 right-0 h-1', colorClasses[color].replace('border-', 'bg-').replace('/20', ''))} />
    </motion.div>
  );
}

export function StatisticsPreview() {
  // Mock data - in production, compute from real listening events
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

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6"
      aria-labelledby="stats-preview-title"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <motion.h2
          id="stats-preview-title"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-heading-lg font-display font-bold gradient-text flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent">
            <BarChart3 className="w-5 h-5" />
          </div>
          Statistics Preview
        </motion.h2>
        <Link
          href="/statistics"
          className="btn btn-ghost btn-sm group"
        >
          Full Dashboard
          <TrendingUp className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          icon={<Headphones className="w-5 h-5" />}
          value={stats.totalListens.toLocaleString()}
          label="Total Listens"
          trend={weeklyTrend}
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
      </div>

      {/* Insights Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <InsightCard
          icon={<Target className="w-5 h-5" />}
          title="Top Genre"
          value={stats.topGenre}
          description="Most listened genre"
          color="accent"
        />
        <InsightCard
          icon={<Calendar className="w-5 h-5" />}
          title="Most Active Day"
          value={stats.mostActiveDay}
          description="Peak listening day"
          color="artist"
        />
        <InsightCard
          icon={<Clock className="w-5 h-5" />}
          title="Peak Hour"
          value={stats.mostActiveHour}
          description="Most active listening time"
          color="accent"
        />
        <InsightCard
          icon={<Award className="w-5 h-5" />}
          title="Longest Streak"
          value={`${stats.longestStreak} days`}
          description="Current: {stats.currentStreak} days"
          color="artist"
        />
      </div>

      {/* Mini Charts Placeholder */}
      <div className="grid gap-4 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-display font-bold">Weekly Activity</h3>
            <span className="badge-accent">7 days</span>
          </div>
          <div className="flex items-end justify-between gap-2 h-32">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
              <div key={day} className="flex-1 flex flex-col items-center gap-2">
                <motion.div
                  initial={{ height: 0 }}
                  whileInView={{ height: 100 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="w-full rounded-t bg-gradient-to-t from-accent to-artist"
                  style={{ height: `${20 + Math.random() * 80}%` }}
                />
                <span className="text-caption text-muted">{day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-heading-sm font-display font-bold">Genre Distribution</h3>
            <span className="badge-muted">Top 5</span>
          </div>
          <div className="space-y-3">
            {[
              { genre: 'Metal', percentage: 35, color: 'accent' },
              { genre: 'Classic Rock', percentage: 28, color: 'artist' },
              { genre: 'Grunge', percentage: 18, color: 'accent' },
              { genre: 'Progressive', percentage: 12, color: 'artist' },
              { genre: 'Alternative', percentage: 7, color: 'accent' },
            ].map((item, i) => (
              <motion.div
                key={item.genre}
                initial={{ width: 0 }}
                whileInView={{ width: `${item.percentage}%` }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="group"
              >
                <div className="flex items-center justify-between text-body-sm mb-1">
                  <span className="font-medium">{item.genre}</span>
                  <span className="text-muted">{item.percentage}%</span>
                </div>
                <div className="h-2 bg-card-hover rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-artist"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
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
      className={cn('glass-card p-5 relative overflow-hidden group', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', colorClasses[color].replace('border-', 'bg-').replace('/20', '/20'))}>
          {icon}
        </div>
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