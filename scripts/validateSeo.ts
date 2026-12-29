import { parse, type DefaultTreeAdapterMap } from 'parse5';

type Element = DefaultTreeAdapterMap['element'];
type Node = DefaultTreeAdapterMap['node'];

function content(node: Node): string {
  if ('value' in node) return node.value;
  return 'childNodes' in node ? node.childNodes.map(content).join('') : '';
}

export function validateSeo(outputs: Map<string, string>, origin: string, sitemap: string) {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  const links = new Map<string, Set<string>>();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  if (urls.length !== outputs.size - 1) errors.push('Unexpected sitemap size');

  for (const [path, html] of outputs) {
    const url = origin + path;
    const indexable = path !== '/404';
    const check = (ok: unknown, message: string) => {
      if (!ok) errors.push(path + ' — ' + message);
    };
    check(urls.filter(item => item === url).length === Number(indexable), 'Incorrect sitemap entry');
    const elements: Element[] = [];
    function visit(node: Node) {
      if ('tagName' in node) elements.push(node);
      if ('childNodes' in node) node.childNodes.forEach(visit);
    }
    visit(parse(html));
    const attr = (el: Element, key: string) => el.attrs.find(a => a.name === key)?.value;
    function one(tag: string, key?: string, value?: string) {
      const matches = elements.filter(el => el.tagName === tag && (!key || attr(el, key) === value));
      check(matches.length === 1, 'Expected one ' + (value || tag));
      return matches[0];
    }
    const titleTag = one('title');
    const title = titleTag && content(titleTag).trim();
    const description = one('meta', 'name', 'description')?.attrs.find(a => a.name === 'content')?.value.trim();
    for (const [key, value] of Object.entries({ title, description })) {
      check(value, 'Empty ' + key);
      const id = key + ':' + value;
      if (seen.has(id)) check(false, 'Duplicate ' + key + ' with ' + seen.get(id));
      seen.set(id, path);
    }
    const heading = one('h1');
    check(heading && content(heading).trim(), 'Missing heading text');
    if (indexable) {
      const canonical = one('link', 'rel', 'canonical');
      check(canonical && attr(canonical, 'href') === url, 'Incorrect canonical');
    }
    const robots = one('meta', 'name', 'robots');
    const directives = robots && attr(robots, 'content')?.split(/,\s*/);
    check(directives?.includes(indexable ? 'index' : 'noindex') &&
      !directives.includes(indexable ? 'noindex' : 'index'), 'Incorrect robots directives');

    const script = one('script', 'type', 'application/ld+json');
    try {
      const data = JSON.parse(script ? content(script) : '');
      const graph: Record<string, unknown>[] = data['@graph'];
      check(data['@context'] === 'https://schema.org' && Array.isArray(graph), 'Invalid schema graph');
      const org = graph.find(item => item['@id'] === origin + '/#organization');
      check(org?.name && org.address && org.telephone, 'Incomplete organization');
      if (indexable) {
        const page = graph.find(item => item['@id'] === url + '#webpage');
        check(page?.url === url && page.name === title && page.description === description, 'Page schema mismatch');
        if (path !== '/') check(graph.some(item => item['@type'] === 'BreadcrumbList'), 'Missing breadcrumbs');
        if (/^\/(services|industries)\//.test(path)) {
          check(graph.some(item => item['@type'] === 'Service' && item.url === url), 'Missing service schema');
        }
      }
    } catch {
      check(false, 'Unreadable JSON-LD graph');
    }
    const targets = new Set<string>();
    links.set(path, targets);
    for (const el of elements) {
      if (el.tagName !== 'a') continue;
      const href = attr(el, 'href');
      if (!href || href.startsWith('#')) continue;
      const target = new URL(href, url);
      if (target.origin !== origin) continue;
      check(outputs.has(target.pathname) && target.pathname !== '/404', 'Broken internal link ' + href);
      targets.add(target.pathname);
    }
  }
  const reachable = new Set(['/']);
  for (const path of reachable) links.get(path)?.forEach(target => reachable.add(target));
  for (const path of outputs.keys()) {
    if (path !== '/404' && !reachable.has(path)) errors.push('Unreachable page ' + path);
  }
  if (errors.length) throw new Error(errors.join('\n'));
}
