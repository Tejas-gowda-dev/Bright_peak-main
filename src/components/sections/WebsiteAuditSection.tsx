import { WebsiteAssessment } from '../WebsiteAssessment';

export function WebsiteAuditSection({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <section
      id="website-audit"
      aria-labelledby="website-audit-heading"
      className="py-16 sm:py-24 px-5 sm:px-8"
    >
      <div className="max-w-[1160px] mx-auto">
        <WebsiteAssessment
          headingLevel={2}
          headingId="website-audit-heading"
          reducedMotion={reducedMotion}
        />
      </div>
    </section>
  );
}
