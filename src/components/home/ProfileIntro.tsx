'use client';

import { motion } from 'framer-motion';
import { User, Music, Headphones, Calendar, MapPin, Link as LinkIcon, Heart, Star, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProfileIntroProps {
  // In a real app, this would come from server-side data
}

export function ProfileIntro() {
  // Mock data - in production, fetch from API
  const profile = {
    displayName: 'ListenPeak Owner',
    bio: 'Music enthusiast. Curator of THE ROCK ARCHIVE. 100 tracks. Decades of noise.',
    avatarUrl: null,
    joinedAt: new Date('2024-01-15'),
    stats: {
      totalListens: 1247,
      uniqueArtists: 342,
      uniqueAlbums: 567,
      totalHours: 342,
    },
    favoriteGenres: ['Classic Rock', 'Metal', 'Grunge', 'Progressive Rock', 'Alternative'],
    topArtists: ['Metallica', 'Pink Floyd', 'Led Zeppelin', 'Queen', 'Nirvana'],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-accent to-artist flex items-center justify-center">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
            ) : (
              <Music className="w-10 h-10 sm:w-12 sm:h-12 text-black" />
            )}
          </div>
          <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-green-500 border-3 border-bg flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-green-400" />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-heading-lg font-display font-bold gradient-text"
            >
              {profile.displayName}
            </motion.h2>
            <span className="badge-accent">
              <Star className="w-3 h-3" />
              Curator
            </span>
            <span className="badge-muted">
              <Calendar className="w-3 h-3" />
              Since {profile.joinedAt.getFullYear()}
            </span>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-body text-muted mb-6 max-w-2xl line-clamp-3"
          >
            {profile.bio}
          </motion.p>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-6 sm:gap-8 mb-6"
          >
            <StatItem
              icon={<Headphones className="w-5 h-5" />}
              value={profile.stats.totalListens.toLocaleString()}
              label="Total Listens"
            />
            <StatItem
              icon={<User className="w-5 h-5" />}
              value={profile.stats.uniqueArtists}
              label="Unique Artists"
            />
            <StatItem
              icon={<Award className="w-5 h-5" />}
              value={profile.stats.uniqueAlbums}
              label="Unique Albums"
            />
            <StatItem
              icon={<Clock className="w-5 h-5" />}
              value={`${profile.stats.totalHours}h`}
              label="Listening Time"
            />
          </motion.div>

          {/* Favorite genres */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <div className="flex items-center gap-2 text-caption text-muted mb-2">
              <Music className="w-4 h-4 text-accent" />
              Favorite Genres
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.favoriteGenres.map((genre, i) => (
                <motion.span
                  key={genre}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="badge-muted"
                >
                  {genre}
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Top artists */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-2 text-caption text-muted mb-2">
              <User className="w-4 h-4 text-artist" />
              Top Artists
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.topArtists.map((artist, i) => (
                <motion.span
                  key={artist}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="badge-accent"
                >
                  {artist}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function StatItem({ icon, value, label }: { icon: React.ReactNode; value: string | number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-accent flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-heading-md font-display font-bold text-foreground">{value}</p>
        <p className="text-caption text-muted">{label}</p>
      </div>
    </div>
  );
}