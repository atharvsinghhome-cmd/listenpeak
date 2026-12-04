import { Metadata } from 'next';
import { HistoryClient } from '@/components/history/HistoryClient';

export const metadata: Metadata = {
  title: 'History',
  description: 'Your complete listening history. Search, filter, and explore your musical journey.',
};

export default function HistoryPage() {
  return (
    <div className="page-container">
      <HistoryClient />
    </div>
  );
}