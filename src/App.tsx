import { Suspense, useEffect, useRef, useState } from 'react';
import type { CapabilityPreview, RoutePath } from './data/siteData';
import { parsePath, useRouter } from './hooks/useRouter';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useLenis } from './hooks/useLenis';
import { useScrollProgress } from './hooks/useScrollProgress';
import {
  initializeConsentMode,
  saveCookiePreferences,
  type CookiePreferences,
} from './utils/cookieConsent';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BackToTopButton } from './components/BackToTopButton';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage, preloadHomeSections } from './pages/HomePage';
import { lazyWithPreload } from './utils/lazyWithPreload';

const ServicesPage = lazyWithPreload(() => import('./pages/ServicesPage'), 'ServicesPage');
const IndustriesPage = lazyWithPreload(() => import('./pages/IndustriesPage'), 'IndustriesPage');
const WorkPage = lazyWithPreload(() => import('./pages/WorkPage'), 'WorkPage');
const AboutPage = lazyWithPreload(() => import('./pages/AboutPage'), 'AboutPage');
const BookCallPage = lazyWithPreload(() => import('./pages/BookCallPage'), 'BookCallPage');
const WebsiteAuditPage = lazyWithPreload(
  () => import('./pages/WebsiteAuditPage'),
  'WebsiteAuditPage'
);
const PrivacyPage = lazyWithPreload(() => import('./pages/PrivacyPage'), 'PrivacyPage');
const TermsPage = lazyWithPreload(() => import('./pages/TermsPage'), 'TermsPage');
const NotFound4047 = lazyWithPreload(
  () => import('./components/blocks/NotFound4047'),
  'NotFound4047'
);
const ContactCtaSection = lazyWithPreload(
  () => import('./components/sections/ContactCtaSection'),
  'ContactCtaSection'
);
const CapabilityDrawer = lazyWithPreload(
  () => import('./components/CapabilityDrawer'),
  'CapabilityDrawer'
);
const CookieSettingsModal = lazyWithPreload(
  () => import('./components/CookieSettingsModal'),
  'CookieSettingsModal'
);

const PAGE_PRELOADERS: Record<RoutePath, () => Promise<unknown>> = {
  '/': preloadHomeSections,
  '/services': ServicesPage.preload,
  '/industries': IndustriesPage.preload,
  '/work': WorkPage.preload,
  '/about': AboutPage.preload,
  '/free-website-audit': WebsiteAuditPage.preload,
  '/book-a-call': BookCallPage.preload,
  '/privacy': PrivacyPage.preload,
  '/terms': TermsPage.preload,
  '/404': NotFound4047.preload,
};

/** Fetches the code for a page before React attaches to its prerendered HTML */
export function preloadPage(path: string): Promise<unknown> {
  return Promise.all([PAGE_PRELOADERS[parsePath(path).route](), ContactCtaSection.preload()]);
}

interface AppProps {
  /** Page to start on. Defaults to the address in the browser */
  initialPath?: string;
}

export default function App({ initialPath }: AppProps) {
  const {
    route,
    slug,
    attemptedPath,
    preselectedService,
    inquiryFocusNonce,
    navigate,
  } = useRouter(initialPath);
  const reducedMotion = useReducedMotion();
  const { scrollToTop } = useLenis(reducedMotion, `${route}/${slug}`);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const showBackToTop = useScrollProgress(progressBarRef);
  const [selectedPreview, setSelectedPreview] = useState<CapabilityPreview | null>(null);
  const [cookiePreferences, setCookiePreferences] = useState<CookiePreferences | null>(null);
  const [cookieModalOpen, setCookieModalOpen] = useState<boolean>(false);
  const [cookieModalRequested, setCookieModalRequested] = useState<boolean>(false);

  // Initialize Google Consent Mode v2 and display compact Cookie prompt after first paint
  useEffect(() => {
    const existing = initializeConsentMode();
    if (existing) {
      setCookiePreferences(existing);
      return;
    }

    const timer = window.setTimeout(() => {
      setCookieModalOpen(true);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, []);

  const openCookieSettings = () => {
    setCookieModalRequested(true);
    setCookieModalOpen(true);
  };

  const closeCookieSettings = () => {
    setCookieModalRequested(false);
    setCookieModalOpen(false);
  };

  const handleSaveCookiePreferences = (choices: { analytics: boolean; marketing: boolean }) => {
    const saved = saveCookiePreferences(choices);
    setCookiePreferences(saved);
    closeCookieSettings();
  };

  return (
    <div className="min-h-screen flex flex-col sage-mint-gradient text-[#081A33]">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#081A33] focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Persistent Floating Navigation */}
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        progressBarRef={progressBarRef}
        reducedMotion={reducedMotion}
      />

      {/* Active Route View */}
      <main id="main-content" tabIndex={-1} className="flex-1">
        {route === '/' && (
          <HomePage
            onNavigate={navigate}
            reducedMotion={reducedMotion}
          />
        )}

        <Suspense fallback={<div className="min-h-[60vh] sage-mint-gradient" aria-hidden="true" />}>
          {route === '/services' && (
            <ServicesPage
              serviceId={slug}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
            />
          )}

          {route === '/industries' && (
            <IndustriesPage
              industryId={slug}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
            />
          )}

          {route === '/work' && (
            <WorkPage
              onSelectPreview={setSelectedPreview}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
            />
          )}

          {route === '/about' && (
            <AboutPage onNavigate={navigate} reducedMotion={reducedMotion} />
          )}

          {route === '/free-website-audit' && (
            <WebsiteAuditPage reducedMotion={reducedMotion} />
          )}

          {route === '/book-a-call' && (
            <BookCallPage
              initialService={preselectedService}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
            />
          )}

          {route === '/privacy' && (
            <PrivacyPage
              cookiePreferences={cookiePreferences}
              onOpenCookieSettings={openCookieSettings}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
            />
          )}

          {route === '/terms' && <TermsPage onNavigate={navigate} />}

          {route === '/404' && (
            <NotFound4047
              attemptedPath={attemptedPath}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
            />
          )}

          {/* Persistent 3-Step WhatsApp Inquiry Quiz */}
          {route !== '/404' && route !== '/book-a-call' && route !== '/free-website-audit' && (
            <ContactCtaSection
              initialService={preselectedService}
              preselectNonce={inquiryFocusNonce}
              currentRoute={route}
              reducedMotion={reducedMotion}
            />
          )}
        </Suspense>
      </main>

      {/* Deferred Footer */}
      <Footer
        onNavigate={navigate}
        onScrollTop={scrollToTop}
        onOpenCookieSettings={openCookieSettings}
        reducedMotion={reducedMotion}
      />

      {/* Lazy Interactive Modals */}
      {selectedPreview && (
        <Suspense fallback={null}>
          <CapabilityDrawer
            preview={selectedPreview}
            onClose={() => setSelectedPreview(null)}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {cookieModalOpen && (
        <Suspense fallback={null}>
          <CookieSettingsModal
            open={cookieModalOpen}
            focusOnOpen={cookieModalRequested}
            hasSavedPreference={Boolean(cookiePreferences)}
            savedPreferences={cookiePreferences}
            onSave={handleSaveCookiePreferences}
            onClose={closeCookieSettings}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {/* Smooth Back-to-Top Control */}
      <BackToTopButton visible={showBackToTop} onClick={scrollToTop} />

      {/* Compact Floating Call & WhatsApp Bar */}
      <FloatingWhatsApp
        currentRoute={route}
        preselectedService={preselectedService}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
