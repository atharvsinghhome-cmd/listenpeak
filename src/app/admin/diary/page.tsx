import { Metadata } from 'next';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminDiaryClient } from '@/components/admin/AdminDiaryClient';

export const metadata: Metadata = {
  title: 'Diary Management',
  description: 'Manage your music diary entries',
};

export default function AdminDiaryPage() {
  return (
    <AdminLayout>
      <AdminDiaryClient />
    </AdminLayout>
  );
}