import { useCallback, useEffect, useState } from 'react';
import type { NavTarget, RoutePath } from '../data/siteData';
import { findIndustry, findService } from '../data/seoContent';
import { buildPath } from '../utils/links';
import { applyRouteSeo } from '../utils/seo';
import { trackConsentAwarePageView } from '../utils/cookieConsent';

const STATIC_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/services',
  '/industries',
  '/work',
  '/free-website-audit',
  '/book-a-call',
  '/privacy',
  '/terms',
];
const NAVBAR_OFFSET_PX = 96;

interface PageLocation {
  route: RoutePath;
  /** Service or industry id on /services/:id and /industries/:id, otherwise empty */
  slug: string;
}

export function cleanPath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

export function parsePath(pathname: string): PageLocation {
  const clean = cleanPath(pathname);
  if (clean === '/contact') return { route: '/book-a-call', slug: '' };
  if (STATIC_ROUTES.includes(clean as RoutePath)) return { route: clean as RoutePath, slug: '' };

  const [, section, slug, ...rest] = clean.split('/');
  if (rest.length === 0) {
    if (section === 'services' && findService(slug)?.id === slug) return { route: '/services', slug };
    if (section === 'industries' && findIndustry(slug)?.id === slug) return { route: '/industries', slug };
  }
  return { route: '/404', slug: '' };
}

/** Moves old /contact and /services?service=… addresses to their current pages */
function redirectLegacyUrl(): void {
  const { pathname, search, hash } = window.location;
  const clean = cleanPath(pathname);
  const service = clean === '/services' && findService(new URLSearchParams(search).get('service') ?? '');
  if (clean === '/contact') window.history.replaceState({}, '', '/book-a-call');
  else if (service) window.history.replaceState({}, '', `/services/${service.id}${hash}`);
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToHashElement(hashId: string, smooth: boolean): void {
  const target = document.getElementById(hashId);
  if (!target) return;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET_PX);
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  // Keyboard and screen reader users continue from the section they jumped to
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

export interface NavigateOptions {
  /** Service id or title. Opens that service page, or preselects it in the inquiry form */
  service?: string;
  /** Industry id or name. Opens that industry page */
  industry?: string;
  hash?: string;
}

export interface RouterContextValue extends PageLocation {
  attemptedPath: string;
  preselectedService: string;
  inquiryFocusNonce: number;
  navigate: (to: NavTarget, options?: NavigateOptions) => void;
}

export function useRouter(initialPath?: string): RouterContextValue {
  const [attemptedPath, setAttemptedPath] = useState<string>(
    () => initialPath ?? window.location.pathname
  );
  const [{ route, slug }, setPage] = useState<PageLocation>(() => parsePath(attemptedPath));
  const [preselectedService, setPreselectedService] = useState<string>('');
  const [inquiryFocusNonce, setInquiryFocusNonce] = useState<number>(0);

  const syncFromUrl = useCallback(() => {
    redirectLegacyUrl();
    const { pathname } = window.location;
    setAttemptedPath(pathname);
    setPage((prev) => {
      const next = parsePath(pathname);
      return prev.route === next.route && prev.slug === next.slug ? prev : next;
    });
  }, []);

  useEffect(() => {
    syncFromUrl();
    let cancelSettle = () => {};
    const initialHash = window.location.hash.replace(/^#/, '');
    if (initialHash) {
      window.setTimeout(() => scrollToHashElement(initialHash, !prefersReducedMotion()), 120);
      // Content above can still be loading and push the section down. Line it up once more,
      // unless the visitor has started to scroll or type.
      const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
      const settle = window.setTimeout(() => {
        cancelSettle();
        scrollToHashElement(initialHash, false);
      }, 1600);
      cancelSettle = () => {
        window.clearTimeout(settle);
        events.forEach((name) => window.removeEventListener(name, cancelSettle));
      };
      events.forEach((name) => window.addEventListener(name, cancelSettle, { passive: true }));
    }

    const onPopState = () => {
      syncFromUrl();
      const hashId = window.location.hash.replace(/^#/, '');
      if (hashId) window.setTimeout(() => scrollToHashElement(hashId, false), 80);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      cancelSettle();
      window.removeEventListener('popstate', onPopState);
    };
  }, [syncFromUrl]);

  useEffect(() => {
    applyRouteSeo(route, slug);
    if (route !== '/404') {
      trackConsentAwarePageView(slug ? `${route}/${slug}` : route, document.title);
    }
  }, [route, slug]);

  const navigate = useCallback((to: NavTarget, options?: NavigateOptions) => {
    const smooth = !prefersReducedMotion();
    if (options?.service) setPreselectedService(options.service);

    // Smooth-scroll to the inline 3-step WhatsApp quiz on the visitor's current page
    if (to === '#quick-inquiry') {
      if (options?.service) setInquiryFocusNonce((n) => n + 1);
      if (parsePath(window.location.pathname).route === '/404') {
        window.history.pushState({}, '', '/#quick-inquiry');
        setAttemptedPath('/');
        setPage({ route: '/', slug: '' });
        window.setTimeout(() => scrollToHashElement('quick-inquiry', smooth), 140);
        return;
      }
      scrollToHashElement('quick-inquiry', smooth);
      return;
    }

    const path = buildPath(to, options);
    const cleanHash = options?.hash?.replace(/^#/, '');
    const isSamePath = window.location.pathname === path;

    if (!isSamePath || window.location.hash !== (cleanHash ? `#${cleanHash}` : '')) {
      window.history.pushState({}, '', cleanHash ? `${path}#${cleanHash}` : path);
    }

    setAttemptedPath(path);
    setPage(parsePath(path));

    if (cleanHash) {
      window.setTimeout(() => scrollToHashElement(cleanHash, smooth), isSamePath ? 20 : 120);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    // Start keyboard and screen reader users at the top of the new page
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, []);

  return { route, slug, attemptedPath, preselectedService, inquiryFocusNonce, navigate };
}
