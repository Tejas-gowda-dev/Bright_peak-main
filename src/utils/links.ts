import type { MouseEvent } from 'react';
import type { NavTarget } from '../data/siteData';
import { findIndustry, findService } from '../data/seoContent';
import type { NavigateOptions } from '../hooks/useRouter';

/** The real address behind a navigation target, for example /services/seo */
export function buildPath(to: NavTarget, options?: NavigateOptions): string {
  const child =
    to === '/services'
      ? findService(options?.service)
      : to === '/industries'
        ? findIndustry(options?.industry)
        : undefined;
  return child ? `${to}/${child.id}` : to;
}

/** False for clicks that ask for a new tab or window, which the browser should handle */
export function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** href and onClick for a link that crawlers can follow and the app opens without a page reload */
export function internalLink(
  onNavigate: (to: NavTarget, options?: NavigateOptions) => void,
  to: NavTarget,
  options?: NavigateOptions
) {
  const hash = options?.hash ? `#${options.hash.replace(/^#/, '')}` : '';
  return {
    href: buildPath(to, options) + hash,
    onClick: (event: MouseEvent) => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      onNavigate(to, options);
    },
  };
}
