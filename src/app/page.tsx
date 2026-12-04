import { Metadata } from 'next';
import { Suspense } from 'react';
import { Hero } from '@/components/home/Hero';
import { NowPlayingSection } from '@/components/home/NowPlayingSection';
import { RecentlyPlayedSection } from '@/components/home/RecentlyPlayedSection';
import { TopArtistsSection } from '@/components/home/TopArtistsSection';
import { TopAlbumsSection } from '@/components/home/TopAlbumsSection';
import { StatisticsPreview } from '@/components/home/StatisticsPreview';
import { LatestDiaryEntries } from '@/components/home/LatestDiaryEntries';
import { FeaturedCollections } from '@/components/home/FeaturedCollections';
import { ProfileIntro } from '@/components/home/ProfileIntro';

export const metadata: Metadata = {
  title: 'Home',
  description: 'Your personal music identity. Curated collections, listening history, and musical memories.',
};

export default function HomePage() {
  return (
    <div className="page-container">
      <Suspense fallback={<HeroSkeleton />}>
        <Hero />
      </Suspense>
      
      <section className="section">
        <Suspense fallback={<ProfileIntroSkeleton />}>
          <ProfileIntro />
        </Suspense>
      </section>

      <section className="section">
        <Suspense fallback={<NowPlayingSkeleton />}>
          <NowPlayingSection />
        </Suspense>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-12">
        <Suspense fallback={<SectionSkeleton />}>
          <RecentlyPlayedSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <TopArtistsSection />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-12">
        <Suspense fallback={<SectionSkeleton />}>
          <TopAlbumsSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <StatisticsPreview />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-12">
        <Suspense fallback={<SectionSkeleton />}>
          <LatestDiaryEntries />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <FeaturedCollections />
        </Suspense>
      </div>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <div className="glass-card-lg p-8 sm:p-12 lg:p-16 text-center animate-pulse">
      <div className="skeleton h-12 w-3/4 mx-auto mb-6 rounded-lg" />
      <div className="skeleton h-8 w-1/2 mx-auto mb-8 rounded-lg" />
      <div className="skeleton h-6 w-1/3 mx-auto rounded-lg" />
    </div>
  );
}

function ProfileIntroSkeleton() {
  return (
    <div className="glass-card p-6 sm:p-8 animate-pulse">
      <div className="flex gap-6">
        <div className="skeleton w-20 h-20 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-4">
          <div className="skeleton h-6 w-1/4 rounded-lg" />
          <div className="skeleton h-5 w-3/4 rounded-lg" />
          <div className="skeleton h-5 w-1/2 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function NowPlayingSkeleton() {
  return (
    <div className="glass-card-lg p-6 sm:p-8 animate-pulse">
      <div className="skeleton h-8 w-1/4 mb-6 rounded-lg" />
      <div className="flex gap-6">
        <div className="skeleton w-48 h-48 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-4 text-center">
          <div className="skeleton h-8 w-3/4 mx-auto rounded-lg" />
          <div className="skeleton h-6 w-1/2 mx-auto rounded-lg" />
          <div className="skeleton h-5 w-1/3 mx-auto rounded-lg" />
          <div className="flex justify-center gap-4 mt-6">
            <div className="skeleton w-24 h-10 rounded-full" />
            <div className="skeleton w-32 h-10 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="glass-card p-6 animate-pulse">
      <div className="flex items-end justify-between mb-6">
        <div className="skeleton h-6 w-32 rounded-lg" />
        <div className="skeleton h-10 w-24 rounded-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="skeleton w-16 h-16 rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-5 w-3/4 rounded-lg" />
              <div className="skeleton h-4 w-1/2 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}