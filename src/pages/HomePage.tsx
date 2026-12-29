import { Suspense } from 'react';
import type { NavTarget } from '../data/siteData';
import type { NavigateOptions } from '../hooks/useRouter';
import { ImageHeroSection } from '../components/sections/ImageHeroSection';
import { TrustStripSection } from '../components/sections/TrustStripSection';
import { lazyWithPreload } from '../utils/lazyWithPreload';

const ServicesSection = lazyWithPreload(
  () => import('../components/sections/ServicesSection'),
  'ServicesSection'
);
const WebsiteAuditSection = lazyWithPreload(
  () => import('../components/sections/WebsiteAuditSection'),
  'WebsiteAuditSection'
);
const ProcessSection = lazyWithPreload(
  () => import('../components/sections/ProcessSection'),
  'ProcessSection'
);
const IndustriesSection = lazyWithPreload(
  () => import('../components/sections/IndustriesSection'),
  'IndustriesSection'
);
const AboutSection = lazyWithPreload(
  () => import('../components/sections/AboutSection'),
  'AboutSection'
);
const FaqSection = lazyWithPreload(
  () => import('../components/sections/FaqSection'),
  'FaqSection'
);

export function preloadHomeSections(): Promise<unknown> {
  return Promise.all(
    [
      ServicesSection,
      WebsiteAuditSection,
      ProcessSection,
      IndustriesSection,
      AboutSection,
      FaqSection,
    ].map((section) => section.preload())
  );
}

interface HomePageProps {
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void;
  reducedMotion: boolean;
}

export function HomePage({ onNavigate, reducedMotion }: HomePageProps) {
  return (
    <>
      {/* 2. Hero Section */}
      <ImageHeroSection onNavigate={onNavigate} />

      {/* 3. Trust Strip (4 quick credibility pillars) */}
      <TrustStripSection />

      <Suspense fallback={<div className="min-h-screen bg-[#F4F8FB]" aria-hidden="true" />}>
        {/* 4. Core Services (8 main offers) */}
        <ServicesSection onNavigate={onNavigate} reducedMotion={reducedMotion} />

        {/* Instant website assessment */}
        <WebsiteAuditSection reducedMotion={reducedMotion} />

        {/* 5. 5-Step Web Development Process */}
        <ProcessSection onNavigate={onNavigate} reducedMotion={reducedMotion} />

        {/* 6. Industries We Serve (All 14 verticals) */}
        <IndustriesSection onNavigate={onNavigate} reducedMotion={reducedMotion} />

        {/* 7. About Brightpeak */}
        <AboutSection onNavigate={onNavigate} reducedMotion={reducedMotion} />

        {/* 8. Top 5 FAQs */}
        <FaqSection reducedMotion={reducedMotion} />
      </Suspense>
    </>
  );
}
