import { BRAND, FAQS, HERO_BACKGROUND_IMAGE, INDUSTRIES, SERVICES, type FaqItem, type RoutePath } from '../data/siteData';
import {
  findIndustry,
  findService,
  getIndustryHeading,
  getIndustrySeo,
  getServiceFaqs,
  getServiceSeo,
} from '../data/seoContent';
import { SERVICE_DEEP_DIVES } from '../data/serviceDetails';

// Fixed so www, http and preview copies all point Google at the one real address
export const SITE_URL = 'https://brightpeak.co.in';
const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
const AREA_SERVED = [
  { '@type': 'City', name: 'Bengaluru', alternateName: 'Bangalore', containedInPlace: { '@type': 'State', name: 'Karnataka' } },
  'Worldwide',
];
const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const INDEXABLE = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

interface RouteMeta {
  title: string;
  description: string;
  label: string;
}

const ROUTE_META: Record<RoutePath, RouteMeta> = {
  '/': {
    title: 'Website Design, SEO & Ads Agency in Bengaluru | BrightPeak',
    description:
      'BrightPeak is a Bengaluru web design and digital marketing agency building fast mobile-first websites, SEO, Google and Meta ads, hosting and support.',
    label: 'Home',
  },
  '/about': {
    title: 'About BrightPeak | Web & Digital Agency in Bengaluru',
    description:
      'BrightPeak is one accountable partner for your website, Google rankings, ads and hosting. Plain language, and full client ownership of every asset.',
    label: 'About',
  },
  '/services': {
    title: 'Web Design, SEO & Digital Marketing Services | BrightPeak',
    description:
      'Eight services from one Bengaluru team: websites, redesigns, online stores, maintenance, SEO, Google and Meta ads, hosting, and WhatsApp lead setup.',
    label: 'Services',
  },
  '/industries': {
    title: 'Websites & Digital Marketing by Industry | BrightPeak',
    description:
      'See how BrightPeak plans websites, local SEO and ads for 14 industries, from healthcare and real estate to restaurants, education, retail and fitness.',
    label: 'Industries',
  },
  '/work': {
    title: 'Capability Previews: Websites, SEO & Ads | BrightPeak',
    description:
      'Preview the scope, deliverables and tools behind BrightPeak websites, design systems, online stores, SEO foundations and ad campaigns.',
    label: 'Work',
  },
  '/free-website-audit': {
    title: 'Free Instant Website Audit Tool | BrightPeak',
    description:
      'Check your website in seconds. See what to fix for Google, phones, speed, security and enquiries, then request a free full audit from BrightPeak.',
    label: 'Free Website Audit',
  },
  '/book-a-call': {
    title: 'Book a Free 20-Minute Strategy Call | BrightPeak',
    description:
      'Book a free 20-minute call or start a WhatsApp chat with BrightPeak about your website, SEO, Google and Meta ads, or hosting. No sales pressure.',
    label: 'Book a Call',
  },
  '/privacy': {
    title: 'Privacy & Cookie Policy | BrightPeak',
    description:
      'How BrightPeak handles inquiry data, essential cookies, and optional analytics or marketing preferences, and how to change your choices.',
    label: 'Privacy Policy',
  },
  '/terms': {
    title: 'Terms of Service | BrightPeak',
    description:
      'The terms for using the BrightPeak website and services: quotes, payments, ownership, timelines, results, the free website audit and how to contact us.',
    label: 'Terms of Service',
  },
  '/404': {
    title: 'Page Not Found | BrightPeak',
    description: 'This page could not be found. Search BrightPeak services, industries and contact options.',
    label: 'Page Not Found',
  },
};

export interface PageSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  jsonLd: Record<string, unknown>;
}

const abs = (path: string) => (/^https?:/.test(path) ? path : `${SITE_URL}${path}`);

/** Every indexable path. The build turns each into an HTML file and a sitemap entry. */
export function getIndexablePaths(): string[] {
  return [
    '/',
    '/services',
    ...SERVICES.map((s) => `/services/${s.id}`),
    '/industries',
    ...INDUSTRIES.map((i) => `/industries/${i.id}`),
    '/work',
    '/about',
    '/free-website-audit',
    '/book-a-call',
    '/privacy',
    '/terms',
  ];
}

function organizationNode() {
  const env = import.meta.env;
  const profiles = [env.VITE_INSTAGRAM_URL, env.VITE_FACEBOOK_URL, env.VITE_LINKEDIN_URL].filter(Boolean);
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': ORG_ID,
    name: BRAND.name,
    alternateName: BRAND.fullTitle,
    slogan: BRAND.tagline,
    description:
      'Web design and digital marketing agency in Bengaluru, India, offering websites, online stores, SEO, Google and Meta ads, hosting and ongoing support.',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png`, width: 1200, height: 320 },
    image: OG_IMAGE_URL,
    email: BRAND.email,
    telephone: BRAND.phoneHref.replace('tel:', ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress: '98/2, 12th Main Rd, JC Nagar, Kurubarahalli, Kamala Nagar',
      addressLocality: 'Bengaluru',
      addressRegion: 'Karnataka',
      postalCode: '560086',
      addressCountry: 'IN',
    },
    areaServed: AREA_SERVED,
    knowsAbout: SERVICES.map((s) => s.title),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: BRAND.phoneHref.replace('tel:', ''),
      email: BRAND.email,
      availableLanguage: ['English'],
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'BrightPeak services',
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          '@id': `${SITE_URL}/services/${s.id}#service`,
          name: s.title,
          url: `${SITE_URL}/services/${s.id}`,
        },
      })),
    },
    ...(profiles.length ? { sameAs: profiles } : {}),
  };
}

function faqNode(url: string, faqs: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

function linkListNode(name: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: abs(item.path),
    })),
  };
}

export function getPageSeo(route: RoutePath, slug = ''): PageSeo {
  const service = route === '/services' ? findService(slug) : undefined;
  const industry = route === '/industries' ? findIndustry(slug) : undefined;
  const child = service ?? industry;
  const base = ROUTE_META[route];
  const { title, description } = service
    ? getServiceSeo(service)
    : industry
      ? getIndustrySeo(industry)
      : base;
  const canonicalUrl = abs(child ? `${route}/${child.id}` : route);
  const image = child?.image ? abs(child.image) : OG_IMAGE_URL;

  const crumbs = [{ name: 'Home', url: `${SITE_URL}/` }];
  if (route !== '/') crumbs.push({ name: base.label, url: abs(route) });
  if (service) crumbs.push({ name: service.title, url: canonicalUrl });
  if (industry) crumbs.push({ name: industry.name.trim(), url: canonicalUrl });

  const graph: Record<string, unknown>[] = [
    organizationNode(),
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: BRAND.name,
      alternateName: BRAND.fullTitle,
      url: `${SITE_URL}/`,
      publisher: { '@id': ORG_ID },
      inLanguage: 'en',
    },
  ];

  if (route !== '/404') {
    graph.push({
      '@type': route === '/about' ? 'AboutPage' : route === '/book-a-call' ? 'ContactPage' : 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': child ? `${canonicalUrl}#service` : ORG_ID },
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      inLanguage: 'en',
    });
  }

  if (route !== '/' && route !== '/404') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    });
  }

  if (route === '/') graph.push(faqNode(canonicalUrl, FAQS));

  if (service) {
    graph.push(
      {
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: service.title,
        serviceType: service.title,
        description: service.description,
        url: canonicalUrl,
        image,
        provider: { '@id': ORG_ID },
        areaServed: AREA_SERVED,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${service.title} scope`,
          itemListElement: SERVICE_DEEP_DIVES[service.id].offerings.map((o) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: o.title, description: o.description },
          })),
        },
      },
      faqNode(canonicalUrl, getServiceFaqs(service))
    );
  } else if (route === '/services') {
    graph.push(
      linkListNode('BrightPeak services', SERVICES.map((s) => ({ name: s.title, path: `/services/${s.id}` })))
    );
  }

  if (industry) {
    graph.push({
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: getIndustryHeading(industry),
      serviceType: 'Website design and digital marketing',
      description: industry.solution,
      url: canonicalUrl,
      image,
      provider: { '@id': ORG_ID },
      areaServed: AREA_SERVED,
      audience: { '@type': 'BusinessAudience', audienceType: industry.covers ?? industry.overview },
    });
  } else if (route === '/industries') {
    graph.push(
      linkListNode(
        'Industries BrightPeak serves',
        INDUSTRIES.map((i) => ({ name: i.name.trim(), path: `/industries/${i.id}` }))
      )
    );
  }

  return {
    title,
    description,
    canonicalUrl,
    robots: route === '/404' ? 'noindex, follow' : INDEXABLE,
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
  };
}

type MetaTag = ['name' | 'property', string, string];

function metaTags(seo: PageSeo): MetaTag[] {
  return [
    ['name', 'description', seo.description],
    ['name', 'robots', seo.robots],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', BRAND.name],
    ['property', 'og:locale', 'en_IN'],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    ['property', 'og:url', seo.canonicalUrl],
    ['property', 'og:image', OG_IMAGE_URL],
    ['property', 'og:image:type', 'image/png'],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', `${BRAND.fullTitle} logo`],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
    ['name', 'twitter:image', OG_IMAGE_URL],
  ];
}

const JSON_LD_ID = 'brightpeak-route-jsonld';
const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const serializeJsonLd = (seo: PageSeo) => JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');

/** Head tags as HTML, for the pages written at build time */
export function renderHeadHtml(route: RoutePath, slug?: string): string {
  const seo = getPageSeo(route, slug);
  const verification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
  return [
    ...(route === '/' && verification
      ? [`<meta name="google-site-verification" content="${escapeHtml(verification)}" />`]
      : []),
    ...(route === '/' ? [`<link rel="preload" as="image" href="${HERO_BACKGROUND_IMAGE}" fetchpriority="high" />`] : []),
    `<title>${escapeHtml(seo.title)}</title>`,
    ...metaTags(seo).map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`),
    ...(route === '/404' ? [] : [`<link rel="canonical" href="${seo.canonicalUrl}" />`]),
    `<script id="${JSON_LD_ID}" type="application/ld+json">${serializeJsonLd(seo)}</script>`,
  ].join('\n    ');
}

/** Head tags updated in place, for navigation inside the running app */
export function applyRouteSeo(route: RoutePath, slug?: string): void {
  const seo = getPageSeo(route, slug);
  document.title = seo.title;

  for (const [attr, key, value] of metaTags(seo)) {
    let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attr, key);
      document.head.appendChild(tag);
    }
    tag.content = value;
  }

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (route === '/404') {
    canonical?.remove();
  } else {
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = seo.canonicalUrl;
  }

  let script = document.getElementById(JSON_LD_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = serializeJsonLd(seo);
}
