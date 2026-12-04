import { Metadata } from 'next';
import { NowPlayingClient } from '@/components/now-playing/NowPlayingClient';

export const metadata: Metadata = {
  title: 'Now Playing',
  description: 'What I\'m listening to right now. Live music tracking with manual override.',
};

export default function NowPlayingPage() {
  return (
    <div className="page-container">
      <NowPlayingClient />
    </div>
  );
}