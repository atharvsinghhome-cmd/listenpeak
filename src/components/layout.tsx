import "./globals.css";
import { ReactNode } from "react";
import { LuLogOut, LuSettings, LuMusic, LuHeart, LuListEnd, LuShield, LuAlbum, LuHistory, LuStar, LuSearch, LuRefreshCw, LuDownload } from "react-icons/lu";
import Link from "next/link";

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  admin?: boolean;
}

const navItems: NavItem[] = [
  { label: "HOME", href: "/", icon: <LuMusic className="h-5 w-5" /> },
  { label: "NOW PLAYING", href: "/now-playing", icon: <LuMusic className="h-5 w-5" /> },
  { label: "RECENTLY PLAYED", href: "/recently-played", icon: <LuHistory className="h-5 w-5" /> },
  { label: "LISTENED", href: "/listened", icon: <LuListEnd className="h-5 w-5" /> },
  { label: "MUSIC COLLECTION", href: "/collection", icon: <LuAlbum className="h-5 w-5" /> },
  { label: "RECOMMENDATIONS", href: "/recommendations", icon: <LuSearch className="h-5 w-5" /> },
  { label: "MY MUSIC TASTE", href: "/taste", icon: <LuStar className="h-5 w-5" /> },
  { label: "STATISTICS", href: "/statistics", icon: <LuDownload className="h-5 w-5" /> },
  { label: "ABOUT", href: "/about", icon: <LuInfoCircle className="h-5 w-5" /> },
];

const adminNavItems: NavItem[] = [
  { label: "ADMIN PANEL", href: "/admin", icon: <LuShield className="h-5 w-5" }, admin: true },
];

export interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title }: LayoutProps) {
  const isAdminPage = title === "Admin Panel";

  return (
    <html lang="en" className="min-h-screen">
      <body className="bg-[var(--bg)] text-[var(--foreground)] antialiased background-video">
        {/* Background overlay for 25% blur effect */}
        <div className="background-overlay" />
        
        {/* Header/Navigation */}
        <header className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-lg fixed top-0 left-0 right-0 z-50">
          <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between flex-wrap gap-4">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-glow)] flex items-center justify-center">
                <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 7c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 4c-1.7 0-3.08.87-3.68 2h7.32c-.6 1.13-2 2-3.68 2C15 15.87 13.2 15 12 15zM2 4.8C2 3.24 3.24 2 4.8 2h14.4c1.56 0 2.81. 3.52.8l7.18 7.18c.39.39.39 1.02 0 1.41l-7.18 7.18c-.88.88-2.05.89-2.93-.02L18.8 15H5.2l-.76 7.18c-.12.54-.38 1.02-.74 1.41L4.8 21.8C3.34 22.96 1.8 22.39 1.2 21.35l-1.19-1.18C1.63 19.09 2 16.68 2 14.8V4.8z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold tracking-tight">LISTEN PEAK</h1>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {navItems.map((item, index) => (
                <Link
                  key={index}
                  href={item.href}
                  PassHref={false}
                  className`
                    text-[var(--muted)] hover:text-[var(--foreground)] transition-colors 
                    font-medium relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[var(--accent)] after:transition-w-0 after:hover:w-full
                  `
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Mobile menu button and Admin */}
            <div className="flex items-center gap-3 md:hidden">
              <button 
                aria-label="Open menu"
                className="p-2 rounded-lg hover:bg-[var(--card)] transition-colors"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 12l2-2m0 0l7-7m7 7l2 2m0 0l7 7m7-7v12a2 2 0 01-2 2H5a2 2 0 01-2-2V3z" />
                </svg>
              </button>
              {isAdminPage ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[var(--muted)]">Admin Mode</span>
                </div>
              ) : (
                <>
                  <Link
                    href="/admin"
                    PassHref={false}
                    className="hidden md:block text-[var(--muted)] hover:text-[var(--accent)] transition-colors text-sm font-medium"
                  >
                    Admin
                  </Link>
                  <button 
                    aria-label="Sign out"
                    className="p-2 rounded-lg hover:bg-[var(--card)] transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 16a1 1 0 001 1h4a1 1 0 001-1v-1m-5-5a1 1 0 011-1h2a1 1 0 011 1v1m-5 7h5a2 2 0 002-2V5a2 2 0 00-2-2H6a2 2 0 00-2 2v1m2-3h-2V7h2v3z" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="pt-20 md:pt-32 pb-12">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-lg pt-12">
          <div className="max-w-[1600px] mx-auto px-6 text-sm text-[var(--muted)]">
            <p>LISTEN PEAK • Your personal music identity</p>
            <p className="mt-2">Made with ❤️ for music lovers</p>
          </div>
        </footer>
      </body>
    </html>
  );
}