import { Metadata } from 'next';
import { AdminLoginClient } from '@/components/admin/AdminLoginClient';

export const metadata: Metadata = {
  title: 'Admin Login',
  description: 'Sign in to ListenPeak Admin',
};

export default function AdminLoginPage() {
  return <AdminLoginClient />;
}