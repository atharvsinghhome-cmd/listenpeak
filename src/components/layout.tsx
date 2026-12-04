'use client';

import { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SessionProvider, useSession, signOut } from 'next-auth/react';
import {
  Music,
  Headphones,
  History,
  BarChart3,
  BookOpen,
  FolderKanban,
  Heart,
  User,
  Settings,
  Shield,
  Menu,
  X,
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Search,
  Plus,
  LogOut,
  Sun,
  Moon,
  Palette,
  Layers,
  Sparkles,
  Compass,
  Star,
  Clock,
  TrendingUp,
  Library,
  Settings2,
  LayoutDashboard,
  Plug,
  Zap,
  Feather,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Loader2,
  Wifi,
  WifiOff,
  Monitor,
  Smartphone,
  Tablet,
  Printer,
  Mail,
  Link2,
  Hash,
  Heart,
  Zap,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Mic,
  Guitar,
  Drum,
  Piano,
  VolumeX,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  admin?: boolean;
  badge?: string;
}

const publicNavItems: NavItem[] = [
  { label: 'Home', href: '/', icon: <Compass className="w-5 h-5" /> },
  { label: 'Now Playing', href: '/now-playing', icon: <Play className="w-5 h-5" /> },
  { label: 'History', href: '/history', icon: <History className="w-5 h-5" /> },
  { label: 'Statistics', href: '/statistics', icon: <BarChart3 className="w-5 h-5" /> },
  { label: 'Diary', href: '/diary', icon: <BookOpen className="w-5 h-5" /> },
  { label: 'Collections', href: '/collections', icon: <FolderKanban className="w-5 h-5" /> },
  { label: 'About', href: '/about', icon: <User className="w-5 h-5" /> },
];

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-5 h-5" />, admin: true },
  { label: 'Music', href: '/admin/music', icon: <Music className="w-5 h-5" />, admin: true },
  { label: 'Accounts', href: '/admin/accounts', icon: <Plug className="w-5 h-5" />, admin: true },
  { label: 'Diary', href: '/admin/diary', icon: <BookOpen className="w-5 h-5" />, admin: true },
  { label: 'Collections', href: '/admin/collections', icon: <FolderKanban className="w-5 h-5" />, admin: true },
  { label: 'Statistics', href: '/admin/statistics', icon: <BarChart3 className="w-5 h-5" />, admin: true },
  { label: 'Settings', href: '/admin/settings', icon: <Settings2 className="w-5 h-5" />, admin: true },
];

export default function Layout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  const isAdminRoute = pathname.startsWith('/admin');
  const navItems = isAdminRoute ? adminNavItems : publicNavItems;
  const isAuthenticated = status === 'authenticated';

  return (
    <SessionProvider>
      <div className="min-h-screen bg-bg text-foreground transition-colors duration-300">
        {/* Background layers */}
        <div className="background-overlay" />
        {process.env.NEXT_PUBLIC_BACKGROUND_IMAGE && (
          <img
            src={process.env.NEXT_PUBLIC_BACKGROUND_IMAGE}
            alt=""
            className="background-video"
            aria-hidden="true"
          />
        )}

        {/* Header */}
        <header
          className={cn(
            'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
            isScrolled ? 'bg-bg-elevated/90 backdrop-blur-glass border-b border-border' : 'bg-transparent'
          )}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-20">
              {/* Brand */}
              <Link href={isAdminRoute ? '/admin' : '/'} className="flex items-center gap-3 z-10">
                <motion.div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, var(--accent), var(--artist))' }}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <Music className="w-6 h-6 text-black" />
                </motion.div>
                <span className="text-display-sm font-display font-bold bg-gradient-to-r from-foreground to-accent bg-clip-text text-transparent">
                  ListenPeak
                </span>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-xl text-body-sm font-medium transition-all duration-300',
                      pathname === item.href
                        ? 'bg-card text-foreground shadow-glass'
                        : 'text-muted hover:text-foreground hover:bg-card-hover'
                    )}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="badge-accent ml-1">{item.badge}</span>
                    )}
                  </Link>
                ))}
              </nav>

              {/* Right side actions */}
              <div className="flex items-center gap-2">
                {/* Theme toggle */}
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                {/* Search */}
                <Link
                  href="/search"
                  className="hidden sm:flex p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
                  aria-label="Search"
                >
                  <Search className="w-5 h-5" />
                </Link>

                {isAdminRoute ? (
                  // Admin user menu
                  <div className="relative">
                    <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-card-hover transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-artist flex items-center justify-center">
                        {session?.user?.image ? (
                          <img src={session.user.image} alt="" className="w-8 h-8 rounded-xl" />
                        ) : (
                          <User className="w-5 h-5 text-black" />
                        )}
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted" />
                    </button>
                  </div>
                ) : isAuthenticated ? (
                  // Authenticated user menu (non-admin)
                  <div className="relative">
                    <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-card-hover transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-artist flex items-center justify-center">
                        {session?.user?.image ? (
                          <img src={session.user.image} alt="" className="w-8 h-8 rounded-xl" />
                        ) : (
                          <User className="w-5 h-5 text-black" />
                        )}
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted" />
                    </button>
                  </div>
                ) : (
                  // Public auth buttons
                  <div className="hidden sm:flex items-center gap-2">
                    <Link href="/auth/login" className="btn btn-ghost btn-sm">
                      Sign In
                    </Link>
                    <Link href="/auth/register" className="btn btn-primary btn-sm">
                      Get Started
                    </Link>
                  </div>
                )}

                {/* Mobile menu button */}
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="md:hidden p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
                  aria-label="Open menu"
                  aria-expanded={isMobileMenuOpen}
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden overflow-hidden bg-bg-elevated/95 backdrop-blur-glass border-t border-border"
              >
                <div className="px-4 py-4 space-y-2">
                  {navItems.map((item, index) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium transition-all duration-300',
                        pathname === item.href
                          ? 'bg-card text-foreground'
                          : 'text-muted hover:text-foreground hover:bg-card-hover'
                      )}
                      style={{ animationDelay: `${index * 0.03}s` }}
                    >
                      <span className="flex-shrink-0 w-5">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  {!isAuthenticated && (
                    <div className="pt-4 border-t border-border space-y-2">
                      <Link href="/auth/login" onClick={() => setIsMobileMenuOpen(false)} className="btn btn-secondary w-full">
                        Sign In
                      </Link>
                      <Link href="/auth/register" onClick={() => setIsMobileMenuOpen(false)} className="btn btn-primary w-full">
                        Get Started
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Main Content */}
        <main className="pt-20 md:pt-24 min-h-screen">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-bg-elevated/50 backdrop-blur-glass">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <Link href="/" className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--accent), var(--artist))' }}>
                    <Music className="w-6 h-6 text-black" />
                  </div>
                  <span className="text-heading-md font-display font-bold">ListenPeak</span>
                </Link>
                <p className="text-body text-muted max-w-xs">
                  Your personal music identity. Curated collections, listening history, and musical memories.
                </p>
              </div>
              <nav>
                <h4 className="text-caption text-accent mb-4">Explore</h4>
                <ul className="space-y-2">
                  {publicNavItems.slice(0, 4).map(item => (
                    <li key={item.href}>
                      <Link href={item.href} className="text-body text-muted hover:text-foreground transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav>
                <h4 className="text-caption text-accent mb-4">Discover</h4>
                <ul className="space-y-2">
                  {publicNavItems.slice(4).map(item => (
                    <li key={item.href}>
                      <Link href={item.href} className="text-body text-muted hover:text-foreground transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div>
                <h4 className="text-caption text-accent mb-4">Connect</h4>
                <p className="text-body text-muted mb-4">Follow your music journey</p>
                <div className="flex gap-4">
                  <a href="#" className="text-muted hover:text-accent transition-colors" aria-label="GitHub">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                  </a>
                  <a href="#" className="text-muted hover:text-accent transition-colors" aria-label="Twitter">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 9.724h-3.304l-7.124-8.176-8.296 9.177H5.48l7.732-8.55-7.703-8.25h3.272l7.523 8.237 7.69-8.625z"/></svg>
                  </a>
                  <a href="#" className="text-muted hover:text-accent transition-colors" aria-label="Discord">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.38-.444.873-.608 1.248a20.162 20.162 0 0 0-5.062 0 12.28 12.28 0 0 0-.617-1.247.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.675 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 0 0 .031.057 19.9 19.9 0 0 0 5.006 2.438.077.077 0 0 0 .085-.028c.464-.51.997-1.293 1.364-1.955a.347.347 0 0 1 .325-.008c.433.165.88.42 1.275.73.068-.517.198-1.13.234-1.543a.414.414 0 0 1 .413-.405h.056c1.302-.028 3.527-.042 5.392 0a.415.415 0 0 1 .413.405c.05.573.189 1.182.234 1.543.47-.293.93-.575 1.275-.73a.347.347 0 0 1 .325.008c.488.765 1.078 1.514 1.357 1.955a.077.077 0 0 0 .085.028 19.919 19.919 0 0 0 4.982-2.438.077.077 0 0 0 .032-.054c.482-5.177-.735-9.754-3.576-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.217 0 2.171 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.217 0 2.171 1.095 2.157 2.42 0 1.333-.942 2.418-2.157 2.418z"/></svg>
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-body-sm text-muted">
                © {new Date().getFullYear()} ListenPeak. Built with passion for music.
              </p>
              <p className="text-body-sm text-muted">
                Not a social network. Just your music, your way.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </SessionProvider>
  );
}