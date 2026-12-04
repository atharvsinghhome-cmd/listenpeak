import { Metadata } from 'next';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminMusicClient } from '@/components/admin/AdminMusicClient';

export const metadata: Metadata = {
  title: 'Music Management',
  description: 'Manage your music library',
};

export default function AdminMusicPage() {
  return (
    <AdminLayout>
      <AdminMusicClient />
    </AdminLayout>
  );
}