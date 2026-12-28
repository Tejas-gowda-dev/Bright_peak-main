import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { preloadPage } from './App.tsx';
import { cleanPath } from './hooks/useRouter';
import './index.css';

const root = document.getElementById('root')!;
const path = window.location.pathname;

if (root.dataset.page === cleanPath(path)) {
  // The build already wrote this page's HTML. Load its code first, then attach to it.
  preloadPage(path).finally(() => hydrateRoot(root, <App initialPath={path} />));
} else {
  root.replaceChildren();
  createRoot(root).render(<App />);
}
