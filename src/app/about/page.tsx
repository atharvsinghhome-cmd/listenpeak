import { Metadata } from 'next';
import { AboutClient } from '@/components/about/AboutClient';

export const metadata: Metadata = {
  title: 'About',
  description: 'About ListenPeak — your personal music identity.',
};

export default function AboutPage() {
  return (
    <div className="page-container">
      <AboutClient />
    </div>
  );
}