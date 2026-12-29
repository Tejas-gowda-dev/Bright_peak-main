import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, Check, Mail } from 'lucide-react';
import type {
  AssessmentArea,
  AssessmentCheck,
  AssessmentResponse,
  AssessmentResult,
} from '../../api/assess';
import { BRAND } from '../data/siteData';
import { buildWhatsAppHref } from '../utils/contact';
import { cn } from '../lib/utils';
import { WhatsAppGlyph } from './QuickWhatsAppQuiz';
import { GlassButton } from './ui/GlassButton';

const AREA_LABELS: Record<AssessmentArea, string> = {
  search: 'Google and AI search',
  mobile: 'Phones',
  speed: 'Speed',
  trust: 'Security and trust',
  enquiries: 'Enquiries',
};
const AREAS = Object.keys(AREA_LABELS) as AssessmentArea[];

const REQUEST_TIMEOUT_MS = 25_000;
const MAX_FINDINGS_IN_MESSAGE = 6;
const GENERIC_ERROR =
  'We could not run the check just now. Please try again, or ask us for the full audit instead.';

type Phase =
  | { name: 'idle' }
  | { name: 'checking' }
  | { name: 'failed'; error: string; address: string }
  | { name: 'done'; result: AssessmentResult };

function buildAuditMessage(address: string, checks: AssessmentCheck[] = []): string {
  const toFix = checks.filter((c) => c.status === 'improve');
  const lines = ['Hi BrightPeak! I would like a free full audit of my website.', `Website: ${address}`];
  if (toFix.length > 0) {
    lines.push('Your instant check found:', ...toFix.slice(0, MAX_FINDINGS_IN_MESSAGE).map((c) => `• ${c.title}`));
    if (toFix.length > MAX_FINDINGS_IN_MESSAGE) {
      lines.push(`• and ${toFix.length - MAX_FINDINGS_IN_MESSAGE} more`);
    }
  }
  return lines.join('\n');
}

function AuditRequestButtons({ message }: { message: string }) {
  const mailHref = `mailto:${BRAND.email}?subject=${encodeURIComponent('Free website audit')}&body=${encodeURIComponent(message)}`;
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <GlassButton
        as="a"
        tone="whatsapp"
        size="lg"
        href={buildWhatsAppHref(message)}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 sm:px-6"
      >
        <WhatsAppGlyph className="w-4 h-4 shrink-0" />
        <span>Request on WhatsApp</span>
      </GlassButton>
      <GlassButton as="a" tone="light" size="lg" href={mailHref}>
        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Request by email</span>
      </GlassButton>
    </div>
  );
}

interface WebsiteAssessmentProps {
  /** 1 when this card is the main content of the page, 2 when it is a section of one */
  headingLevel: 1 | 2;
  headingId?: string;
  reducedMotion: boolean;
}

export function WebsiteAssessment({ headingLevel, headingId, reducedMotion }: WebsiteAssessmentProps) {
  const id = useId();
  const [address, setAddress] = useState('');
  const [phase, setPhase] = useState<Phase>({ name: 'idle' });
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  // Take keyboard and screen reader users to the outcome
  useEffect(() => {
    if (phase.name === 'done') {
      resultHeadingRef.current?.focus({ preventScroll: true });
      resultHeadingRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    } else if (phase.name === 'failed') {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [phase, reducedMotion]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entered = address.trim();
    if (!entered || phase.name === 'checking') return;

    const controller = new AbortController();
    requestRef.current = controller;
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    setPhase({ name: 'checking' });
    let next: Phase;
    try {
      const response = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: entered }),
        signal: controller.signal,
      });
      const data = (await response.json()) as AssessmentResponse;
      next = data.ok
        ? { name: 'done', result: data }
        : { name: 'failed', error: data.error, address: entered };
    } catch {
      next = { name: 'failed', error: GENERIC_ERROR, address: entered };
    } finally {
      window.clearTimeout(timer);
    }
    setPhase(next);
  };

  const isChecking = phase.name === 'checking';
  const error = phase.name === 'failed' ? phase : null;
  const Title = `h${headingLevel}` as 'h1' | 'h2';

  return (
    <div className="text-[#081A33]">
      <div className="mx-auto max-w-[760px] rounded-[28px] border border-[#D5E0EA] bg-white p-5 sm:p-8">
        <Title id={headingId} className="font-display text-2xl sm:text-[28px] font-bold leading-[1.25]">
          How Good Is Your Business Website?
        </Title>
        <p className="mt-3 text-base sm:text-lg leading-[1.6] text-[#334155]">
          Request a free assessment of your website&apos;s design, mobile usability, SEO and
          lead-generation opportunities.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5">
          <label htmlFor={`${id}-url`} className="block text-base font-medium text-[#334155]">
            Enter your website URL
          </label>
          <input
            ref={inputRef}
            id={`${id}-url`}
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            maxLength={300}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="https://yourbusiness.com"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
            className={cn(
              'mt-3 min-h-[52px] w-full rounded-full border bg-white px-5 text-base text-[#081A33] placeholder:text-[#64748B] focus:outline-none focus:ring-2',
              error
                ? 'border-[#C0392B] focus:ring-[#C0392B]/20'
                : 'border-[#D5E0EA] focus:border-[#00B8A9] focus:ring-[#00B8A9]/25'
            )}
          />
          <GlassButton
            type="submit"
            tone="orange"
            size="lg"
            disabled={!address.trim()}
            aria-disabled={isChecking}
            className="mt-3 w-full disabled:opacity-100 disabled:bg-[#E6EEF5]! disabled:text-[#64748B]! disabled:shadow-none!"
          >
            <span>{isChecking ? 'Analyzing Your Website' : 'Analyze My Website'}</span>
          </GlassButton>

          {error ? (
            <p
              id={`${id}-error`}
              role="alert"
              className="mt-4 flex items-start gap-2 text-sm font-medium text-[#B42318]"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error.error}</span>
            </p>
          ) : (
            <p id={`${id}-hint`} role="status" className="mt-4 text-sm leading-[1.6] text-[#334155]">
              {isChecking
                ? 'Opening your page and running the checks. This can take up to 15 seconds.'
                : 'Free, no sign-up, and we do not save your address.'}
            </p>
          )}
        </form>

        {error && (
          <div className="mt-6">
            <p className="mb-4 text-base leading-[1.6] text-[#334155]">
              You can still ask our team to look at your website for free.
            </p>
            <AuditRequestButtons message={buildAuditMessage(error.address)} />
          </div>
        )}
      </div>

      {phase.name === 'done' && (
        <AssessmentReport
          result={phase.result}
          headingLevel={headingLevel === 1 ? 2 : 3}
          headingRef={resultHeadingRef}
        />
      )}
    </div>
  );
}

interface AssessmentReportProps {
  result: AssessmentResult;
  headingLevel: 2 | 3;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}

function AssessmentReport({ result, headingLevel, headingRef }: AssessmentReportProps) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3';
  const SubHeading = `h${headingLevel + 1}` as 'h3' | 'h4';
  const AreaHeading = `h${headingLevel + 2}` as 'h4' | 'h5';
  const { checks } = result;
  const passed = checks.filter((c) => c.status === 'pass');
  const toFix = checks.filter((c) => c.status === 'improve');
  const unknown = checks.filter((c) => c.status === 'unknown');
  const { hostname } = new URL(result.url);

  return (
    <div className="mt-6 rounded-[28px] border border-[#D5E0EA] bg-white p-5 sm:p-10">
      <Heading
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-28 font-display text-2xl sm:text-3xl font-bold leading-[1.2] text-[#081A33] [overflow-wrap:anywhere] focus:outline-none"
      >
        {hostname} passed {passed.length} of {passed.length + toFix.length} checks
      </Heading>
      <p className="mt-3 max-w-2xl text-base leading-[1.6] text-[#334155]">
        This is a quick look at the code of one page. It does not measure your Google rankings or
        how fast the page feels on a real phone. The full audit covers those.
      </p>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-7">
          <SubHeading className="font-display text-xl font-bold text-[#081A33]">
            {toFix.length > 0 ? 'What to improve' : 'Nothing to fix in this check'}
          </SubHeading>
          {AREAS.map((area) => {
            const items = toFix.filter((c) => c.area === area);
            if (items.length === 0) return null;
            return (
              <div key={area} className="mt-7">
                <AreaHeading className="font-display text-lg font-bold text-[#081A33]">{AREA_LABELS[area]}</AreaHeading>
                <ul className="mt-3 space-y-5">
                  {items.map((check) => (
                    <li key={check.id}>
                      <p className="text-base font-semibold leading-snug text-[#081A33]">{check.title}</p>
                      <p className="mt-1 text-base leading-[1.6] text-[#334155]">{check.advice}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          {passed.length > 0 && (
            <>
              <SubHeading className="font-display text-xl font-bold text-[#081A33]">
                What already works
              </SubHeading>
              <ul className="mt-6 space-y-3">
                {passed.map((check) => (
                  <li key={check.id} className="flex items-start gap-2.5 text-base leading-snug text-[#334155]">
                    <Check className="w-4 h-4 mt-1 shrink-0 text-[#00B8A9]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{check.title}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {unknown.length > 0 && (
            <p className="mt-6 text-sm leading-[1.6] text-[#334155]">
              We could not check {unknown.length} {unknown.length === 1 ? 'item' : 'items'} automatically,
              so {unknown.length === 1 ? 'it is' : 'they are'} not counted above. Our team can check by hand.
            </p>
          )}
        </div>
      </div>

      <div className="mt-12 rounded-[24px] bg-[#E6EEF5] p-4 min-[390px]:p-6 sm:p-8">
        <SubHeading className="font-display text-xl sm:text-2xl font-bold text-[#081A33]">
          Get the full audit for free
        </SubHeading>
        <p className="mt-2 mb-6 max-w-2xl text-base leading-[1.6] text-[#334155]">
          Our team will look at your website by hand and tell you what to fix first. Your web address
          and these findings are already in the message, so you only need to press send.
        </p>
        <AuditRequestButtons message={buildAuditMessage(result.url, checks)} />
      </div>
    </div>
  );
}
