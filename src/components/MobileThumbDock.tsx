import { Briefcase, DollarSign, Layers, Calculator } from 'lucide-react';

export function MobileThumbDock() {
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
        </a>
        <a
          href="#preview-lab"
          className="flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-body)] active:scale-95 transition-transform"
        >
          <Layers className="h-4 w-4" strokeWidth={1.75} />
          <span>Styles</span>
        </a>
        <a
          href="#packages"
          className="flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--text-body)] active:scale-95 transition-transform"
        >
          <DollarSign className="h-4 w-4" strokeWidth={1.75} />
          <span>Pricing</span>
        </a>
        <a href="#estimate"
          className="flex h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[var(--brand-primary)] active:scale-95 transition-transform"
        >
          <Calculator className="h-4 w-4" strokeWidth={2} />
          <span>Estimate</span>
        </a>
      </div>
    </nav>
  );
}
