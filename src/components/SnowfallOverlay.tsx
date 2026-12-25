import { Snowfall } from 'falling-snow/react';

// White reads on dark sections, the frost-teal tones read on white and mint ones.
const FLAKE_COLORS = ['#FFFFFF', '#CFE8E2', '#8BC5B9'];

// Above page sections (up to z-20), below floating buttons (z-40), the navbar and modals (z-50).
const SNOW_Z_INDEX = 30;

/**
 * Decorative full-screen snow. The library makes the canvas click-through and
 * aria-hidden, and swaps to a sparse still frame under prefers-reduced-motion.
 */
export function SnowfallOverlay() {
  return (
    <Snowfall
      fullScreen
      count={110}
      speed={0.7}
      size={[4, 18]}
      opacity={[0.45, 0.9]}
      colors={FLAKE_COLORS}
      zIndex={SNOW_Z_INDEX}
    />
  );
}
