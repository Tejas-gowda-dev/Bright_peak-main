import type { ReactNode } from 'react';
import { BRAND, type NavTarget } from '../data/siteData';
import { internalLink } from '../utils/links';

interface TermsPageProps {
  onNavigate: (to: NavTarget) => void;
}

const LINK_CLASS = 'text-[#081A33] underline underline-offset-4 hover:text-teal-text';

export function TermsPage({ onNavigate }: TermsPageProps) {
  const emailLink = (
    <a href={`mailto:${BRAND.email}`} className={LINK_CLASS}>
      {BRAND.email}
    </a>
  );

  const sections: { title: string; body: ReactNode[] }[] = [
    {
      title: 'About these terms',
      body: [
        'These terms apply when you use brightpeak.co.in or hire BrightPeak for a service. If you do not agree with them, please do not use the website or our services.',
        'Each project also has a written proposal or quote. If it says something different from this page, the proposal or quote applies.',
      ],
    },
    {
      title: 'Quotes and scope',
      body: [
        'Your proposal or quote lists the work, price and expected timeline. Work that is not listed there is extra, and we agree its price with you in writing before we start it.',
        'Timelines on this website are typical estimates. Actual dates depend on the project and on how quickly we receive your content, access and feedback.',
      ],
    },
    {
      title: 'Payments, cancellations and refunds',
      body: [
        'The amounts, payment dates, taxes, and any cancellation or refund terms are set out in your proposal or quote. Please check them before you approve it.',
        'Costs charged by other companies, such as domain registration, hosting, paid plugins, payment gateway fees and advertising spend, are separate from our fees unless your quote says they are included.',
      ],
    },
    {
      title: 'What we need from you',
      body: [
        'Please give us accurate information, timely feedback and the access we need to do the work. You confirm that you have the right to use any text, images, logos and other material you send us.',
      ],
    },
    {
      title: 'Ownership',
      body: [
        'Your domain name, website files, and Google and Meta ad accounts belong to your business, including when we manage them for you.',
        'Fonts, stock images, plugins and open-source software made by others stay under their own licences.',
      ],
    },
    {
      title: 'Results and other companies’ services',
      body: [
        'We cannot guarantee a specific Google ranking, number of leads, amount of sales or advertising result. These depend on factors outside our control, including search engines, ad platforms, competitors and your market.',
        'Hosting providers, Google, Meta, WhatsApp and payment gateways run their own services under their own terms. We are not responsible for their outages, price changes or decisions about your accounts.',
      ],
    },
    {
      title: 'Free website audit',
      body: [
        'The audit is an automated check for general guidance and can miss problems. Only check websites that you own or have permission to check, and do not use the tool to overload or attack a website.',
      ],
    },
    {
      title: 'Using this website',
      body: [
        'The text, design, logo and images on this website belong to BrightPeak or their owners. Please do not copy them for business use without written permission.',
        'We work to keep the website accurate and available, but we cannot promise that it will always be free of errors or interruptions.',
      ],
    },
    {
      title: 'Liability',
      body: [
        'As far as the law allows, BrightPeak is not liable for indirect losses such as lost profit, lost data or lost business. Nothing in these terms removes rights that the law does not allow to be removed.',
      ],
    },
    {
      title: 'Privacy',
      body: [
        <>
          Our{' '}
          <a {...internalLink(onNavigate, '/privacy')} className={LINK_CLASS}>
            Privacy Policy
          </a>{' '}
          explains what information we collect and how we use it.
        </>,
      ],
    },
    {
      title: 'Law and changes',
      body: [
        'These terms follow the laws of India, and the courts in Bengaluru, Karnataka handle any dispute.',
        'We may update this page. The date at the top shows the latest version.',
      ],
    },
    {
      title: 'Contact',
      body: [
        <>
          For questions about these terms, email {emailLink} or call{' '}
          <a href={BRAND.phoneHref} className={LINK_CLASS}>
            {BRAND.phoneDisplay}
          </a>
          . Our address is {BRAND.address}.
        </>,
      ],
    },
  ];

  return (
    <div className="pt-[88px] sage-mint-gradient text-[#081A33]">
      <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.1]">
          Terms of Service
        </h1>
        <p className="mt-5 text-base leading-[1.6] text-[#334155]">Last updated 29 December 2026</p>

        <div className="mt-12 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{section.title}</h2>
              {section.body.map((paragraph, idx) => (
                <p key={idx} className="mt-3 max-w-3xl text-base leading-[1.6] text-[#334155]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
