// tests/setup.ts
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock NextAuth
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: null,
    status: 'unauthenticated',
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// Mock Supabase
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    storage: {
      from: () => ({
        upload: vi.fn().mockResolvedValue({ data: { path: 'test.jpg' }, error: null }),
        remove: vi.fn().mockResolvedValue({ error: null }),
        getPublicUrl: () => ({ data: { publicUrl: 'https://example.com/test.jpg' } }),
      }),
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      },
    }),
  }),
}));

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
  LazyMotion: ({ children }: any) => <>{children}</>,
  m: vi.fn(),
}));

// Mock Lucide React icons
vi.mock('lucide-react', () => {
  const icons = [
    'Music', 'Play', 'Pause', 'Upload', 'X', 'CheckCircle', 'AlertCircle',
    'Loader2', 'Image', 'FileText', 'Trash2', 'Download', 'ExternalLink',
    'Search', 'Filter', 'Plus', 'Edit', 'Eye', 'EyeOff', 'Copy', 'ChevronDown',
    'ChevronUp', 'ChevronLeft', 'ChevronRight', 'Menu', 'Sun', 'Moon',
    'User', 'Shield', 'Lock', 'Globe', 'Settings', 'Star', 'Heart',
    'Clock', 'Calendar', 'Tag', 'BookOpen', 'FolderKanban', 'BarChart3',
    'Headphones', 'Volume2', 'VolumeX', 'SkipBack', 'SkipForward',
    'Zap', 'Sparkles', 'Compass', 'Crown', 'Award', 'Target', 'Activity',
    'TrendingUp', 'Library', 'Settings2', 'LayoutDashboard', 'Plug',
    'Database', 'Cloud', 'Key', 'Wifi', 'WifiOff', 'Mail', 'Link2',
    'Hash', 'ArrowUpDown', 'ArrowDownUp', 'MoreHorizontal', 'Grid',
    'List', 'RefreshCw', 'LogOut', 'Bell', 'Pallete', 'Layers',
    'Mic', 'Guitar', 'Drum', 'Piano', 'Repeat', 'Shuffle',
  ];

  const mockComponents = icons.reduce((acc, name) => {
    acc[name] = ({ className, ...props }: any) => (
      <svg className={className} {...props} data-testid={`icon-${name.toLowerCase()}`} />
    );
    return acc;
  }, {} as Record<string, any>);

  return mockComponents;
});

// Mock Recharts
vi.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => null,
  AreaChart: ({ children }: any) => <div data-testid="area-chart">{children}</div>,
  Area: () => null,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => null,
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => null,
  Cell: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  RadialBarChart: ({ children }: any) => <div data-testid="radial-bar-chart">{children}</div>,
  RadialBar: () => null,
}));

// Mock date-fns
vi.mock('date-fns', () => ({
  format: vi.fn((date, fmt) => {
    if (fmt === 'MMM d, yyyy') return 'Jan 1, 2024';
    if (fmt === 'h:mm a') return '12:00 PM';
    if (fmt === 'MMMM d, yyyy') return 'January 1, 2024';
    return 'Jan 1, 2024';
  }),
  formatDistanceToNow: vi.fn(() => '5 minutes ago'),
}));

// Global test utilities
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Suppress console errors in tests
const originalError = console.error;
console.error = (...args) => {
  if (args[0]?.includes?.('Warning: ReactDOM.render is no longer supported')) return;
  if (args[0]?.includes?.('act(...)')) return;
  originalError.call(console, ...args);
};