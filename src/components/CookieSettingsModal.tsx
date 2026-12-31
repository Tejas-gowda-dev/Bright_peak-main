import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { RoutePath } from '../data/siteData';
import type { CookiePreferences } from '../utils/cookieConsent';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { GlassButton } from './ui/GlassButton';

interface CookieSettingsModalProps {
  open: boolean;
  /** True when the visitor asked for it, so keyboard focus should move into the dialog */
  focusOnOpen: boolean;
  hasSavedPreference: boolean;
  savedPreferences: CookiePreferences | null;
  onSave: (choices: { analytics: boolean; marketing: boolean }) => void;
  onClose: () => void;
  onNavigate: (to: RoutePath) => void;
}

export function CookieSettingsModal({
  open,
  focusOnOpen,
  hasSavedPreference,
  savedPreferences,
  onSave,
  onClose,
  onNavigate,
}: CookieSettingsModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(open && focusOnOpen, false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(
    savedPreferences?.analytics ?? true
  );
  const [marketingEnabled, setMarketingEnabled] = useState<boolean>(
    savedPreferences?.marketing ?? true
  );

  useEffect(() => {
    if (open) {
      setAnalyticsEnabled(savedPreferences ? savedPreferences.analytics : true);
      setMarketingEnabled(savedPreferences ? savedPreferences.marketing : true);
      setExpanded(hasSavedPreference);
    }
  }, [open, savedPreferences, hasSavedPreference]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && hasSavedPreference) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, hasSavedPreference, onClose]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-settings-heading"
      aria-describedby="cookie-settings-description"
      className="fixed left-3.5 sm:left-5 bottom-[74px] sm:bottom-5 z-50 w-[min(368px,calc(100vw-1.75rem))] rounded-[22px] bg-white/78 backdrop-blur-2xl backdrop-saturate-[185%] border border-white/85 text-[#081A33] shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.96),0_18px_46px_-14px_rgba(8,26,51,0.24)] p-4"
    >
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <h2
          id="cookie-settings-heading"
          className="font-display text-sm font-bold text-[#081A33]"
        >
          Cookie preferences
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] font-semibold text-[#334155] hover:text-teal-text transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
            <span>{expanded ? 'Less' : 'Manage'}</span>
          </button>
          {hasSavedPreference && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cookie settings"
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#334155] hover:text-[#081A33] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Concise Single-Sentence Explanation */}
      <p
        id="cookie-settings-description"
        className="mt-1.5 text-sm leading-[1.55] text-[#334155]"
      >
        We use cookies to keep BrightPeak fast and measure visits.{' '}
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            onClose();
            onNavigate('/privacy');
          }}
          className="text-teal-text font-semibold underline underline-offset-2 hover:text-[#081A33] transition-colors"
        >
          Privacy policy
        </a>
      </p>

      {/* Optional Expandable Toggles Only When User Clicks Manage */}
      {expanded && (
        <div className="mt-3 pt-3 border-t border-[#081A33]/10 space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-semibold text-[#081A33]">Essential</p>
              <p className="text-[11px] text-[#334155]">Required for core site features</p>
            </div>
            <span className="text-[11px] font-semibold text-teal-text">Always on</span>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <div>
              <p id="cookie-analytics-label" className="font-semibold text-[#081A33]">
                Analytics
              </p>
              <p className="text-[11px] text-[#334155]">Page performance &amp; traffic insights</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={analyticsEnabled}
              aria-labelledby="cookie-analytics-label"
              onClick={() => setAnalyticsEnabled((prev) => !prev)}
              className={`relative inline-flex items-center w-10 h-5.5 rounded-full transition-colors duration-200 shrink-0 cursor-pointer ${
                analyticsEnabled ? 'bg-[#00B8A9]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-sm ${
                  analyticsEnabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <div>
              <p id="cookie-marketing-label" className="font-semibold text-[#081A33]">
                Marketing
              </p>
              <p className="text-[11px] text-[#334155]">Google &amp; Meta ad measurement</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={marketingEnabled}
              aria-labelledby="cookie-marketing-label"
              onClick={() => setMarketingEnabled((prev) => !prev)}
              className={`relative inline-flex items-center w-10 h-5.5 rounded-full transition-colors duration-200 shrink-0 cursor-pointer ${
                marketingEnabled ? 'bg-[#00B8A9]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-sm ${
                  marketingEnabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Clean Compact Action Row */}
      <div className="mt-3.5 flex items-center gap-2">
        <GlassButton
          tone="water"
          size="sm"
          onClick={() => onSave({ analytics: false, marketing: false })}
          className="flex-1"
        >
          Essential only
        </GlassButton>
        {expanded ? (
          <GlassButton
            tone="dark"
            size="sm"
            onClick={() =>
              onSave({ analytics: analyticsEnabled, marketing: marketingEnabled })
            }
            className="flex-1"
          >
            Save choices
          </GlassButton>
        ) : (
          <GlassButton
            tone="dark"
            size="sm"
            onClick={() => onSave({ analytics: true, marketing: true })}
            className="flex-1"
          >
            Accept all
          </GlassButton>
        )}
      </div>
    </div>
  );
}
