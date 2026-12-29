import { WebsiteAssessment } from '../components/WebsiteAssessment';

const CHECKED_AREAS = [
  {
    title: 'Google and AI search',
    text: 'Titles, descriptions, headings, image descriptions, business details and your sitemap.',
  },
  {
    title: 'Phones',
    text: 'Whether the page is set up for small screens and lets people zoom in.',
  },
  {
    title: 'Speed',
    text: 'How quickly the server answers, compression, and the number of scripts and images.',
  },
  {
    title: 'Security and trust',
    text: 'A secure connection on every visit, safe files, and a privacy policy link.',
  },
  {
    title: 'Enquiries',
    text: 'Tap-to-call, a way to contact you, and how your link looks when it is shared.',
  },
  {
    title: 'In the full audit',
    text: 'Our team looks at design, speed on phones, Google visibility and how visitors become leads.',
  },
];

export function WebsiteAuditPage({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="text-[#081A33]">
      <section className="pt-32 sm:pt-36 pb-12 sm:pb-16">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <WebsiteAssessment headingLevel={1} reducedMotion={reducedMotion} />
        </div>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">What we check</h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {CHECKED_AREAS.map((area) => (
              <div key={area.title}>
                <h3 className="font-display text-lg font-bold">{area.title}</h3>
                <p className="mt-2 text-base leading-[1.6] text-[#334155]">{area.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
