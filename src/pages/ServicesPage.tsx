import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { SERVICES, type NavTarget, type ServiceItem } from '../data/siteData';
import { findService, getServiceFaqs } from '../data/seoContent';
import { SERVICE_DEEP_DIVES } from '../data/serviceDetails';
import type { NavigateOptions } from '../hooks/useRouter';
import { buildWhatsAppHref } from '../utils/contact';
import { buildPath, internalLink } from '../utils/links';
import { ScrollRevealText } from '../components/ScrollRevealText';
import { TopicSceneIllustration } from '../components/TopicSceneIllustration';
import { WebsiteAnatomySection } from '../components/sections/WebsiteAnatomySection';
import { GlassButton } from '../components/ui/GlassButton';
import { TabGroup } from '../components/ui/TabGroup';

interface ServicesPageProps {
  /** Empty on the overview page */
  serviceId: string;
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void;
  reducedMotion: boolean;
}

export function ServicesPage({ serviceId, onNavigate, reducedMotion }: ServicesPageProps) {
  const service = findService(serviceId);
  return service ? (
    <ServiceDetail service={service} onNavigate={onNavigate} reducedMotion={reducedMotion} />
  ) : (
    <ServicesOverview onNavigate={onNavigate} />
  );
}

function ServicesOverview({ onNavigate }: Pick<ServicesPageProps, 'onNavigate'>) {
  return (
    <section className="pt-36 sm:pt-44 pb-12 sm:pb-20 sage-mint-gradient text-[#081A33]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.12] max-w-3xl">
          Website, SEO and digital marketing services
        </h1>
        <p className="mt-5 text-base sm:text-lg leading-[1.6] text-[#334155] max-w-2xl">
          BrightPeak is based in Bengaluru and covers everything a business needs online: a website
          that works on every phone, visibility on Google, paid ads, hosting and ongoing support.
          Start with one service or combine several. You own the domain, website and ad accounts.
        </p>

        <ul className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES.map((service) => (
            <li key={service.id}>
              <a
                {...internalLink(onNavigate, '/services', { service: service.id })}
                className="group flex h-full flex-col rounded-[22px] bg-white p-4 sm:p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B8A9]"
              >
                {service.image && (
                  <img
                    src={service.image}
                    alt=""
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] h-auto w-full rounded-2xl object-cover"
                  />
                )}
                <h2 className="mt-5 font-display text-lg font-bold leading-snug group-hover:text-teal-text transition-colors">
                  {service.title}
                </h2>
                <p className="mt-2 text-base leading-[1.6] text-[#334155]">{service.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const relatedServices: Record<string, string[]> = {
  'web-design-development': ['seo', 'domain-hosting-support'],
  'website-redesign': ['seo', 'website-maintenance'],
  'ecommerce-solutions': ['google-meta-ads', 'website-maintenance'],
  'website-maintenance': ['domain-hosting-support', 'website-redesign'],
  seo: ['website-redesign', 'google-meta-ads'],
  'google-meta-ads': ['whatsapp-lead-routing', 'ecommerce-solutions'],
  'domain-hosting-support': ['web-design-development', 'website-maintenance'],
  'whatsapp-lead-routing': ['google-meta-ads', 'web-design-development'],
};

interface ServiceDetailProps extends Omit<ServicesPageProps, 'serviceId'> {
  service: ServiceItem;
}

function ServiceDetail({ service: focusedService, onNavigate, reducedMotion }: ServiceDetailProps) {
  const [hoveredOfferingId, setActiveOfferingId] = useState<string>('');
  const detail = SERVICE_DEEP_DIVES[focusedService.id] ?? SERVICE_DEEP_DIVES['web-design-development'];
  const activeOfferingId = detail.offerings.some((o) => o.id === hoveredOfferingId)
    ? hoveredOfferingId
    : detail.offerings[0]?.id;

  return (
    <div className="pt-[88px] sage-mint-gradient text-[#081A33]">
      {/* Top Service Header & Capability Switcher */}
      <section className="pt-14 sm:pt-20 pb-12 sm:pb-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          {/* Interactive 8-Service Switcher Bar */}
          <div className="mb-10">
            <a
              {...internalLink(onNavigate, '/services')}
              className="inline-flex min-h-11 items-center gap-1.5 mb-4 text-sm font-semibold text-teal-text hover:text-[#081A33] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All services</span>
            </a>
            <TabGroup
              columnsOnPhone
              ariaLabel="BrightPeak Services"
              value={focusedService.id}
              onChange={(id) => onNavigate('/services', { service: id })}
              items={SERVICES.map((service) => ({
                value: service.id,
                label: service.title,
                href: buildPath('/services', { service: service.id }),
              }))}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <ScrollRevealText
                key={`hero-title-${focusedService.id}`}
                as="h1"
                mode="reveal"
                reducedMotion={reducedMotion}
                text={focusedService.title}
                className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] text-[#081A33]"
              />
              <p className="mt-5 text-lg sm:text-xl font-semibold leading-[1.45] text-[#081A33] max-w-2xl">
                {detail.heroTitle.replace(/\.$/, '')}
              </p>
              <p className="mt-4 text-base sm:text-lg leading-[1.6] text-[#334155] max-w-2xl">
                {detail.heroSubtitle}
              </p>
              {detail.trustNote && (
                <p className="mt-4 pt-3 text-sm font-medium text-[#081A33] max-w-2xl">
                  {detail.trustNote}
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              {focusedService.image ? (
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-[#E6EEF5] shadow-[0_14px_38px_-14px_rgba(8,26,51,0.12)]">
                    <img
                      src={focusedService.image}
                      alt={focusedService.imageDescription}
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
              ) : (
                <TopicSceneIllustration
                  topicId={focusedService.id}
                  caption={focusedService.imageDescription}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="pb-20 sm:pb-28 sage-mint-gradient">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="rounded-[28px] bg-white border border-[#D5E0EA] px-6 sm:px-12 lg:px-16 py-12 sm:py-16 lg:py-20 shadow-[0_8px_32px_rgba(8,26,51,0.03)]">
            <div className="max-w-2xl mb-12 sm:mb-16">
              <h2 className="font-display text-3xl sm:text-[2.75rem] font-bold leading-[1.08] text-[#081A33]">
                {detail.whatWeDoTitle.replace(/\.$/, '')}
              </h2>
            </div>

            <div className="divide-y divide-[#D5E0EA]">
              {detail.offerings.map((offering) => {
                const isHighlighted = activeOfferingId === offering.id;
                return (
                  <div
                    key={offering.id}
                    onMouseEnter={() => setActiveOfferingId(offering.id)}
                    onFocus={() => setActiveOfferingId(offering.id)}
                    className={`group relative py-9 sm:py-11 transition-all duration-200 ${
                      isHighlighted
                        ? 'pl-5 sm:pl-7 border-l-[3px] border-l-[#00B8A9] bg-[#E6EEF5]'
                        : 'pl-0 sm:pl-2 border-l-[3px] border-l-transparent hover:pl-5 sm:hover:pl-7 hover:border-l-[#00B8A9]'
                    }`}
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
                      <div className="lg:col-span-5">
                        <h3 className="font-display text-xl sm:text-[1.6rem] font-bold text-[#081A33]">
                          {offering.title}
                        </h3>
                        <p className="mt-3 text-base leading-[1.6] text-[#334155]">
                          {offering.description}
                        </p>
                      </div>

                      <div className="lg:col-span-7">
                        <p className="text-xs font-semibold text-[#081A33] mb-3.5">
                          Includes:
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          {offering.includes.map((chip) => (
                            <span
                              key={chip}
                              className="inline-flex items-center px-3.5 py-2 rounded-lg border border-[#D5E0EA] bg-white text-[13px] font-medium text-[#081A33] group-hover:border-[#00B8A9]/60 transition-colors"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Website Blueprint Narrative (Shown on Website Design & Development) */}
      {focusedService.id === 'web-design-development' && (
        <WebsiteAnatomySection onNavigate={onNavigate} reducedMotion={reducedMotion} />
      )}

      {/* What Makes It Work */}
      <section className="py-20 sm:py-28 sage-mint-gradient text-[#081A33]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-14">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl sm:text-[2.75rem] font-bold leading-[1.08] text-[#081A33]">
                {detail.pillarsTitle.replace(/\.$/, '')}
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pb-2">
              <p className="text-base sm:text-lg leading-[1.6] text-[#334155]">
                {detail.pillarsSubtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {detail.pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="rounded-2xl border border-[#D5E0EA] bg-white hover:border-[#00B8A9] p-7 sm:p-8 shadow-[0_6px_24px_rgba(8,26,51,0.03)] transition-colors duration-200"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#E6EEF5] text-[#00B8A9] mb-6"
                >
                  <Check className="w-4 h-4" strokeWidth={2.2} />
                </span>
                <h3 className="font-display text-lg sm:text-[1.25rem] font-bold text-[#081A33]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-base leading-[1.6] text-[#334155]">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="py-20 sm:py-28 sage-mint-gradient">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-16">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl sm:text-[2.75rem] font-bold leading-[1.08] text-[#081A33]">
                {detail.approachTitle.replace(/\.$/, '')}
              </h2>
            </div>

            <div className="lg:col-span-5 lg:pb-1">
              <p className="text-base sm:text-lg leading-[1.6] text-[#334155]">
                {detail.approachIntro}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-7">
            {detail.approachSteps.map((item) => (
              <div key={item.step} className="rounded-2xl bg-white border border-[#D5E0EA] p-6">
                <h3 className="font-display text-lg sm:text-[1.2rem] font-bold text-[#081A33]">
                  {item.title}
                </h3>
                <p className="mt-3 text-base leading-[1.6] text-[#334155]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Closing Purpose Statement + CTA Strip */}
          <div className="mt-14 pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <p className="text-[15px] sm:text-base font-medium text-[#081A33]">
              {detail.approachClosing}
            </p>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <GlassButton
                tone="orange"
                onClick={() => onNavigate('#quick-inquiry', { service: focusedService.title })}
              >
                <span>Get a Free Audit</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/glass:translate-x-0.5" />
              </GlassButton>
              <GlassButton
                as="a"
                tone="whatsapp"
                href={buildWhatsAppHref(
                  `Hello BrightPeak, I would like to discuss ${focusedService.title} for our business.`
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 text-white" />
              </GlassButton>
            </div>
          </div>
        </div>
      </section>

      {/* Common questions, also published as FAQ structured data */}
      <section aria-labelledby="service-faq-heading" className="pb-20 sm:pb-28 sage-mint-gradient">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <h2
            id="service-faq-heading"
            className="font-display text-3xl sm:text-[2.75rem] font-bold leading-[1.08] text-[#081A33]"
          >
            Common questions
          </h2>
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
            {getServiceFaqs(focusedService).map((faq) => (
              <div key={faq.id}>
                <h3 className="font-display text-lg font-bold text-[#081A33]">{faq.question}</h3>
                <p className="mt-3 text-base leading-[1.6] text-[#334155]">{faq.answer}</p>
              </div>
            ))}
          </div>
          <nav aria-label="Related services" className="mt-14">
            <h2 className="font-display text-2xl font-bold">Related services</h2>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              {SERVICES.filter(item => relatedServices[focusedService.id]?.includes(item.id)).map(item => (
                <a key={item.id} {...internalLink(onNavigate, '/services', { service: item.id })}
                  className="font-semibold text-teal-text underline underline-offset-4">
                  {item.title}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </section>
    </div>
  );
}
