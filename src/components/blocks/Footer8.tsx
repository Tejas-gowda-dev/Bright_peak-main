import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, MapPin, Phone } from "lucide-react";
import { BRAND, type NavTarget } from "../../data/siteData";
import type { NavigateOptions } from "../../hooks/useRouter";
import { getActiveWhatsAppNumber } from "../../utils/contact";
import { internalLink } from "../../utils/links";
import { WhatsAppGlyph } from "../QuickWhatsAppQuiz";

export interface Footer8Props {
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void;
  onScrollTop: () => void;
  onOpenCookieSettings: () => void;
  reducedMotion: boolean;
}

type CopyStatus = "idle" | "copied" | "failed";

const COPY_LABELS: Record<CopyStatus, string> = {
  idle: "Copy email",
  copied: "Copied",
  failed: "Could not copy",
};

const PAGE_LINKS: { label: string; to: NavTarget }[] = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Industries", to: "/industries" },
  { label: "Work", to: "/work" },
  { label: "About", to: "/about" },
  { label: "Free Website Audit", to: "/free-website-audit" },
  { label: "Book a Call", to: "/book-a-call" },
];

const LEGAL_LINKS: { label: string; to: NavTarget }[] = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
];

const SERVICE_LINKS: { label: string; serviceId: string }[] = [
  { label: "Website Design & Development", serviceId: "web-design-development" },
  { label: "Website Redesign", serviceId: "website-redesign" },
  { label: "E-Commerce Solutions", serviceId: "ecommerce-solutions" },
  { label: "Website Maintenance", serviceId: "website-maintenance" },
  { label: "Search Engine Optimization (SEO)", serviceId: "seo" },
  { label: "Google Ads & Meta Ads", serviceId: "google-meta-ads" },
  { label: "Domain, Hosting & Support", serviceId: "domain-hosting-support" },
  { label: "WhatsApp & Lead Routing", serviceId: "whatsapp-lead-routing" },
];

const FOCUS_CLASS =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B8A9]";
const LINK_CLASS = `inline-flex min-h-10 items-center py-1 text-[15px] text-[#CBD5E1] hover:text-[#00B8A9] transition-colors ${FOCUS_CLASS}`;
const HEADING_CLASS = "text-lg font-bold text-white mb-3";

export function Footer8({
  onNavigate,
  onScrollTop,
  onOpenCookieSettings,
}: Footer8Props) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const resetTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimerRef.current), []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
    window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => setCopyStatus("idle"), 2200);
  };

  const CopyIcon = copyStatus === "copied" ? Check : Copy;

  return (
    <footer className="bg-[#081A33] text-white pt-16 sm:pt-24 pb-32 overflow-hidden">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Email call to action */}
        <div className="flex flex-col items-start gap-5 sm:gap-6">
          <div className="flex max-w-full items-center gap-3 sm:gap-6">
            <h2 className="min-w-0 font-display text-[clamp(1rem,5.3vw,4.5rem)] font-bold leading-tight whitespace-nowrap">
              <a
                href={`mailto:${BRAND.email}`}
                className={`hover:text-[#00B8A9] transition-colors ${FOCUS_CLASS}`}
              >
                {BRAND.email}
              </a>
            </h2>
            <a
              href={`mailto:${BRAND.email}`}
              aria-label={`Send an email to ${BRAND.email}`}
              className="inline-flex h-11 w-11 sm:h-16 sm:w-16 lg:h-20 lg:w-20 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#00B8A9] text-[#081A33] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <ArrowUpRight
                className="h-5 w-5 sm:h-8 sm:w-8 lg:h-10 lg:w-10"
                aria-hidden="true"
              />
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className={`inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-[#00B8A9] hover:text-white transition-colors cursor-pointer ${FOCUS_CLASS}`}
          >
            <CopyIcon className="h-4 w-4" aria-hidden="true" />
            <span aria-live="polite">{COPY_LABELS[copyStatus]}</span>
          </button>
        </div>

        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-12 md:gap-16">
          <nav aria-label="Footer navigation">
            <h3 className={HEADING_CLASS}>Navigation</h3>
            <div className="grid grid-cols-1 min-[480px]:grid-cols-[2fr_3fr] gap-x-8 gap-y-6">
              <ul>
                {PAGE_LINKS.map((item) => (
                  <li key={item.to}>
                    <a
                      {...internalLink(onNavigate, item.to)}
                      className={`${LINK_CLASS} font-semibold`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <ul>
                {SERVICE_LINKS.map((item) => (
                  <li key={item.serviceId}>
                    <a
                      {...internalLink(onNavigate, "/services", { service: item.serviceId })}
                      className={LINK_CLASS}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div>
            <h3 className={HEADING_CLASS}>Contact</h3>
            <ul>
              <li>
                <a href={BRAND.phoneHref} className={`${LINK_CLASS} gap-2.5`}>
                  <Phone className="w-4 h-4 text-[#00B8A9] shrink-0" aria-hidden="true" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${getActiveWhatsAppNumber()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${LINK_CLASS} gap-2.5`}
                >
                  <WhatsAppGlyph className="w-4 h-4 text-[#00B8A9] shrink-0" />
                  <span>WhatsApp Support</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 py-2 text-base leading-[1.6] text-[#CBD5E1]">
                <MapPin className="w-4 h-4 text-[#00B8A9] shrink-0 mt-1" aria-hidden="true" />
                <span>{BRAND.address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal links */}
        <div className="mt-14 sm:mt-20 flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm text-[#CBD5E1]">
          <p>© 2026 Brightpeak (Brightpeak.co.in). All rights reserved</p>
          <div className="flex flex-wrap items-center gap-x-6">
            {LEGAL_LINKS.map(({ label, to }) => (
              <a
                key={to}
                {...internalLink(onNavigate, to)}
                className={`inline-flex min-h-10 items-center hover:text-[#00B8A9] transition-colors ${FOCUS_CLASS}`}
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className={`inline-flex min-h-10 items-center hover:text-[#00B8A9] transition-colors cursor-pointer ${FOCUS_CLASS}`}
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>

      {/* Full-width logo. The offsets crop the blank margin built into the image file. */}
      <a
        {...internalLink((to) => {
          onNavigate(to);
          onScrollTop();
        }, "/")}
        aria-label={`${BRAND.name} home`}
        className="mt-12 sm:mt-16 mx-3 sm:mx-5 block aspect-[2043/443] overflow-hidden focus-visible:outline-2 focus-visible:outline-[#00B8A9]"
      >
        <img
          src="/BrightPeak-light.webp"
          alt=""
          width={2146}
          height={733}
          loading="lazy"
          className="block h-auto w-[105.04%] max-w-none -ml-[2.69%] -mt-[7.93%]"
        />
      </a>
    </footer>
  );
}
