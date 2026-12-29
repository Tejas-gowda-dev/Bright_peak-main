import { Layers, MessageCircle, ShieldCheck, Zap } from 'lucide-react';

const TRUST_PILLARS = [
  {
    icon: Layers,
    title: 'End-to-End Execution',
    description:
      'Design, development, SEO, ads, and hosting managed by one dedicated team.',
  },
  {
    icon: Zap,
    title: 'Built for Speed & Mobile',
    description:
      'Engineered to load quickly and convert visitors on phones, tablets, and desktops.',
  },
  {
    icon: ShieldCheck,
    title: 'Full Client Ownership',
    description:
      'Your domain, website files, and ad accounts remain completely in your name.',
  },
  {
    icon: MessageCircle,
    title: 'Direct Lead Focus',
    description:
      'Integrated WhatsApp, click-to-call, and smart inquiry forms built to capture real leads.',
  },
];

export function TrustStripSection() {
  return (
    <section
      id="trust-pillars"
      aria-label="Why businesses choose Brightpeak"
      className="bg-[#F4F8FB] text-[#081A33] py-10 sm:py-14"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-[22px] bg-white p-5 sm:p-6 xl:p-5 shadow-[0_14px_38px_-18px_rgba(8,26,51,0.14)]"
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className="w-[22px] h-[22px] shrink-0 text-[#00B8A9]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-base sm:text-[17px] xl:text-base font-bold leading-snug text-[#081A33]">
                    {pillar.title}
                  </h2>
                </div>
                <p className="mt-3 text-base leading-[1.6] text-[#334155]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
