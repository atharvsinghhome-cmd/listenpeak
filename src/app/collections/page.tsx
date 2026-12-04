import { Metadata } from 'next';
import { CollectionsClient } from '@/components/collections/CollectionsClient';

export const metadata: Metadata = {
  title: 'Collections',
  description: 'Browse my curated music collections. THE ROCK ARCHIVE and more.',
};

export default function CollectionsPage() {
  return (
    <div className="page-container">
      <CollectionsClient />
    </div>
  );
}