'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Music,
  Plug,
  BookOpen,
  FolderKanban,
  BarChart3,
  Settings2,
  Shield,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  Sun,
  Moon,
  Bell,
  Search,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Music', href: '/admin/music', icon: <Music className="w-5 h-5" /> },
  { label: 'Accounts', href: '/admin/accounts', icon: <Plug className="w-5 h-5" /> },
  { label: 'Diary', href: '/admin/diary', icon: <BookOpen className="w-5 h-5" /> },
  { label: 'Collections', href: '/admin/collections', icon: <FolderKanban className="w-5 h-5" /> },
  { label: 'Statistics', href: '/admin/statistics', icon: <BarChart3 className="w-5 h-5" /> },
  { label: 'Settings', href: '/admin/settings', icon: <Settings2 className="w-5 h-5" /> },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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

  const isAuthenticated = status === 'authenticated';

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-bg text-foreground flex items-center justify-center">
        <div className="glass-card-lg p-8 sm:p-12 text-center max-w-md mx-auto">
          <Shield className="w-16 h-16 mx-auto mb-6 text-accent" />
          <h1 className="text-heading-xl font-display font-bold gradient-text mb-3">Admin Access Required</h1>
          <p className="text-body text-muted mb-6">Please sign in to access the admin dashboard.</p>
          <Link href="/admin/login" className="btn btn-primary w-full">
            <Shield className="w-4 h-4" />
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-foreground transition-colors duration-300">
      {/* Background layers */}
      <div className="background-overlay" />

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full z-50 bg-bg-elevated/95 backdrop-blur-glass border-r border-border transition-transform duration-300 ease-spring md:translate-x-0',
          isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 md:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div className="flex items-center gap-3 p-6 border-b border-border">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--accent), var(--artist))' }}>
                <Music className="w-6 h-6 text-black" />
              </div>
              <span className="text-heading-md font-display font-bold gradient-text">ListenPeak Admin</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {adminNavItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium transition-all duration-300',
                  pathname === item.href
                    ? 'bg-card text-foreground shadow-glass'
                    : 'text-muted hover:text-foreground hover:bg-card-hover'
                )}
                style={{ animationDelay: `${index * 0.03}s` }}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto badge-accent">{item.badge}</span>
                )}
              </Link>
            ))}

            {/* Quick Actions */}
            <div className="pt-4 border-t border-border mt-4">
              <h3 className="text-caption text-muted px-4 mb-3">Quick Actions</h3>
              <Link
                href="/admin/music/new"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
              >
                <Plus className="w-5 h-5" />
                Add Track
              </Link>
              <Link
                href="/admin/diary/new"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
              >
                <Plus className="w-5 h-5" />
                Write Entry
              </Link>
              <Link
                href="/admin/collections/new"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
              >
                <Plus className="w-5 h-5" />
                New Collection
              </Link>
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-artist flex items-center justify-center flex-shrink-0">
                {session?.user?.image ? (
                  <img src={session.user.image} alt="" className="w-8 h-8 rounded-xl" />
                ) : (
                  <User className="w-5 h-5 text-black" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-sm font-medium truncate">{session?.user?.name || 'Admin'}</p>
                <p className="text-caption text-muted truncate">{session?.user?.email}</p>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-body font-medium text-muted hover:text-red-400 hover:bg-red-500/10 transition-all duration-300"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn('transition-all duration-300', 'md:ml-64')}>
        {/* Top Bar */}
        <header
          className={cn(
            'fixed top-0 right-0 z-40 md:ml-64 transition-all duration-300',
            isScrolled ? 'bg-bg-elevated/90 backdrop-blur-glass border-b border-border' : 'bg-transparent'
          )}
        >
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
              aria-label="Open menu"
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Page Title */}
            <div className="flex-1">
              <h1 className="text-heading-lg font-display font-bold gradient-text">
                {getPageTitle(pathname)}
              </h1>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <Link
                href="/"
                target="_blank"
                className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300"
                aria-label="View public site"
              >
                <ExternalLink className="w-5 h-5" />
              </Link>

              <button className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-all duration-300 relative" aria-label="Notifications">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="pt-20 md:pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

function getPageTitle(pathname: string): string {
  const titles: Record<string, string> = {
    '/admin': 'Dashboard',
    '/admin/music': 'Music Management',
    '/admin/accounts': 'Connected Accounts',
    '/admin/diary': 'Diary Management',
    '/admin/collections': 'Collections',
    '/admin/statistics': 'Statistics',
    '/admin/settings': 'Settings',
  };
  return titles[pathname] || 'Admin';
}