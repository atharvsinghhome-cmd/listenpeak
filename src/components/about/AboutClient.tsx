'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Music,
  Headphones,
  BookOpen,
  FolderKanban,
  BarChart3,
  Shield,
  Heart,
  Star,
  Zap,
  Globe,
  Lock,
  Palette,
  Layers,
  Sparkles,
  Crown,
  Award,
  CheckCircle,
  ExternalLink,
  Github,
  Twitter,
  Discord,
  Mail,
  Coffee,
  Code,
  Database,
  Server,
  Cloud,
  Music2,
  Mic,
  Guitar,
  Drum,
  Piano,
  Volume2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const features = [
  {
    icon: Headphones,
    title: 'Live Now Playing',
    description: 'See what\'s playing right now with automatic detection from connected platforms, plus manual override for complete control.',
    color: 'accent',
  },
  {
    icon: Music,
    title: 'Listening History',
    description: 'Complete chronological history with search, filters, and pagination. Never lose track of what you\'ve listened to.',
    color: 'artist',
  },
  {
    icon: BookOpen,
    title: 'Music Diary',
    description: 'Write reviews, document memories, attach music, and share your musical journey with Markdown support.',
    color: 'accent',
  },
  {
    icon: FolderKanban,
    title: 'Curated Collections',
    description: 'Create and organize themed collections. Feature them on your homepage. THE ROCK ARCHIVE included.',
    color: 'artist',
  },
  {
    icon: BarChart3,
    title: 'Rich Statistics',
    description: 'Visualize your listening patterns with charts for genres, artists, albums, time of day, and streaks.',
    color: 'accent',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'Your data, your rules. Public/private controls on everything. No tracking, no ads, no social features.',
    color: 'artist',
  },
];

const techStack = [
  { name: 'Next.js 14', icon: Code, description: 'App Router, Server Components' },
  { name: 'React 18', icon: Code, description: 'Modern hooks and concurrent features' },
  { name: 'TypeScript', icon: Code, description: 'Full type safety across the stack' },
  { name: 'Tailwind CSS', icon: Palette, description: 'Utility-first styling with custom design system' },
  { name: 'Framer Motion', icon: Sparkles, description: 'Smooth, performant animations' },
  { name: 'Drizzle ORM', icon: Database, description: 'Type-safe SQL queries' },
  { name: 'PostgreSQL', icon: Database, description: 'Robust relational database' },
  { name: 'Supabase', icon: Cloud, description: 'Auth, Database, Storage, Realtime' },
  { name: 'NextAuth.js', icon: Shield, description: 'Secure authentication' },
  { name: 'Recharts', icon: BarChart3, description: 'Beautiful data visualizations' },
  { name: 'React Hook Form', icon: Code, description: 'Performant form handling' },
  { name: 'Zod', icon: CheckCircle, description: 'Schema validation' },
  { name: 'React Markdown', icon: BookOpen, description: 'Markdown rendering' },
];

const philosophy = [
  {
    icon: Heart,
    title: 'Not a Social Network',
    description: 'No followers, no likes, no algorithms, no feeds. Just you and your music.',
  },
  {
    icon: Lock,
    title: 'Privacy by Design',
    description: 'Everything private by default. You choose what to share. No tracking cookies, no analytics.',
  },
  {
    icon: Crown,
    title: 'Your Music, Your Rules',
    description: 'Manual override for now playing. Curate collections exactly how you want. Write diary entries your way.',
  },
  {
    icon: Sparkles,
    title: 'Beautiful by Default',
    description: 'Liquid glassmorphism design. Smooth animations. Dark theme. Typography that sings.',
  },
  {
    icon: Globe,
    title: 'Open Web Standards',
    description: 'Built on open web technologies. No vendor lock-in. Deploy anywhere. Own your data.',
  },
  {
    icon: Music2,
    title: 'Music-First Everything',
    description: 'Every feature serves the music. Large artwork. Rich metadata. External links to original platforms.',
  },
];

export function AboutClient() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-16 max-w-5xl mx-auto"
    >
      {/* Hero */}
      <section className="text-center space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-caption font-medium"
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>About ListenPeak</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-display-xl sm:text-display-lg lg:text-display-xl font-display font-extrabold tracking-tighter bg-gradient-to-r from-foreground via-accent to-artist bg-clip-text text-transparent"
        >
          Your Personal Music Identity
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-body-lg sm:text-heading-sm text-muted max-w-3xl mx-auto leading-relaxed"
        >
          ListenPeak is a personal music showcase website — not a social network, not a streaming service.
          It's your curated musical identity on the web: what you're listening to now, what you've listened to before,
          your thoughts on albums, your favorite collections, and your listening statistics.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/collections/the-rock-archive" className="btn btn-primary btn-lg group">
            <Compass className="w-5 h-5" />
            Explore THE ROCK ARCHIVE
            <Zap className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href="/admin/login" className="btn btn-secondary btn-lg">
            <Shield className="w-5 h-5" />
            Admin Dashboard
          </Link>
        </motion.div>
      </section>

      {/* Philosophy */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="text-center mb-12"
        >
          <h2 className="text-display-sm font-display font-bold gradient-text mb-4">Our Philosophy</h2>
          <p className="text-body-lg text-muted max-w-2xl mx-auto">
            ListenPeak was built for music lovers who want a beautiful, private space to document their musical journey.
            No algorithms. No social pressure. Just pure music appreciation.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {philosophy.map((item, index) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              className="glass-card p-6 text-center group"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 bg-accent/10 border border-accent/20 text-accent group-hover:bg-accent group-hover:text-black group-hover:border-accent transition-all duration-300">
                {item.icon}
              </div>
              <h3 className="text-heading-md font-display font-bold mb-3">{item.title}</h3>
              <p className="text-body text-muted">{item.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="text-center mb-12"
        >
          <h2 className="text-display-sm font-display font-bold gradient-text mb-4">Features</h2>
          <p className="text-body-lg text-muted max-w-2xl mx-auto">
            Everything you need to build your personal music archive.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.article
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              className="glass-card p-6 group"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 bg-card border border-border group-hover:border-accent/30 group-hover:bg-card-hover transition-all duration-300">
                <feature.icon className={cn('w-6 h-6', feature.color === 'accent' ? 'text-accent' : 'text-artist')} />
              </div>
              <h3 className="text-heading-sm font-display font-bold mb-2">{feature.title}</h3>
              <p className="text-body text-muted">{feature.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="text-center mb-10"
        >
          <h2 className="text-display-sm font-display font-bold gradient-text mb-4">Built With</h2>
          <p className="text-body-lg text-muted max-w-2xl mx-auto">
            Modern, type-safe, and performant technologies.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {techStack.map((tech, index) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.03, duration: 0.4 }}
              className="glass-card p-4 text-center group hover:shadow-glass transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3 bg-accent/10 border border-accent/20 text-accent group-hover:bg-accent group-hover:text-black group-hover:border-accent transition-all duration-300">
                {tech.icon}
              </div>
              <h4 className="text-body-sm font-semibold mb-1">{tech.name}</h4>
              <p className="text-caption text-muted">{tech.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* THE ROCK ARCHIVE */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          className="relative overflow-hidden rounded-2xl"
          style={{ background: 'linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(245, 158, 11, 0.1))' }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-artist/5" />
          <div className="relative p-8 sm:p-12 lg:p-16 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30 text-accent text-caption font-medium mb-6">
              <Crown className="w-4 h-4" />
              <span>Initial Collection Included</span>
            </div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-display-sm font-display font-extrabold tracking-tighter mb-4 gradient-text"
            >
              THE ROCK ARCHIVE
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-heading-md font-display text-artist mb-6"
            >
              100 tracks. Decades of noise.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-body-lg text-muted max-w-2xl mx-auto mb-8"
            >
              A curated journey through rock history: Queen, Led Zeppelin, Pink Floyd, Metallica, Nirvana,
              AC/DC, Guns N' Roses, Iron Maiden, and 90+ more legendary artists spanning classic rock,
              metal, grunge, alternative, progressive, and beyond.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/collections/the-rock-archive" className="btn btn-primary btn-lg group">
                <Compass className="w-5 h-5" />
                Explore Collection
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/admin/collections" className="btn btn-secondary btn-lg">
                <Edit className="w-5 h-5" />
                Manage in Admin
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Footer CTA */}
      <section className="text-center space-y-6 pt-8 border-t border-border">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-heading-lg font-display font-bold gradient-text"
        >
          Ready to start your musical journey?
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-muted max-w-xl mx-auto"
        >
          Connect your platforms, curate your collections, write your diary, and share your music with the world.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/admin/login" className="btn btn-primary btn-lg">
            <Shield className="w-5 h-5" />
            Get Started
          </Link>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">
            <Github className="w-5 h-5" />
            View on GitHub
          </a>
        </motion.div>
      </section>

      {/* Links */}
      <div className="flex flex-wrap items-center justify-center gap-6 text-body-sm text-muted">
        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent transition-colors">
          <Github className="w-4 h-4" />
          GitHub
        </a>
        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent transition-colors">
          <Twitter className="w-4 h-4" />
          Twitter
        </a>
        <a href="https://discord.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-accent transition-colors">
          <Discord className="w-4 h-4" />
          Discord
        </a>
        <a href="mailto:hello@listenpeak.com" className="flex items-center gap-2 hover:text-accent transition-colors">
          <Mail className="w-4 h-4" />
          Contact
        </a>
      </div>

      <p className="text-center text-caption text-muted mt-8">
        Built with <Heart className="w-4 h-4 inline text-red-500" /> for music lovers everywhere.
        <br />
        Not a social network. Just your music, your way.
      </p>
    </motion.div>
  );
}

// Missing imports
import { ChevronRight, Compass, Edit } from 'lucide-react';