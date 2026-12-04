import { Metadata } from 'next';
import { DiaryClient } from '@/components/diary/DiaryClient';

export const metadata: Metadata = {
  title: 'Music Diary',
  description: 'My musical thoughts, reviews, and memories. A personal music journal.',
};

export default function DiaryPage() {
  return (
    <div className="page-container">
      <DiaryClient />
    </div>
  );
}