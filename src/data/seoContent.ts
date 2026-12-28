import { INDUSTRIES, SERVICES, type FaqItem, type IndustryItem, type ServiceItem } from './siteData';

interface ServiceSeo {
  /** Plain name that reads naturally inside a question */
  name: string;
  title: string;
  description: string;
}

const SERVICE_SEO: Record<string, ServiceSeo> = {
  'web-design-development': {
    name: 'website design and development',
    title: 'Website Design & Development in Bengaluru | BrightPeak',
    description:
      'Custom mobile-first business websites designed and built in Bengaluru. Most 5 to 7 page sites launch in 1 to 2 weeks, and you own the code and domain.',
  },
  'website-redesign': {
    name: 'a website redesign',
    title: 'Website Redesign Services in Bengaluru | BrightPeak',
    description:
      'Turn a slow, outdated website into a modern, mobile-friendly one while keeping your Google rankings and URLs. Most redesigns take 1 to 3 weeks.',
  },
  'ecommerce-solutions': {
    name: 'an e-commerce website',
    title: 'E-Commerce Website Development in Bengaluru | BrightPeak',
    description:
      'Online stores with fast product browsing, UPI and card checkout, order tracking and simple inventory control. Most stores launch in 3 to 4 weeks.',
  },
  'website-maintenance': {
    name: 'website maintenance',
    title: 'Website Maintenance Services | BrightPeak Bengaluru',
    description:
      'Security patches, backups, uptime checks, broken-link fixes and content updates for your website, handled every month by one reliable team.',
  },
  seo: {
    name: 'SEO',
    title: 'SEO Services in Bengaluru, Local & Technical | BrightPeak',
    description:
      'Technical SEO, on-page keywords, Google Business Profile and local map visibility for businesses that want steady inquiries from Google Search.',
  },
  'google-meta-ads': {
    name: 'Google and Meta ad management',
    title: 'Google Ads & Meta Ads Management | BrightPeak Bengaluru',
    description:
      'Google Search, Instagram and Facebook ad campaigns tracked to real calls and inquiries. Setup takes 5 to 7 days, and you own the ad accounts.',
  },
  'domain-hosting-support': {
    name: 'domain, hosting and support setup',
    title: 'Domain, Hosting & Website Support | BrightPeak Bengaluru',
    description:
      'Domain registration, fast SSL hosting, DNS and business email, set up and managed for you. Setup or migration is usually done within 24 to 72 hours.',
  },
  'whatsapp-lead-routing': {
    name: 'WhatsApp Business and lead routing setup',
    title: 'WhatsApp Business & Lead Routing Setup | BrightPeak',
    description:
      'WhatsApp chat flows, pre-filled inquiry messages, welcome replies and lead forwarding for your team, set up and tested in 3 to 5 business days.',
  },
};

function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,;—–-]+$/, '')}…`;
}

export function findService(input?: string): ServiceItem | undefined {
  const key = input?.toLowerCase();
  return SERVICES.find((s) => s.id === key || s.title.toLowerCase() === key);
}

export function findIndustry(input?: string): IndustryItem | undefined {
  const key = input?.trim().toLowerCase();
  return INDUSTRIES.find((i) => i.id === key || i.name.trim().toLowerCase() === key);
}

export function getServiceSeo(service: ServiceItem): ServiceSeo {
  return (
    SERVICE_SEO[service.id] ?? {
      name: service.title,
      title: `${service.title} | BrightPeak`,
      description: shorten(service.summary, 155),
    }
  );
}

export function getIndustryHeading(industry: IndustryItem): string {
  return `Websites & Digital Marketing for ${industry.name.trim()}`;
}

export function getIndustrySeo(industry: IndustryItem): { title: string; description: string } {
  const title = `${industry.name.trim()} Websites & SEO`;
  return {
    // Search results cut titles at about 60 characters
    title: title.length > 49 ? title : `${title} | BrightPeak`,
    description: shorten(industry.solution, 155),
  };
}

/** Short direct answers shown on each service page and mirrored in its FAQ structured data */
export function getServiceFaqs(service: ServiceItem): FaqItem[] {
  const { name } = getServiceSeo(service);
  const { whoItIsFor, timeline } = service.expandedDetails;
  return [
    { id: `${service.id}-who`, question: `Who is ${name} for?`, answer: whoItIsFor },
    {
      id: `${service.id}-time`,
      question: `How long does ${name} take?`,
      answer: `${timeline.replace(/ · /g, '. ')}.`,
    },
    {
      id: `${service.id}-includes`,
      question: `What does ${name} include?`,
      answer: `${service.deliverables.join('. ')}.`,
    },
  ];
}
