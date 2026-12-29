import { BRAND, FAQS, INDUSTRIES, PROCESS_PHASES, SERVICES } from '../data/siteData.ts';

/** Text summaries for AI assistants. Used by server.ts and by the production build. */
const INTRO =
  'BrightPeak is a web design and digital marketing agency in Bengaluru, India. It builds mobile-first websites and online stores, runs SEO and Google and Meta ad campaigns, and manages domains, hosting and ongoing support. Clients own their domain, website files and ad accounts.';

export function buildLlmsTxt(baseUrl: string): string {
  return [
    `# ${BRAND.fullTitle}`,
    '',
    `> ${INTRO}`,
    '',
    '## Main pages',
    `- [Home](${baseUrl}/): Services, process, industries and common questions`,
    `- [Services](${baseUrl}/services): All ${SERVICES.length} services`,
    `- [Industries](${baseUrl}/industries): How the work is adapted for ${INDUSTRIES.length} industries`,
    `- [Work](${baseUrl}/work): Capability previews (illustrations of scope, not client case studies)`,
    `- [About](${baseUrl}/about): How BrightPeak works`,
    `- [Free website audit](${baseUrl}/free-website-audit): Instant check of any website, with the option to request a full audit`,
    `- [Book a call](${baseUrl}/book-a-call): Free 20-minute strategy call`,
    `- [Privacy](${baseUrl}/privacy): Data and cookie policy`,
    `- [Terms](${baseUrl}/terms): Terms of service`,
    '',
    '## Services',
    ...SERVICES.map((s) => `- [${s.title}](${baseUrl}/services/${s.id}): ${s.summary}`),
    '',
    '## Industries',
    ...INDUSTRIES.map((i) => `- [${i.name.trim()}](${baseUrl}/industries/${i.id}): ${i.covers ?? i.overview}`),
    '',
    '## Contact',
    `- Phone and WhatsApp: ${BRAND.phoneDisplay}`,
    `- Email: ${BRAND.email}`,
    `- Address: ${BRAND.address}, India`,
    '',
    '## Optional',
    `- [Full reference](${baseUrl}/llms-full.txt): Deliverables, timelines, process and FAQs in one file`,
    '',
  ].join('\n');
}

export function buildLlmsFullTxt(baseUrl: string): string {
  return [
    `# ${BRAND.fullTitle}: full reference`,
    '',
    `> ${INTRO}`,
    '',
    '## Services',
    ...SERVICES.flatMap((s) => [
      `### ${s.title}`,
      `URL: ${baseUrl}/services/${s.id}`,
      s.description,
      `Who it is for: ${s.expandedDetails.whoItIsFor}`,
      `Timeline: ${s.expandedDetails.timeline}`,
      'Deliverables:',
      ...s.deliverables.map((d) => `- ${d}`),
      '',
    ]),
    '## Website process',
    ...PROCESS_PHASES.map((p) => `- ${p.title}: ${p.summary}`),
    '',
    '## Industries',
    ...INDUSTRIES.flatMap((i) => [
      `### ${i.name.trim()}`,
      `URL: ${baseUrl}/industries/${i.id}`,
      `Challenge: ${i.challenge}`,
      `Approach: ${i.solution}`,
      '',
    ]),
    '## Frequently asked questions',
    ...FAQS.flatMap((f) => [`### ${f.question}`, f.answer, '']),
    '## Contact',
    `- Phone and WhatsApp: ${BRAND.phoneDisplay}`,
    `- Email: ${BRAND.email}`,
    `- Address: ${BRAND.address}, India`,
    '',
  ].join('\n');
}
