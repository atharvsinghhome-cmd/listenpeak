import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DiaryEntryClient } from '@/components/diary/DiaryEntryClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  // In production, fetch from database
  return {
    title: slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    description: 'Music diary entry',
  };
}

export default async function DiaryEntryPage({ params }: PageProps) {
  const { slug } = await params;
  
  // In production, fetch from database
  const entry = mockEntries.find(e => e.slug === slug);
  
  if (!entry) {
    notFound();
  }
  
  return <DiaryEntryClient entry={entry} />;
}

// Mock data - replace with database fetch
const mockEntries = [
  {
    id: 1,
    slug: 'rediscovering-metallica-master-of-puppets',
    title: 'Rediscovering Master of Puppets',
    body: `There's something about the opening riff of Battery that still gives me chills after all these years.`,
    bodyHtml: `<p>There's something about the opening riff of Battery that still gives me chills after all these years.</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Energized',
    tags: ['Metallica', 'Metal', 'Album Review', 'Thrash'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    track: { title: 'Master of Puppets', artist: 'Metallica', id: 1 },
  },
  {
    id: 2,
    slug: 'pink-floyd-dark-side-moon-anniversary',
    title: 'Dark Side of the Moon at 50',
    body: `Fifty years. Half a century since this masterpiece changed everything.`,
    bodyHtml: `<p>Fifty years. Half a century since this masterpiece changed everything.</p>`,
    imageUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    mood: 'Reflective',
    tags: ['Pink Floyd', 'Progressive Rock', 'Anniversary', 'Vinyl'],
    status: 'published',
    visibility: 'public',
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    album: { title: 'The Dark Side of the Moon', id: 2 },
  },
];