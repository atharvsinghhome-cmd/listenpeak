import { Metadata } from 'next';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminAccountsClient } from '@/components/admin/AdminAccountsClient';

export const metadata: Metadata = {
  title: 'Connected Accounts',
  description: 'Manage your music platform connections',
};

export default function AdminAccountsPage() {
  return (
    <AdminLayout>
      <AdminAccountsClient />
    </AdminLayout>
  );
}