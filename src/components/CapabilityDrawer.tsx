import { useEffect } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { CapabilityPreview, NavTarget } from '../data/siteData';
import { EditorialImage } from './EditorialImage';
import { GlassButton } from './ui/GlassButton';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface CapabilityDrawerProps {
  preview: CapabilityPreview | null;
  onClose: () => void;
  onNavigate: (to: NavTarget, options?: { service?: string }) => void;
}

export function CapabilityDrawer({ preview, onClose, onNavigate }: CapabilityDrawerProps) {
  const panelRef = useDialogFocus<HTMLDivElement>(Boolean(preview));

  useEffect(() => {
    if (!preview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [preview, onClose]);

  if (!preview) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="capability-drawer-title"
    >
      {/* Backdrop */}
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 bg-[#081A33]/65" />

      {/* Drawer Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-2xl bg-white text-[#081A33] h-full overflow-y-auto border-l border-[#D5E0EA] flex flex-col"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 sm:px-8 py-5 bg-white border-b border-[#D5E0EA]">
          <p className="text-xs font-medium text-[#334155]">{preview.scopeLabel}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#D5E0EA] bg-white text-[#081A33] hover:border-[#00B8A9] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8 flex-1">
          <EditorialImage
            src={preview.image}
            alt={preview.imageAlt}
            aspectClass="aspect-[16/9]"
            className="rounded-md border border-[#D5E0EA]"
            priority
            fallbackTitle={preview.title}
          />

          <div>
            <p className="text-xs font-medium text-teal-text mb-2">
              {preview.category} · Architectural Blueprint
            </p>
            <h2
              id="capability-drawer-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#081A33]"
            >
              {preview.title}
            </h2>
            <p className="mt-4 text-base leading-[1.6] text-[#334155]">
              {preview.architectureOverview}
            </p>
          </div>

          <div className="pt-6 border-t border-[#D5E0EA]">
            <h3 className="font-display text-sm font-bold text-[#081A33] mb-4">
              Core Engineering Deliverables
            </h3>
            <ul className="space-y-3">
              {preview.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-base leading-[1.6] text-[#081A33]"
                >
                  <Check className="w-4 h-4 mt-1 shrink-0 text-[#00B8A9]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-6 border-t border-[#D5E0EA]">
            <h3 className="font-display text-sm font-bold text-[#081A33] mb-3">
              Reference Technology Stack
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#334155]">
              {preview.stack.map((tech, idx) => (
                <span key={tech} className="inline-flex items-center gap-3">
                  <span>{tech}</span>
                  {idx < preview.stack.length - 1 && (
                    <span aria-hidden="true" className="text-[#D5E0EA]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-[#D5E0EA] text-sm leading-[1.6] text-[#334155]">
            Note: This entry is an editorial capability preview illustrating BrightPeak’s
            engineering architecture and deliverables rather than a fabricated client claim.
          </div>
        </div>

        <div className="sticky bottom-0 z-20 px-6 sm:px-8 py-5 bg-white border-t border-[#D5E0EA] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <span className="text-xs text-[#334155]">
            Aligned with {preview.relatedService}
          </span>
          <GlassButton
            tone="dark"
            onClick={() => {
              onClose();
              onNavigate('#quick-inquiry', { service: preview.relatedService });
            }}
          >
            <span>Discuss This Scope</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/glass:translate-x-0.5" />
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
