
import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Layers, Menu, PhoneCall, X } from 'lucide-react';
import { GlassButton } from './ui/GlassButton';
import type { NavTarget, RoutePath } from '../data/siteData';
import type { NavigateOptions } from '../hooks/useRouter';
import { internalLink } from '../utils/links';

import {
  LiquidNavbar,
  NimbusIcons,
  type LiquidNavItem,
} from './ui/liquid-glass-navbar';

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void;
  progressBarRef: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
}

export function Navbar({
  currentRoute,
  onNavigate,
  progressBarRef,
  reducedMotion,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  // Once the page moves, the header gets a solid background so content cannot show through it
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // Close mobile/tablet menu on Escape, outside click, or desktop resize
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const mqDesktop = window.matchMedia('(min-width: 1024px)');

    const handleDesktopMatch = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    mqDesktop.addEventListener('change', handleDesktopMatch);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      mqDesktop.removeEventListener('change', handleDesktopMatch);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Map primary routes onto the centered LiquidNavbar items
  const activeNavIdx = useMemo(() => {
    switch (currentRoute) {
      case '/':
        return 0;
      case '/services':
        return 1;
      case '/industries':
        return 2;
      case '/about':
        return 3;
      default:
        return -1;
    }
  }, [currentRoute]);

  const liquidNavItems: LiquidNavItem[] = useMemo(
    () => [
      {
        label: 'Home',
        href: '/',
        icon: NimbusIcons.home,
        fx: 'glow',
      },
      {
        label: 'Services',
        href: '/services',
        icon: <Layers className="w-[18px] h-[18px]" strokeWidth={1.8} />,
        fx: 'drop',
      },
      {
        label: 'Industries',
        href: '/industries',
        icon: NimbusIcons.globe,
        fx: 'spin',
      },
      {
        label: 'About',
        href: '/about',
        icon: NimbusIcons.user,
        fx: 'wave',
      },
    ],
    []
  );

  const navigateAndCloseMenu = (to: NavTarget, options?: NavigateOptions) => {
    setMobileMenuOpen(false);
    onNavigate(to, options);
  };

  const navigateByIndex = (index: number) => {
    switch (index) {
      case 0:
        onNavigate('/');
        break;
      case 1:
        onNavigate('/services');
        break;
      case 2:
        onNavigate('/industries');
        break;
      case 3:
        onNavigate('/about');
        break;
      default:
        break;
    }
  };

  const handleDesktopNavChange = (index: number) => {
    setMobileMenuOpen(false);
    navigateByIndex(index);
  };

  const handleMobileNavChange = (index: number) => {
    navigateByIndex(index);

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }

    // Brief delay lets the liquid droplet glide before closing
    closeTimerRef.current = window.setTimeout(() => {
      setMobileMenuOpen(false);
    }, reducedMotion ? 0 : 210);
  };

  return (
    <>
      {/* Subtle Top Viewport Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-[51] h-[2px] bg-transparent overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-[#00B8A9] origin-left will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Persistent Floating Header */}
      <header
        className={`fixed top-0 inset-x-0 z-50 px-2 min-[380px]:px-3 sm:px-6 lg:px-8 text-[#081A33] transition-[padding,background-color,box-shadow] duration-200 ${
          scrolled
            ? 'py-1.5 bg-white shadow-[0_6px_24px_-12px_rgba(8,26,51,0.28)]'
            : 'pointer-events-none pt-3 sm:pt-5'
        }`}
      >
        <div
          className="max-w-[1360px] mx-auto w-full flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-1 min-[380px]:gap-2 sm:gap-4"
        >
          {/* Company Logo (Left) */}
          <div className="pointer-events-auto flex items-center justify-start shrink-0 min-w-0">
            <a
              {...internalLink(navigateAndCloseMenu, '/')}
              aria-label="BrightPeak Home"
              className="inline-flex items-center py-1 pr-1 sm:pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B8A9] rounded-lg"
            >
              <img
                src="/BrightPeak-header.webp"
                alt=""
                width={640}
                height={219}
                className={`w-[136px] min-[360px]:w-[170px] min-[390px]:w-[180px] h-auto object-contain ${
                  scrolled ? 'sm:w-[190px]' : 'sm:w-[210px] lg:w-[240px]'
                }`}
                fetchPriority="high"
              />
            </a>
          </div>

          {/* Desktop & Laptop Liquid-Glass Navbar */}
          <div className="hidden lg:flex pointer-events-auto items-center justify-center max-w-full min-w-0">
            <LiquidNavbar
              items={liquidNavItems}
              active={activeNavIdx}
              currentIndex={activeNavIdx}
              onChange={handleDesktopNavChange}
              orientation="horizontal"
              tone="light"
              compact={false}
              sound={false}
              reducedMotion={reducedMotion}
              ariaLabel="Primary Navigation"
            />
          </div>

          {/* Book a Call + Mobile/Tablet Menu */}
          <div
            ref={mobileMenuRef}
            onBlur={(e) => {
              // Close once keyboard focus moves past the menu
              const next = e.relatedTarget;
              if (next && next.id !== 'main-content' && !e.currentTarget.contains(next)) {
                setMobileMenuOpen(false);
              }
            }}
            className="pointer-events-auto relative flex items-center justify-end gap-1.5 sm:gap-2 shrink-0"
          >
            <GlassButton
              as="a"
              tone="orange"
              size="md"
              {...internalLink(navigateAndCloseMenu, '/book-a-call')}
              aria-current={currentRoute === '/book-a-call' ? 'page' : undefined}
              className="max-[389px]:px-3! max-sm:text-xs!"
            >
              <PhoneCall
                className={`w-4 h-4 shrink-0 ${reducedMotion ? '' : 'icon-ring-motion'}`}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>Book a Call</span>
            </GlassButton>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-liquid-glass-nav"
              aria-label={
                mobileMenuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              className="lg:hidden relative inline-flex items-center justify-center w-9 h-9 min-[390px]:w-10 min-[390px]:h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#081A33] shadow-[inset_0_1px_1px_rgba(255,255,255,0.82),inset_0_0_0_1px_rgba(255,255,255,0.28),0_12px_32px_-14px_rgba(8,26,51,0.42),0_2px_6px_rgba(8,26,51,0.08)] hover:bg-[#F4F8FB] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B8A9]"
            >
              {mobileMenuOpen ? (
                <X className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2} />
              ) : (
                <Menu className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2} />
              )}
            </button>

            {/* Mobile Liquid-Glass Navigation */}
            {mobileMenuOpen && (
              <div
                id="mobile-liquid-glass-nav"
                className="lg:hidden absolute right-0 top-[calc(100%+12px)] animate-[fadeIn_180ms_cubic-bezier(0.16,1,0.3,1)]"
              >
                <LiquidNavbar
                  items={liquidNavItems}
                  active={activeNavIdx}
                  currentIndex={activeNavIdx}
                  onChange={handleMobileNavChange}
                  orientation="vertical"
                  tone="light"
                  compact={false}
                  sound={false}
                  reducedMotion={reducedMotion}
                  ariaLabel="Mobile Primary Navigation"
                  style={{ '--n-tint': '#FFFFFF' } as CSSProperties}
                />
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
