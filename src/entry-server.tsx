import { prerender } from 'react-dom/static';
import App from './App';
import { parsePath } from './hooks/useRouter';
import { getIndexablePaths, renderHeadHtml, SITE_URL } from './utils/seo';

export { getIndexablePaths, SITE_URL };
export { buildLlmsFullTxt, buildLlmsTxt } from './utils/aiIndex';

export async function renderPage(path: string): Promise<{ head: string; html: string }> {
  const { route, slug } = parsePath(path);
  const { prelude } = await prerender(<App initialPath={path} />, {
    // Keep all content in place in the HTML instead of moving large parts into scripts
    progressiveChunkSize: Number.MAX_SAFE_INTEGER,
    onError(error) {
      throw error;
    },
  });
  return { head: renderHeadHtml(route, slug), html: await new Response(prelude).text() };
}
