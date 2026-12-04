import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionDetailClient } from '@/components/collections/CollectionDetailClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    description: 'Music collection',
  };
}

export default async function CollectionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  
  // In production, fetch from database
  const collection = mockCollections.find(c => c.slug === slug);
  
  if (!collection) {
    notFound();
  }
  
  return <CollectionDetailClient collection={collection} />;
}

// Mock data - replace with database fetch
const mockCollections = [
  {
    id: 1,
    title: 'THE ROCK ARCHIVE',
    slug: 'the-rock-archive',
    description: '100 tracks. Decades of noise. A curated collection spanning classic rock, metal, grunge, alternative, progressive, and more.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 100,
    isFeatured: true,
    visibility: 'public',
    updatedAt: new Date(),
    createdAt: new Date('2024-01-15'),
    tracks: [
      { position: 1, id: 1, title: 'Bohemian Rhapsody', artist: 'Queen', album: 'A Night at the Opera', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', durationMs: 354000 },
      { position: 2, id: 2, title: 'Don\'t Stop Me Now', artist: 'Queen', album: 'A Day at the Races', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', durationMs: 210000 },
      { position: 3, id: 3, title: 'Another One Bites the Dust', artist: 'Queen', album: 'The Game', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', durationMs: 215000 },
    ],
  },
  {
    id: 2,
    title: 'Metal Essentials',
    slug: 'metal-essentials',
    description: 'The heaviest, most essential metal tracks from the 80s to today.',
    artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e',
    trackCount: 47,
    isFeatured: true,
    visibility: 'public',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    createdAt: new Date('2024-02-01'),
    tracks: [
      { position: 1, id: 1, title: 'Master of Puppets', artist: 'Metallica', album: 'Master of Puppets', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', durationMs: 512000 },
      { position: 2, id: 2, title: 'Raining Blood', artist: 'Slayer', album: 'Reign in Blood', artworkUrl: 'https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b2151c3c6e', durationMs: 292000 },
    ],
  },
];