import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';
import { INDUSTRIES, type IndustryItem, type NavTarget } from '../data/siteData';
import { findIndustry, getIndustryHeading } from '../data/seoContent';
import type { NavigateOptions } from '../hooks/useRouter';
import { AnimatedIcon3D } from '../components/AnimatedIcon3D';
import { TopicSceneIllustration } from '../components/TopicSceneIllustration';
import { INDUSTRY_ICONS } from '../components/sections/IndustriesSection';
import { GlassButton } from '../components/ui/GlassButton';
import { cn } from '../lib/utils';
import { internalLink } from '../utils/links';

interface IndustriesPageProps {
  /** Empty on the overview page */
  industryId: string;
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void;
  reducedMotion: boolean;
}

export function IndustriesPage({ industryId, onNavigate, reducedMotion }: IndustriesPageProps) {
  const industry = findIndustry(industryId);

  return (
    <div className="pt-[92px] sage-mint-gradient text-[#081A33]">
      <section className="pt-12 sm:pt-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            {industry && (
              <a
                {...internalLink(onNavigate, '/industries')}
                className="inline-flex min-h-11 items-center gap-1.5 mb-3 text-sm font-semibold text-[#00B8A9] hover:text-[#081A33] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>All industries</span>
              </a>
            )}
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.15]">
              {industry
                ? getIndustryHeading(industry)
                : 'Tailored Websites & Digital Growth for Your Industry'}
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-[1.6] text-[#334155] max-w-3xl">
              {industry
                ? (industry.covers ?? industry.overview)
                : 'Every industry wins customers differently. A real estate buyer looks for project clarity and location trust; a clinic patient wants fast appointment booking; a retail shopper expects effortless checkout. At Brightpeak, we build custom websites, SEO, and ad campaigns engineered specifically around how your customers search, trust, and buy.'}
            </p>
          </div>
        </div>
      </section>

      {industry && (
        <IndustryDetail industry={industry} onNavigate={onNavigate} reducedMotion={reducedMotion} />
      )}

      <section
        aria-labelledby="industry-list-heading"
        className={industry ? 'pb-12 sm:pb-20' : 'py-12 sm:py-16'}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <h2
            id="industry-list-heading"
            className={industry ? 'font-display text-2xl sm:text-3xl font-bold' : 'sr-only'}
          >
            {industry ? 'Other industries we serve' : 'Industries we serve'}
          </h2>
          <ul
            className={cn(
              'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4',
              industry && 'mt-8'
            )}
          >
            {INDUSTRIES.filter((ind) => ind.id !== industry?.id).map((ind) => {
              const IconComp = INDUSTRY_ICONS[ind.id] ?? Briefcase;
              return (
                <li key={ind.id}>
                  <a
                    {...internalLink(onNavigate, '/industries', { industry: ind.id })}
                    className="group flex h-full items-start gap-4 rounded-2xl bg-white p-4 sm:p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B8A9]"
                  >
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl shrink-0 bg-[#E6EEF5] text-[#00B8A9]">
                      <IconComp className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-semibold leading-snug group-hover:text-[#00B8A9] transition-colors">
                        {ind.name}
                      </span>
                      {!industry && (
                        <span className="mt-1.5 block text-base leading-[1.6] text-[#334155]">
                          {ind.headline}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

interface IndustryDetailProps extends Omit<IndustriesPageProps, 'industryId'> {
  industry: IndustryItem;
}

function IndustryDetail({ industry: activeIndustry, onNavigate, reducedMotion }: IndustryDetailProps) {
  const ActiveIcon = INDUSTRY_ICONS[activeIndustry.id] ?? Briefcase;

  return (
      <section className="py-12 sm:py-20 sage-mint-gradient">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="rounded-[24px] sm:rounded-[28px] bg-white border border-[#D5E0EA] shadow-[0_18px_46px_-14px_rgba(8,26,51,0.08)] p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Challenge, Solution & Deliverables */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <AnimatedIcon3D
                    icon={ActiveIcon}
                    theme="teal"
                    size="md"
                    reducedMotion={reducedMotion}
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-xl sm:text-3xl font-bold text-[#081A33] leading-snug">
                      {activeIndustry.headline.replace(/\.$/, '')}
                    </h2>
                  </div>
                </div>

                <div className="rounded-xl bg-[#E6EEF5] px-3.5 py-2.5 flex items-center gap-2.5 self-start sm:self-auto shrink-0">
                  <TrendingUp className="w-4 h-4 text-[#00B8A9] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#334155]">{activeIndustry.liveMetricLabel}</p>
                    <p className="text-xs sm:text-sm font-semibold text-[#081A33] tabular-nums">
                      {activeIndustry.liveMetricValue}
                    </p>
                  </div>
                </div>
              </div>

              {/* Challenge & How Brightpeak Helps Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F4F8FB] p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#081A33] mb-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#00B8A9] shrink-0" />
                    <h3>The Challenge</h3>
                  </div>
                  <p className="text-base leading-[1.6] text-[#334155]">
                    {activeIndustry.challenge}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#E6EEF5] p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#00B8A9] mb-2.5">
                    <Lightbulb className="w-4 h-4 text-[#00B8A9] shrink-0" />
                    <h3>How Brightpeak Helps</h3>
                  </div>
                  <p className="text-base leading-[1.6] text-[#081A33] font-medium">
                    {activeIndustry.solution}
                  </p>
                </div>
              </div>

              {/* What We Deliver */}
              <div className="pt-2">
                <h3 className="text-sm font-bold text-[#081A33] mb-3">What We Deliver</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-[15px] text-[#081A33]">
                  {activeIndustry.solutions.map((deliverable) => (
                    <li
                      key={deliverable}
                      className="rounded-xl bg-[#F4F8FB] px-4 py-3 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#00B8A9] shrink-0 mt-0.5" />
                      <span className="leading-snug font-medium">{deliverable}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {activeIndustry.note && (
                <p className="text-base leading-[1.6] text-[#334155] pt-3">
                  {activeIndustry.note}
                </p>
              )}
            </div>

            {/* Right Column: Visual Preview + Direct Audit CTA */}
            <div className="lg:col-span-5 lg:pl-6 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#334155] mb-3">
                  Industry website and funnel preview
                </p>
                {activeIndustry.image ? (
                  <figure>
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-[#E6EEF5]">
                      <img
                        src={activeIndustry.image}
                        alt={activeIndustry.imageDescription || activeIndustry.name}
                        decoding="async"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <figcaption className="mt-2.5 text-center text-xs text-[#334155]">
                      {activeIndustry.typicalStack}
                    </figcaption>
                  </figure>
                ) : (
                  <TopicSceneIllustration
                    topicId={activeIndustry.id}
                    caption={activeIndustry.typicalStack}
                  />
                )}
              </div>

              <div className="rounded-2xl bg-[#E6EEF5] p-5 sm:p-6 space-y-4">
                <div>
                  <p className="text-base font-semibold text-[#081A33]">
                    Want this system built for your {activeIndustry.name} business?
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#334155] leading-relaxed">
                    Get a custom wireframe and growth audit showing how we can increase your{' '}
                    {activeIndustry.liveMetricLabel.toLowerCase()}.
                  </p>
                </div>

                <GlassButton
                  tone="orange"
                  size="lg"
                  onClick={() => onNavigate('#quick-inquiry')}
                  className="w-full"
                >
                  <span>Get a Free Audit</span>
                  <ArrowRight className="w-4 h-4" />
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
