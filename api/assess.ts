/**
 * Instant website assessment: POST { url } and get back a list of checks on that page.
 * Vercel runs this file as /api/assess, and server.ts serves the same handler. Keep it to
 * Node built-ins with no local imports so it works in both places.
 */
import dns from 'node:dns';
import http, { type IncomingHttpHeaders, type IncomingMessage } from 'node:http';
import https from 'node:https';
import net, { type LookupFunction } from 'node:net';
import type { Readable } from 'node:stream';
import zlib from 'node:zlib';

export type AssessmentArea = 'search' | 'mobile' | 'speed' | 'trust' | 'enquiries';

export interface AssessmentCheck {
  id: string;
  area: AssessmentArea;
  /** "unknown" means the check could not be made, so it does not count for or against the site */
  status: 'pass' | 'improve' | 'unknown';
  title: string;
  /** Why it matters and what to do. Only set when status is "improve" */
  advice?: string;
}

export interface AssessmentResult {
  url: string;
  checks: AssessmentCheck[];
}

export type AssessmentResponse = ({ ok: true } & AssessmentResult) | { ok: false; error: string };

/** A problem whose message is written for the visitor */
export class AssessmentError extends Error {
  readonly status: number;
  constructor(message: string, status = 422) {
    super(message);
    this.status = status;
  }
}

const TOTAL_TIMEOUT_MS = 10_000;
const EXTRA_TIMEOUT_MS = 4_000;
const MAX_REDIRECTS = 5;
const MAX_HTML_BYTES = 2_000_000;
const MAX_EXTRA_BYTES = 200_000;
const SLOW_RESPONSE_MS = 800;
const MANY_SCRIPTS = 20;
const MANY_IMAGES = 10;

const INVALID_URL = 'Please enter a full website address, for example yourbusiness.com';
const NOT_PUBLIC = 'That address is not a public website, so we cannot check it.';

/* ---------- Safe fetching: visitors choose the address, so only public hosts are allowed ---------- */

const privateV4 = new net.BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
] as const) {
  privateV4.addSubnet(network, prefix, 'ipv4');
}

// Public IPv6 is 2000::/3, apart from ranges that are reserved or wrap an IPv4 address
const globalV6 = new net.BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');
const reservedV6 = new net.BlockList();
reservedV6.addSubnet('2001::', 23, 'ipv6');
reservedV6.addSubnet('2001:db8::', 32, 'ipv6');
reservedV6.addSubnet('2002::', 16, 'ipv6');
reservedV6.addSubnet('3fff::', 20, 'ipv6');

export function isPublicAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return !privateV4.check(address, 'ipv4');
  if (family === 6) return globalV6.check(address, 'ipv6') && !reservedV6.check(address, 'ipv6');
  return false;
}

/** Checks the address the connection will really use, so a DNS change between checks cannot get past */
const publicOnlyLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, '', 0);
    if (addresses.length === 0 || !addresses.every((a) => isPublicAddress(a.address))) {
      return callback(new AssessmentError(NOT_PUBLIC), '', 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function assertAllowedUrl(url: URL): void {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new AssessmentError(INVALID_URL);
  const host = url.hostname.replace(/\.$/, '');
  if (net.isIP(host.replace(/^\[|\]$/g, '')) || url.port || !host.includes('.')) {
    throw new AssessmentError(NOT_PUBLIC);
  }
}

export function parseWebsiteUrl(input: unknown): { url: URL; hadScheme: boolean } {
  const text = typeof input === 'string' ? input.trim() : '';
  if (!text || text.length > 300 || /\s/.test(text)) throw new AssessmentError(INVALID_URL, 400);
  const hadScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(text);
  let url: URL;
  try {
    url = new URL(hadScheme ? text : `https://${text}`);
  } catch {
    throw new AssessmentError(INVALID_URL, 400);
  }
  if (url.username || url.password || !url.hostname.includes('.')) {
    throw new AssessmentError(INVALID_URL, 400);
  }
  assertAllowedUrl(url);
  url.hash = '';
  return { url, hadScheme };
}

interface FetchedPage {
  url: URL;
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
  /** Time until the server started to answer, for the last address in a redirect chain */
  responseMs: number;
}

function readBody(res: IncomingMessage, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const encoding = (res.headers['content-encoding'] ?? '').toLowerCase();
    let stream: Readable = res;
    if (encoding === 'gzip') stream = res.pipe(zlib.createGunzip());
    else if (encoding === 'br') stream = res.pipe(zlib.createBrotliDecompress());

    const chunks: Buffer[] = [];
    let size = 0;
    const finish = () => {
      resolve(Buffer.concat(chunks).subarray(0, maxBytes).toString('utf8'));
      res.destroy();
      if (stream !== res) stream.destroy();
    };
    // Counted after unpacking, so a small compressed file cannot fill the memory
    stream.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
      size += chunk.length;
      if (size >= maxBytes) finish();
    });
    stream.on('end', finish);
    stream.on('error', reject);
    res.on('error', reject);
    res.on('aborted', () => reject(new Error('Connection closed early')));
  });
}

function requestOnce(url: URL, signal: AbortSignal, maxBytes: number): Promise<FetchedPage> {
  assertAllowedUrl(url);
  return new Promise((resolve, reject) => {
    const startedAt = performance.now();
    const client = url.protocol === 'https:' ? https : http;
    const req = client.request(
      url,
      {
        agent: false,
        lookup: publicOnlyLookup,
        maxHeaderSize: 65_536,
        signal,
        headers: {
          Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
          'Accept-Encoding': 'gzip, br',
          'Accept-Language': 'en',
          'User-Agent': 'Mozilla/5.0 (compatible; WebsiteAssessment/1.0)',
        },
      },
      (res) => {
        const page = {
          url,
          status: res.statusCode ?? 0,
          headers: res.headers,
          responseMs: performance.now() - startedAt,
        };
        if (page.status >= 300 && page.status < 400) {
          res.destroy();
          resolve({ ...page, body: '' });
          return;
        }
        readBody(res, maxBytes).then((body) => resolve({ ...page, body }), reject);
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function fetchFollowingRedirects(start: URL, signal: AbortSignal, maxBytes: number): Promise<FetchedPage> {
  let url = start;
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const page = await requestOnce(url, signal, maxBytes);
    const { location } = page.headers;
    if (page.status < 300 || page.status >= 400 || !location) return page;
    url = new URL(location, url);
  }
  throw new AssessmentError('That website keeps redirecting, so we could not open the page.');
}

function toVisitorError(err: unknown): AssessmentError {
  if (err instanceof AssessmentError) return err;
  const { code = '', name = '' } = (err ?? {}) as { code?: string; name?: string };
  if (name === 'AbortError' || name === 'TimeoutError' || code === 'ABORT_ERR' || code === 'ETIMEDOUT') {
    return new AssessmentError('That website took too long to answer. Please try again in a minute.');
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return new AssessmentError('We could not find that website. Please check the spelling of the address.');
  }
  if (/CERT|SELF_SIGNED|UNABLE_TO_/.test(code)) {
    return new AssessmentError(
      'We could not verify the security certificate of that website. Visitors may see a warning, so this is worth fixing first.'
    );
  }
  return new AssessmentError('We could not open that website. Please check the address and try again.');
}

async function fetchPage(input: unknown, signal: AbortSignal): Promise<FetchedPage> {
  const { url, hadScheme } = parseWebsiteUrl(input);
  let page: FetchedPage;
  try {
    page = await fetchFollowingRedirects(url, signal, MAX_HTML_BYTES);
  } catch (err) {
    const { code } = err as { code?: string };
    // Old sites may only answer on http
    if (hadScheme || (code !== 'ECONNREFUSED' && code !== 'ECONNRESET' && code !== 'EPROTO')) throw err;
    url.protocol = 'http:';
    page = await fetchFollowingRedirects(url, signal, MAX_HTML_BYTES);
  }

  if ([401, 403, 429, 503].includes(page.status)) {
    throw new AssessmentError('That website blocks automatic checks, so we could not read the page.');
  }
  if (page.status !== 200) {
    throw new AssessmentError(`That page answered with an error (code ${page.status}) instead of opening.`);
  }
  if (!/html/i.test(page.headers['content-type'] ?? '')) {
    throw new AssessmentError('That address is a file, not a web page. Please enter your home page address.');
  }
  return page;
}

/* ---------- Reading the HTML ---------- */

type Attributes = Record<string, string>;

export interface ParsedPage {
  tags: { name: string; attrs: Attributes }[];
  title: string;
  words: number;
  hasJsonLd: boolean;
}

const decodeBasicEntities = (text: string) =>
  text
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/&(?:#39|apos|rsquo);/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');

/** One pass over the text that never goes back, so a hostile page cannot make it slow */
export function parseHtml(html: string): ParsedPage {
  const tags: ParsedPage['tags'] = [];
  let title: string | null = null;
  let words = 0;
  let hasJsonLd = false;
  let svgDepth = 0;
  let pos = 0;

  const countWords = (from: number, to: number) => {
    let inWord = false;
    for (let i = from; i < to; i++) {
      const isSpace = html.charCodeAt(i) <= 32;
      if (!isSpace && !inWord) words++;
      inWord = !isSpace;
    }
  };

  while (pos < html.length) {
    const open = html.indexOf('<', pos);
    countWords(pos, open === -1 ? html.length : open);
    if (open === -1) break;

    if (html.startsWith('<!--', open)) {
      const end = html.indexOf('-->', open + 4);
      if (end === -1) break;
      pos = end + 3;
      continue;
    }

    const nameMatch = /^<(\/?)([a-z][a-z\d:-]{0,40})/i.exec(html.slice(open, open + 45));
    if (!nameMatch) {
      pos = open + 1;
      continue;
    }
    const closing = nameMatch[1] === '/';
    const name = nameMatch[2].toLowerCase();
    let i = open + nameMatch[0].length;
    const attrs: Attributes = {};

    while (i < html.length && html[i] !== '>') {
      if (/[\s/]/.test(html[i])) {
        i++;
        continue;
      }
      const nameStart = i;
      i++;
      while (i < html.length && !/[\s/>=]/.test(html[i])) i++;
      const attr = html.slice(nameStart, i).toLowerCase();
      while (i < html.length && /\s/.test(html[i])) i++;
      let value = '';
      if (html[i] === '=') {
        i++;
        while (i < html.length && /\s/.test(html[i])) i++;
        const quote = html[i];
        if (quote === '"' || quote === "'") {
          const end = html.indexOf(quote, i + 1);
          const stop = end === -1 ? html.length : end;
          value = html.slice(i + 1, stop);
          i = stop + 1;
        } else {
          const valueStart = i;
          while (i < html.length && !/[\s>]/.test(html[i])) i++;
          value = html.slice(valueStart, i);
        }
      }
      if (!(attr in attrs)) attrs[attr] = decodeBasicEntities(value).trim();
    }
    pos = i + 1;

    if (name === 'svg') svgDepth = Math.max(0, svgDepth + (closing ? -1 : 1));
    if (closing) continue;
    tags.push({ name, attrs });

    // The contents of these are not page text
    if (['script', 'style', 'title', 'textarea', 'noscript', 'template'].includes(name)) {
      const closer = new RegExp(`</${name}`, 'gi');
      closer.lastIndex = pos;
      const end = closer.exec(html)?.index ?? html.length;
      if (name === 'title' && title === null && svgDepth === 0) {
        title = decodeBasicEntities(html.slice(pos, end)).replace(/\s+/g, ' ').trim();
      }
      if (name === 'script' && /ld\+json/i.test(attrs.type ?? '') && end > pos) hasJsonLd = true;
      pos = end;
    }
  }
  return { tags, title: title ?? '', words, hasJsonLd };
}

/* ---------- The checks ---------- */

export interface AssessmentInput {
  url: URL;
  headers: IncomingHttpHeaders;
  html: string;
  responseMs: number;
  /** null when it could not be found out */
  hasSitemap: boolean | null;
  redirectsToHttps: boolean | null;
}

export function assessPage(input: AssessmentInput): AssessmentCheck[] {
  const { url, headers, html, responseMs, hasSitemap, redirectsToHttps } = input;
  const page = parseHtml(html);
  const byName = (name: string) => page.tags.filter((t) => t.name === name).map((t) => t.attrs);
  const metas = byName('meta');
  const meta = (key: string) =>
    metas.find((m) => (m.name ?? m.property ?? '').toLowerCase() === key)?.content ?? '';
  const links = byName('a').map((a) => a.href ?? '');
  const images = byName('img');
  const externalScripts = byName('script').filter((s) => s.src);
  // Sites drawn by JavaScript send an almost empty page, so what they show cannot be judged from it
  const headings = byName('h1').length;
  const isEmptyShell =
    page.words < 40 && externalScripts.length > 0 && headings === 0 && links.length < 3;

  const checks: AssessmentCheck[] = [];
  const add = (
    area: AssessmentArea,
    id: string,
    passed: boolean | null,
    passTitle: string,
    improveTitle: string,
    advice: string
  ) => {
    if (passed === null) checks.push({ id, area, status: 'unknown', title: passTitle });
    else if (passed) checks.push({ id, area, status: 'pass', title: passTitle });
    else checks.push({ id, area, status: 'improve', title: improveTitle, advice });
  };
  const visible = (passed: boolean) => (isEmptyShell ? null : passed);

  // Search
  const robots = `${meta('robots')},${meta('googlebot')},${headers['x-robots-tag'] ?? ''}`;
  add('search', 'indexing', !/\bnoindex\b|(^|,)\s*none\s*(,|$)/i.test(robots),
    'Google is allowed to list this page',
    'Google is told not to list this page',
    'A "noindex" setting keeps this page out of search results. Remove it if you want customers to find you.');
  add('search', 'readable', !isEmptyShell,
    'The text can be read without JavaScript',
    'The page is almost empty until JavaScript runs',
    'Some search engines and most AI assistants read only what the server sends first. Sending the finished page helps them understand your business.');
  const titleLength = page.title.length;
  add('search', 'title', titleLength >= 15 && titleLength <= 65,
    'The page title is a good length',
    titleLength === 0 ? 'The page has no title' : titleLength < 15 ? 'The page title is very short' : 'The page title is too long',
    'The title is the blue link people see on Google. Say what you do and where in about 15 to 65 characters.');
  const descriptionLength = meta('description').length;
  add('search', 'description', descriptionLength >= 50 && descriptionLength <= 170,
    'The search description is a good length',
    descriptionLength === 0
      ? 'There is no search description'
      : descriptionLength < 50 ? 'The search description is very short' : 'The search description is too long',
    'This is the short text Google can show under your title. Give people a reason to click in about 50 to 170 characters.');
  add('search', 'heading', visible(headings === 1),
    'The page has one main heading',
    headings === 0 ? 'The page has no main heading' : `The page has ${headings} main headings`,
    'One clear main heading tells visitors and Google what the page is about.');
  const describedImages = images.filter((img) => 'alt' in img).length;
  add('search', 'image-text', visible(images.length === 0 || describedImages / images.length >= 0.9),
    'Images have text descriptions',
    `${images.length - describedImages} of ${images.length} images have no text description`,
    'Descriptions help Google Images and people who use screen readers. Decorative images can have an empty one.');
  add('search', 'structured-data', page.hasJsonLd || page.tags.some((t) => 'itemscope' in t.attrs),
    'Business details are marked up for search engines',
    'Business details are not marked up for search engines',
    'Structured data tells Google and AI assistants your name, address, services and contact details without guessing.');
  add('search', 'sitemap', hasSitemap,
    'A sitemap lists your pages',
    'We could not find a sitemap',
    'A sitemap helps Google discover all your pages, especially new ones.');

  // Mobile
  const viewport = meta('viewport').toLowerCase().replace(/\s/g, '');
  add('mobile', 'viewport', /width=device-width|initial-scale=1(\.0+)?(,|;|$)/.test(viewport),
    'The page is set up for phone screens',
    'The page is not set up for phone screens',
    'Without this setting, phones show a shrunken desktop page that people have to pinch and zoom.');
  if (viewport) {
    add('mobile', 'zoom', !/user-scalable=(no|0)|maximum-scale=1(\.0+)?(,|;|$)/.test(viewport),
      'Visitors can zoom in',
      'Zooming in is switched off',
      'People with weaker eyesight need to zoom. Remove the setting that blocks it.');
  }
  add('mobile', 'language', Boolean(byName('html')[0]?.lang),
    'The page language is set',
    'The page language is not set',
    'Setting the language helps screen readers and translation tools read your page correctly.');

  // Speed
  add('speed', 'response', responseMs <= SLOW_RESPONSE_MS,
    'The server answers quickly',
    `The server took ${(responseMs / 1000).toFixed(1)} seconds to answer`,
    'Nothing can appear until the server answers. Better hosting or caching usually fixes this. We measured once, from our own server.');
  add('speed', 'compression', /gzip|br|zstd|deflate/i.test(headers['content-encoding'] ?? ''),
    'The page is compressed for faster loading',
    'The page is not compressed',
    'Compression often makes page code several times smaller. It is usually one setting on your hosting.');
  add('speed', 'scripts', externalScripts.length <= MANY_SCRIPTS,
    'The number of scripts is reasonable',
    `The page loads ${externalScripts.length} script files`,
    'Each script can delay the page, mostly on phones. Remove unused plugins and trackers.');
  if (images.length > MANY_IMAGES) {
    add('speed', 'lazy-images', images.some((img) => img.loading?.toLowerCase() === 'lazy' || 'data-src' in img),
      'Images further down load only when needed',
      `All ${images.length} images may load at once`,
      'Loading images only when people scroll to them makes the first screen appear sooner.');
  }

  // Security and trust
  const isHttps = url.protocol === 'https:';
  add('trust', 'https', isHttps,
    'The connection is secure (HTTPS)',
    'The connection is not secure',
    'Browsers mark this site as "Not secure", which puts customers off. An SSL certificate is often free with hosting.');
  if (isHttps) {
    add('trust', 'https-redirect', redirectsToHttps,
      'Visitors are always sent to the secure version',
      'The insecure version still opens',
      'Send every http:// visit to https:// so nobody sees a "Not secure" warning.');
    const insecureFiles = page.tags.filter(
      ({ name, attrs }) =>
        /^http:\/\//i.test(attrs.src ?? '') ||
        (name === 'link' && /stylesheet/i.test(attrs.rel ?? '') && /^http:\/\//i.test(attrs.href ?? ''))
    ).length;
    add('trust', 'mixed-content', insecureFiles === 0,
      'All files load securely',
      `${insecureFiles} ${insecureFiles === 1 ? 'file loads' : 'files load'} over an insecure connection`,
      'Browsers may block these files, which can break images or features. Change their addresses to https://.');
  }
  add('trust', 'privacy', visible(links.some((href) => /privacy|datenschutz/i.test(href))),
    'There is a privacy policy link',
    'We could not find a privacy policy link',
    'Google and Meta ask for a privacy policy when you collect leads through ads, and customers look for one.');

  // Enquiries
  add('enquiries', 'phone', visible(links.some((href) => /^tel:/i.test(href))),
    'Phone visitors can tap to call',
    'There is no tap-to-call phone link',
    'Make your phone number a link so people on phones can call you in one tap.');
  const hasContact =
    byName('form').length > 0 ||
    links.some((href) => /^mailto:|wa\.me|whatsapp|contact|enquir|inquir|book/i.test(href));
  add('enquiries', 'contact', visible(hasContact),
    'There is a way to send an enquiry',
    'We could not find a way to send an enquiry',
    'Add a short form or a WhatsApp button where people decide to get in touch.');
  add('enquiries', 'sharing', Boolean(meta('og:title') && meta('og:image')),
    'Shared links show a title and picture',
    'Shared links have no picture or title set',
    'When someone shares your site on WhatsApp or Facebook, a preview picture makes people more likely to open it.');

  return checks;
}

/* ---------- Putting it together ---------- */

async function findSitemap(origin: string, signal: AbortSignal): Promise<boolean | null> {
  const get = (path: string) => fetchFollowingRedirects(new URL(path, origin), signal, MAX_EXTRA_BYTES);
  const [robots, sitemap] = await Promise.allSettled([get('/robots.txt'), get('/sitemap.xml')]);
  const listed =
    robots.status === 'fulfilled' && robots.value.status === 200 && /^\s*sitemap:/im.test(robots.value.body);
  const found =
    sitemap.status === 'fulfilled' &&
    sitemap.value.status === 200 &&
    /<(\w+:)?(urlset|sitemapindex)\b/i.test(sitemap.value.body);
  if (listed || found) return true;
  // Only say "no sitemap" when the site really answered
  const isMissing = (r: typeof robots) =>
    r.status === 'fulfilled' && (r.value.status === 200 || r.value.status === 404 || r.value.status === 410);
  return isMissing(robots) && isMissing(sitemap) ? false : null;
}

async function checkHttpsRedirect(url: URL, signal: AbortSignal): Promise<boolean | null> {
  if (url.protocol !== 'https:') return null;
  try {
    let next = new URL(`http://${url.hostname}/`);
    for (let i = 0; i < 3; i++) {
      const { status, headers } = await requestOnce(next, signal, 1_000);
      if (status < 300 || status >= 400 || !headers.location) return status === 200 ? false : null;
      next = new URL(headers.location, next);
      if (next.protocol === 'https:') return true;
    }
    return null;
  } catch (err) {
    // Nothing answers on http, so nobody can land on an insecure copy
    return (err as { code?: string }).code === 'ECONNREFUSED' ? true : null;
  }
}

export async function assessWebsite(input: unknown): Promise<AssessmentResult> {
  try {
    const page = await fetchPage(input, AbortSignal.timeout(TOTAL_TIMEOUT_MS));
    const signal = AbortSignal.timeout(EXTRA_TIMEOUT_MS);
    const [hasSitemap, redirectsToHttps] = await Promise.all([
      findSitemap(page.url.origin, signal),
      checkHttpsRedirect(page.url, signal),
    ]);
    const checks = assessPage({ ...page, html: page.body, hasSitemap, redirectsToHttps });
    return { url: page.url.href, checks };
  } catch (err) {
    throw toVisitorError(err);
  }
}

// Per server instance. Enough to stop one visitor from using this as a crawler
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_CHECKS_PER_WINDOW = 10;
const MAX_RUNNING = 10;
const recentChecks = new Map<string, number[]>();
let running = 0;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (recentChecks.size > 5_000) recentChecks.clear();
  const recent = (recentChecks.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  const limited = recent.length >= MAX_CHECKS_PER_WINDOW;
  if (!limited) recent.push(now);
  recentChecks.set(ip, recent);
  return limited;
}

export async function handleAssessment(
  input: unknown,
  ip: string
): Promise<{ status: number; body: AssessmentResponse }> {
  const fail = (status: number, error: string) => ({ status, body: { ok: false as const, error } });
  if (isRateLimited(ip)) {
    return fail(429, 'You have checked several websites in a short time. Please try again in a few minutes.');
  }
  if (running >= MAX_RUNNING) {
    return fail(503, 'Many people are checking their websites right now. Please try again in a minute.');
  }
  running++;
  try {
    return { status: 200, body: { ok: true, ...(await assessWebsite(input)) } };
  } catch (err) {
    const { status, message } = toVisitorError(err);
    return fail(status, message);
  } finally {
    running--;
  }
}

/** Vercel entry point */
export async function POST(request: Request): Promise<Response> {
  // Other websites cannot send JSON here from a visitor's browser without permission
  const isJson = request.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await request.json().catch(() => null) : null;
  const ip =
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    'unknown';
  const { status, body } = await handleAssessment((data as { url?: unknown } | null)?.url, ip);
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}
