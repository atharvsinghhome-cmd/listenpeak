import { Metadata } from 'next';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminCollectionsClient } from '@/components/admin/AdminCollectionsClient';

export const metadata: Metadata = {
  title: 'Collections Management',
  description: 'Manage your music collections',
};

export default function AdminCollectionsPage() {
  return (
    <AdminLayout>
      <AdminCollectionsClient />
    </AdminLayout>
  );
}