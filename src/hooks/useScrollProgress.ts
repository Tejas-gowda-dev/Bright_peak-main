import { useEffect, useState, type RefObject } from 'react';

/**
 * Drives the scroll progress bar by writing to the DOM directly, so scrolling does not
 * re-render the app. Returns whether the back-to-top button should be visible.
 */
export function useScrollProgress(barRef: RefObject<HTMLDivElement | null>): boolean {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const { scrollHeight, clientHeight } = document.documentElement;
      const scrollY = window.scrollY;
      const docHeight = scrollHeight - clientHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
      setShowBackToTop(scrollY > 560);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [barRef]);

  return showBackToTop;
}
