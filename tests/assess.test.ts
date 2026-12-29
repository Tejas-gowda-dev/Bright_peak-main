import assert from 'node:assert/strict';
import dns from 'node:dns';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import zlib from 'node:zlib';
import { assessPage, assessWebsite, handleAssessment, isPublicAddress, parseHtml, parseWebsiteUrl } from '../api/assess.ts';

const GOOD_PAGE = `<!doctype html><html lang="en"><head>
<title>Dental Clinic in Jayanagar &amp; JP Nagar</title>
<meta name="description" content="Family dental clinic in Jayanagar with same-day appointments, clear prices and weekend hours.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta property="og:title" content="Dental Clinic"><meta property="og:image" content="/a.png">
<script type="application/ld+json">{"@type":"Dentist"}</script></head>
<body><h1>Dental clinic</h1><p>${'word '.repeat(60)}</p><img src="/a.jpg" alt="Clinic">
<a href="tel:+911234567890">Call</a><a href="/privacy">Privacy</a><form></form></body></html>`;

const run = (html: string, extra = {}) =>
  assessPage({
    url: new URL('https://example.com/'),
    headers: { 'content-encoding': 'br' },
    html,
    responseMs: 200,
    hasSitemap: true,
    redirectsToHttps: true,
    ...extra,
  });
const idsWith = (checks: ReturnType<typeof run>, status: string) =>
  checks.filter((c) => c.status === status).map((c) => c.id);

test('private and reserved addresses are refused', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254',
    '100.64.0.1', '0.0.0.0', '224.0.0.1', '255.255.255.255', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1',
    '::ffff:7f00:1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:db8::1', 'not-an-ip']) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
  for (const ip of ['8.8.8.8', '172.32.0.1', '1.1.1.1', '2606:4700::1111', '2404:6800:4007::200e']) {
    assert.equal(isPublicAddress(ip), true, ip);
  }
});

test('addresses typed by visitors are checked', () => {
  assert.equal(parseWebsiteUrl(' example.com ').url.href, 'https://example.com/');
  assert.equal(parseWebsiteUrl('http://example.com/a#b').url.href, 'http://example.com/a');
  for (const bad of ['', 'hello', 'two words.com', 'ftp://example.com', 'file:///etc/passwd', 'localhost',
    'http://127.0.0.1', 'http://2130706433', 'http://0x7f.1', 'http://[::1]', 'example.com:8080',
    'https://user:pass@example.com', 'javascript:alert(1)', undefined, 42]) {
    assert.throws(() => parseWebsiteUrl(bad), Error, String(bad));
  }
});

test('a name that points to this computer is refused', async (t) => {
  let answer = [{ address: '127.0.0.1', family: 4 }];
  t.mock.method(dns, 'lookup', (_host: string, _options: unknown, cb: (err: null, found: typeof answer) => void) =>
    cb(null, answer));
  await assert.rejects(assessWebsite('https://sneaky.test'), /not a public website/);
  answer = [{ address: '8.8.8.8', family: 4 }, { address: '10.0.0.5', family: 4 }];
  await assert.rejects(assessWebsite('https://sneaky.test'), /not a public website/);
});

test('a well built page passes everything', () => {
  const checks = run(GOOD_PAGE);
  assert.deepEqual(idsWith(checks, 'improve'), []);
  assert.deepEqual(idsWith(checks, 'unknown'), []);
});

test('problems are found', () => {
  const html = `<html><head><meta name=robots content=noindex><meta name="viewport" content="width=1024, user-scalable=no">
    <!-- <title>Hidden</title> --></head><body><h1>a</h1><h1>b</h1><p>${'word '.repeat(60)}</p><img src="http://x.test/a.jpg"></body></html>`;
  const improve = idsWith(run(html, { headers: {}, responseMs: 2400, hasSitemap: false, redirectsToHttps: false }), 'improve');
  assert.deepEqual(improve, ['indexing', 'title', 'description', 'heading', 'image-text', 'structured-data', 'sitemap',
    'viewport', 'zoom', 'language', 'response', 'compression', 'https-redirect', 'mixed-content', 'privacy', 'phone',
    'contact', 'sharing']);
});

test('image preview settings are not mistaken for a hidden page', () => {
  const html = GOOD_PAGE.replace('</head>', '<meta name="robots" content="index, max-image-preview:none"></head>');
  assert.deepEqual(idsWith(run(html), 'improve'), []);
});

test('content drawn by JavaScript is reported as not checked, not as missing', () => {
  const checks = run('<html lang="en"><head><title>Dental Clinic in Jayanagar</title></head><body><div id="root"></div><script src="/a.js"></script></body></html>');
  assert.deepEqual(idsWith(checks, 'unknown'), ['heading', 'image-text', 'privacy', 'phone', 'contact']);
  assert.ok(idsWith(checks, 'improve').includes('readable'));
});

test('a short page with a script is still a real page', () => {
  const checks = run('<html lang="en"><head><meta name="viewport" content="initial-scale=1,user-scalable=yes"></head><body><h1>Example</h1><p>Short text</p><script src="/a.js"></script></body></html>');
  const passed = idsWith(checks, 'pass');
  for (const id of ['readable', 'heading', 'viewport', 'zoom']) assert.ok(passed.includes(id), id);
});

test('titles inside drawings and quoted > characters do not confuse the parser', () => {
  const page = parseHtml('<svg><title>Icon</title></svg><a title="a > b" href=\'/x\'>y</a><title>Real title</title>');
  assert.equal(page.title, 'Real title');
  assert.equal(page.tags.find((t) => t.name === 'a')?.attrs.href, '/x');
});

test('hostile pages are parsed quickly', () => {
  for (const piece of ['<', '<!--', '<a ', '<a b="', '<script>', '<title>', '</', '<svg>', "<a b='c' "]) {
    const html = piece.repeat(Math.ceil(2_000_000 / piece.length));
    const start = performance.now();
    parseHtml(html);
    assert.ok(performance.now() - start < 2_000, `${piece} took ${performance.now() - start}ms`);
  }
});

test('fetching follows redirects, unpacks pages, and stops at limits', async (t) => {
  const site = http.createServer((req, res) => {
    if (req.url === '/') return void res.writeHead(302, { location: '/home' }).end();
    if (req.url === '/home') {
      res.writeHead(200, { 'content-type': 'text/html', 'content-encoding': 'gzip' });
      return void res.end(zlib.gzipSync(GOOD_PAGE));
    }
    if (req.url === '/bomb') {
      res.writeHead(200, { 'content-type': 'text/html', 'content-encoding': 'gzip' });
      return void res.end(zlib.gzipSync(Buffer.alloc(60_000_000, 'a')));
    }
    if (req.url === '/loop') return void res.writeHead(302, { location: '/loop' }).end();
    if (req.url === '/internal') return void res.writeHead(302, { location: 'http://169.254.169.254/' }).end();
    if (req.url === '/pdf') return void res.writeHead(200, { 'content-type': 'application/pdf' }).end('x');
    if (req.url === '/blocked') return void res.writeHead(403).end();
    res.writeHead(404).end();
  });
  await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve));
  const { port } = site.address() as AddressInfo;
  // Sends requests for this made-up name to the test site above
  const realRequest = http.request;
  t.mock.method(http, 'request', (url: URL, options: http.RequestOptions, cb: (res: http.IncomingMessage) => void) =>
    realRequest({ ...options, lookup: undefined, host: '127.0.0.1', port, path: url.pathname }, cb));
  t.after(() => site.close());

  const result = await assessWebsite('http://site.test/');
  assert.equal(result.url, 'http://site.test/home');
  assert.deepEqual(idsWith(result.checks, 'improve'), ['sitemap', 'https']);
  await assessWebsite('http://site.test/bomb');
  await assert.rejects(assessWebsite('http://site.test/loop'), /redirecting/);
  await assert.rejects(assessWebsite('http://site.test/internal'), /not a public website/);
  await assert.rejects(assessWebsite('http://site.test/pdf'), /is a file/);
  await assert.rejects(assessWebsite('http://site.test/blocked'), /blocks automatic checks/);
  await assert.rejects(assessWebsite('http://site.test/missing'), /code 404/);
});

test('one visitor cannot run many checks in a row', async () => {
  for (let i = 0; i < 10; i++) assert.equal((await handleAssessment('', 'same-visitor')).status, 400);
  assert.equal((await handleAssessment('', 'same-visitor')).status, 429);
  assert.equal((await handleAssessment('', 'someone-else')).status, 400);
});
