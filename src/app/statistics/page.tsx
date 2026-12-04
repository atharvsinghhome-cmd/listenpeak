import { Metadata } from 'next';
import { StatisticsClient } from '@/components/statistics/StatisticsClient';

export const metadata: Metadata = {
  title: 'Statistics',
  description: 'Your listening statistics and analytics. Charts, trends, and insights.',
};

export default function StatisticsPage() {
  return (
    <div className="page-container">
      <StatisticsClient />
    </div>
  );
}