import { Briefcase, DollarSign, Layers, PhoneCall } from 'lucide-react';

interface MobileThumbDockProps {
  savedCount: number;
  onOpenPreviewSheet: () => void;
}

export function MobileThumbDock({
  savedCount,
  onOpenPreviewSheet,
}: MobileThumbDockProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-30 md:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md"
    >
      <div className="grid h-[58px] grid-cols-4 items-center px-2">
        <a
          href="#businesses"
          className="relative flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-body)] active:scale-95 transition-transform"
        >
          <Briefcase className="h-4 w-4" strokeWidth={1.75} />
          <span>Work</span>
          {savedCount > 0 && (
            <span
              aria-label={`${savedCount} saved case studies`}
              className="absolute top-1 right-4 h-2 w-2 rounded-full bg-[var(--brand-primary)]"
            />
          )}
        </a>
        <a
          href="#preview-lab"
          className="flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-body)] active:scale-95 transition-transform"
        >
          <Layers className="h-4 w-4" strokeWidth={1.75} />
          <span>Lab</span>
        </a>
        <a
          href="#packages"
          className="flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-body)] active:scale-95 transition-transform"
        >
          <DollarSign className="h-4 w-4" strokeWidth={1.75} />
          <span>Pricing</span>
        </a>
        <button
          type="button"
          onClick={onOpenPreviewSheet}
          className="flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[var(--brand-primary)] active:scale-95 transition-transform"
        >
          <PhoneCall className="h-4 w-4" strokeWidth={2} />
          <span>Preview</span>
        </button>
      </div>
    </nav>
  );
}
