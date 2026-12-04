import { Metadata } from 'next';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminStatisticsClient } from '@/components/admin/AdminStatisticsClient';

export const metadata: Metadata = {
  title: 'Statistics',
  description: 'View listening statistics and analytics',
};

export default function AdminStatisticsPage() {
  return (
    <AdminLayout>
      <AdminStatisticsClient />
    </AdminLayout>
  );
}