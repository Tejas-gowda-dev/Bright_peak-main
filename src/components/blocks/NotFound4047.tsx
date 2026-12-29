import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  X,
} from 'lucide-react';
import {
  INDUSTRIES,
  SERVICES,
  type NavTarget,
} from '../../data/siteData';
import type { NavigateOptions } from '../../hooks/useRouter';
import { internalLink } from '../../utils/links';
import { GlassButton } from '../ui/GlassButton';
import { cn } from '../../lib/utils';

interface SearchIndexEntry {
  id: string;
  label: string;
  category: 'Page' | 'Service' | 'Industry';
  description: string;
  route: NavTarget;
  options?: NavigateOptions;
  keywords: string;
}

interface NotFound4047Props {
  attemptedPath?: string;
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void;
  reducedMotion?: boolean;
}

const QUICK_LINKS: { label: string; route: NavTarget; options?: NavigateOptions }[] = [
  { label: 'Homepage', route: '/' },
  {
    label: 'Website Design & Development',
    route: '/services',
    options: { service: 'web-design-development' },
  },
  {
    label: 'Search Engine Optimization (SEO)',
    route: '/services',
    options: { service: 'seo' },
  },
  {
    label: 'Google Ads & Meta Ads',
    route: '/services',
    options: { service: 'google-meta-ads' },
  },
  { label: 'Book a Call', route: '/book-a-call' },
];

const CORE_PAGES: SearchIndexEntry[] = [
  {
    id: 'page-home',
    label: 'Home',
    category: 'Page',
    description: 'BrightPeak overview, services, industries, and how we work with clients.',
    route: '/',
    keywords: 'home start overview brightpeak agency website design development seo google ads meta ads hosting support',
  },
  {
    id: 'page-services',
    label: 'Services — Websites, SEO, Google & Meta Ads, Hosting & Support',
    category: 'Page',
    description: 'Clear breakdown of all eight services, built to bring enquiries, calls, and bookings.',
    route: '/services',
    keywords:
      'services website design development search engine optimization seo google ads meta ads domain hosting digital support',
  },
  {
    id: 'page-industries',
    label: 'Industries We Serve',
    category: 'Page',
    description: 'Tailored websites, local SEO, and paid ads across 14 industries.',
    route: '/industries',
    keywords: 'industries corporate real estate sports healthcare food education ecommerce beauty salons',
  },
  {
    id: 'page-about',
    label: 'About BrightPeak',
    category: 'Page',
    description: 'How we work, our operating principles, and full client ownership approach.',
    route: '/about',
    keywords: 'about studio philosophy principles process team ownership',
  },
  {
    id: 'page-work',
    label: 'Capability Previews',
    category: 'Page',
    description: 'Architectural blueprints across websites, local SEO, paid ads, and managed hosting.',
    route: '/work',
    keywords: 'work portfolio previews case blueprints architecture projects',
  },
  {
    id: 'page-audit',
    label: 'Free Website Audit',
    category: 'Page',
    description: 'Check your website in seconds and request a free full audit.',
    route: '/free-website-audit',
    keywords: 'audit assessment check test website speed seo score report review free',
  },
  {
    id: 'page-book-call',
    label: 'Book a Strategy Call',
    category: 'Page',
    description: 'Reserve a 20-minute strategy call or start a quick WhatsApp conversation.',
    route: '/book-a-call',
    keywords: 'contact book call inquiry email whatsapp consultation quote audit',
  },
  {
    id: 'page-privacy',
    label: 'Privacy & Cookie Policy',
    category: 'Page',
    description: 'How BrightPeak protects inquiry data and manages cookie consent preferences.',
    route: '/privacy',
    keywords: 'privacy policy cookies consent analytics marketing',
  },
  {
    id: 'page-terms',
    label: 'Terms of Service',
    category: 'Page',
    description: 'The terms for using the BrightPeak website and services.',
    route: '/terms',
    keywords: 'terms of service conditions legal payment refund ownership',
  },
];

function buildSearchIndex(): SearchIndexEntry[] {
  const serviceEntries: SearchIndexEntry[] = SERVICES.map((service) => ({
    id: `svc-${service.id}`,
    label: service.title,
    category: 'Service',
    description: service.summary,
    route: '/services',
    options: { service: service.title },
    keywords: `${service.title} ${service.summary} ${service.deliverables.join(' ')}`.toLowerCase(),
  }));

  const industryEntries: SearchIndexEntry[] = INDUSTRIES.map((industry) => ({
    id: `ind-${industry.id}`,
    label: industry.name,
    category: 'Industry',
    description: industry.headline,
    route: '/industries',
    options: { industry: industry.id },
    keywords: `${industry.name} ${industry.headline} ${industry.typicalStack}`.toLowerCase(),
  }));

  return [...CORE_PAGES, ...serviceEntries, ...industryEntries];
}

export function NotFound4047({
  attemptedPath,
  onNavigate,
}: NotFound4047Props) {
  const [query, setQuery] = useState<string>('');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const searchIndex = useMemo(() => buildSearchIndex(), []);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const terms = trimmed.split(/\s+/);
    return searchIndex
      .filter((entry) => {
        const haystack = `${entry.label} ${entry.category} ${entry.description} ${entry.keywords}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 6);
  }, [query, searchIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = results[activeIndex] ?? results[0];
      if (picked) {
        onNavigate(picked.route, picked.options);
      }
    }
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      onNavigate('/');
    }
  };

  const displayPath =
    attemptedPath && attemptedPath !== '/404'
      ? attemptedPath.slice(0, 72)
      : '/unknown-route';

  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative min-h-[calc(100dvh-88px)] pt-[116px] pb-20 sm:pb-28 sage-mint-gradient text-[#081A33] overflow-hidden flex items-center justify-center"
    >
      <div className="relative z-10 w-full max-w-[660px] mx-auto px-5 sm:px-8 text-center">
        <p
          aria-hidden="true"
          className="font-display text-[4.75rem] sm:text-[6.5rem] font-extrabold leading-none text-[#081A33] select-none"
        >
          404
        </p>

        <h1
          id="not-found-heading"
          className="mt-4 font-display text-2xl sm:text-4xl font-extrabold leading-[1.14] text-[#081A33]"
        >
          This page drifted off our radar
        </h1>

        <p className="mt-3.5 text-base leading-[1.6] text-[#334155] max-w-lg mx-auto">
          We couldn&apos;t locate{' '}
          <code className="font-sans px-2 py-0.5 rounded bg-white border border-[#D5E0EA] text-[13px] text-teal-text break-all">
            {displayPath}
          </code>
          . Search BrightPeak below to jump straight to any service, industry, or page.
        </p>

        {/* Inline Live Site Search */}
        <div className="mt-8 text-left">
          <label htmlFor="radar-404-search" className="sr-only">
            Search BrightPeak pages, services, and industries
          </label>
          <div className="relative flex items-center rounded-2xl bg-white border border-[#D5E0EA] focus-within:border-[#00B8A9] focus-within:ring-2 focus-within:ring-[#00B8A9]/20 shadow-[0_14px_36px_rgba(8,26,51,0.06)] transition-all">
            <Search
              className="w-5 h-5 text-[#00B8A9] ml-4 shrink-0"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="radar-404-search"
              type="search"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="site-search-results"
              aria-autocomplete="list"
              aria-activedescendant={results.length > 0 ? `result-${results[activeIndex]?.id}` : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search websites, SEO, Google Ads, hosting, or industries..."
              autoComplete="off"
              className="w-full min-h-[54px] bg-transparent px-3.5 py-3 text-base text-[#081A33] placeholder:text-[#334155] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="mr-3 inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#334155] hover:text-[#081A33] hover:bg-[#F4F8FB] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Live Search Results Panel */}
          {query.trim().length > 0 && (
            <div
              className="mt-2.5 rounded-2xl bg-white border border-[#D5E0EA] shadow-[0_20px_50px_rgba(8,26,51,0.08)] overflow-hidden"
            >
              {results.length > 0 ? (
                <ul id="site-search-results" role="listbox" aria-label="Search results">
                  {results.map((item, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <li
                        key={item.id}
                        id={`result-${item.id}`}
                        role="option"
                        aria-selected={selected}
                        onClick={() => onNavigate(item.route, item.options)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={cn(
                          'w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer',
                          selected ? 'bg-[#E6EEF5]' : 'hover:bg-[#F4F8FB]'
                        )}
                      >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#081A33] truncate">
                                {item.label}
                              </span>
                              <span className="text-[11px] font-medium text-teal-text shrink-0">
                                {item.category}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#334155] line-clamp-1">
                              {item.description}
                            </p>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-[#00B8A9] shrink-0" />
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div role="status" className="px-5 py-6 text-center">
                  <p className="text-sm font-medium text-[#081A33]">
                    No matching results for &ldquo;{query.trim()}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-[#334155]">
                    Try searching for &ldquo;Website&rdquo;, &ldquo;SEO&rdquo;, &ldquo;Google
                    Ads&rdquo;, &ldquo;Hosting&rdquo;, or &ldquo;Industries&rdquo;.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Destination Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {QUICK_LINKS.map((item) => (
            <a
              key={item.label}
              {...internalLink(onNavigate, item.route, item.options)}
              className="inline-flex min-h-11 items-center px-3.5 py-1.5 rounded-lg bg-white border border-[#D5E0EA] hover:border-[#00B8A9] text-xs font-medium text-[#081A33] hover:text-teal-text transition-colors cursor-pointer"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Primary Recovery Actions */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <GlassButton as="a" tone="dark" {...internalLink(onNavigate, '/')}>
            <span>Return to Homepage</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/glass:translate-x-0.5" />
          </GlassButton>

          <GlassButton tone="light" onClick={handleGoBack}>
            <ArrowLeft className="w-4 h-4 text-[#00B8A9]" />
            <span>Go Back</span>
          </GlassButton>
        </div>
      </div>
    </section>
  );
}
