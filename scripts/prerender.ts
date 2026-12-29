import { validateSeo } from './validateSeo.ts';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, type Plugin, type ResolvedConfig } from 'vite';

/**
 * After the normal build, writes finished HTML for every page (so search engines and AI
 * crawlers can read them without JavaScript), plus 404.html, sitemap.xml and the llms files.
 */
export function prerenderPages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'prerender-pages',
    apply: (_config, { command, isSsrBuild }) => command === 'build' && !isSsrBuild,
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle: {
      order: 'post',
      sequential: true,
      async handler(error?: Error) {
        if (error) return;
        const dist = path.resolve(config.root, config.build.outDir);
        const serverDir = path.resolve(config.root, 'node_modules/.cache/brightpeak-prerender');

        await build({
          root: config.root,
          mode: config.mode,
          logLevel: 'warn',
          build: {
            ssr: 'src/entry-server.tsx',
            outDir: serverDir,
            emptyOutDir: true,
            copyPublicDir: false,
          },
          ssr: { noExternal: ['gsap', '@gsap/react', 'lenis', 'lucide-react'] },
        });
        const entry = pathToFileURL(path.join(serverDir, 'entry-server.js'));
        const server = (await import(`${entry.href}?t=${Date.now()}`)) as typeof import('../src/entry-server');

        const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
        const pages = server.getIndexablePaths();
        const outputs = new Map<string, string>();
        for (const page of [...pages, '/404']) {
          const { head, html } = await server.renderPage(page);
          const output = template
            .replace(/<!--seo:start-->[\s\S]*<!--seo:end-->/, () => head)
            .replace('<div id="root"></div>', () => `<div id="root" data-page="${page}">${html}</div>`);
          if (!output.includes(`data-page="${page}"`) || !output.includes(head)) {
            throw new Error(`index.html is missing the markers needed to prerender ${page}`);
          }
          outputs.set(page, output);
          const file = path.join(dist, page === '/' ? 'index.html' : `${page}.html`);
          await fs.mkdir(path.dirname(file), { recursive: true });
          await fs.writeFile(file, output);
        }

        const urls = pages.map((page) => `  <url><loc>${server.SITE_URL}${page}</loc></url>`);
        await fs.writeFile(
          path.join(dist, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
        );
        await fs.writeFile(path.join(dist, 'llms.txt'), server.buildLlmsTxt(server.SITE_URL));
        await fs.writeFile(path.join(dist, 'llms-full.txt'), server.buildLlmsFullTxt(server.SITE_URL));
        validateSeo(outputs, server.SITE_URL, await fs.readFile(path.join(dist, 'sitemap.xml'), 'utf8'));
        config.logger.info('SEO checks passed for ' + outputs.size + ' HTML pages');
        config.logger.info(`prerendered ${pages.length} pages, 404.html, sitemap.xml and llms files`);
      },
    },
  };
}
