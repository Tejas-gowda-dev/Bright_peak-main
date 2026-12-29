import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateSeo } from '../scripts/validateSeo.ts';

const origin = 'https://example.com';
const sitemap = '<urlset><url><loc>https://example.com/</loc></url></urlset>';

function html(missing: boolean) {
  const title = missing ? 'Missing' : 'Home';
  const graph = [
    { '@id': origin + '/#organization', name: 'Example', address: 'City', telephone: '123' },
    { '@id': origin + '/#webpage', name: title, description: title, url: origin + '/' },
  ];
  return `<title>${title}</title><meta name="description" content="${title}">
    <meta name="robots" content="${missing ? 'noindex' : 'index'}">
    ${missing ? '' : '<link rel="canonical" href="https://example.com/">'}
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
    <h1>${title}</h1><a href="#main">Skip</a>`;
}

function validate(home: string) {
  validateSeo(new Map([['/', home], ['/404', html(true)]]), origin, sitemap);
}

test('allows a noindex 404 without a canonical', () => validate(html(false)));
test('rejects broken links, invalid schema and conflicting metadata', () => {
  const home = html(false);
  assert.throws(() => validate(home + '<a href="/unknown">Link</a>'), /Broken internal link/);
  assert.throws(() => validate(home.replace('@graph', 'missing')), /Invalid schema graph/);
  assert.throws(() => validate(home + '<title>Duplicate</title>'), /Expected one title/);
  assert.throws(() => validate(home.replace('content="index"', 'content="noindex"')), /robots/);
});
