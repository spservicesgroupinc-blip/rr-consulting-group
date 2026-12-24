import { useEffect } from 'react';
import {
  Bookmark,
  Download,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { BRAND_ASSETS, DEVELOPED_BUSINESSES, DevelopedBusiness } from '../data/rrData';
import { BrandLogo } from './BrandLogo';

interface MobileNavDrawerProps {
  open: boolean;
  isDark: boolean;
  savedIds: string[];
  onClose: () => void;
  onToggleTheme: () => void;
  onOpenPreviewSheet: () => void;
  onInspectBusiness: (business: DevelopedBusiness) => void;
  onOpenLegal: (doc: 'terms' | 'privacy' | 'support') => void;
}

export function MobileNavDrawer({
  open,
  isDark,
  savedIds,
  onClose,
  onToggleTheme,
  onOpenPreviewSheet,
  onInspectBusiness,
  onOpenLegal,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const savedBusinesses = DEVELOPED_BUSINESSES.filter((b) =>
    savedIds.includes(b.id)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation menu"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        className="rr-backdrop-enter fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
      />

      <div className="rr-drawer-enter relative z-10 flex h-full w-[86vw] max-w-sm flex-col justify-between border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-heading)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          <nav aria-label="Mobile sections" className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {[
              { href: '#businesses', label: 'Developed Businesses' },
              { href: '#preview-lab', label: 'Live Preview Lab' },
              { href: '#packages', label: 'Packages & Pricing' },
              { href: '#addons', label: 'Power-Up Add-Ons' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex min-h-[52px] items-center justify-between text-base font-semibold text-[var(--text-heading)]"
              >
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          {/* Saved Inspiration Section */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5" />
                Saved Case Studies
              </span>
              <span className="font-mono-num">{savedBusinesses.length}</span>
            </div>

            {savedBusinesses.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Bookmark any developed business card to save it here for quick reference.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                {savedBusinesses.map((biz) => (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspectBusiness(biz);
                    }}
                    className="flex min-h-[48px] w-full items-center justify-between gap-2 py-2.5 text-left text-sm"
                  >
                    <span className="font-semibold text-[var(--text-heading)] truncate">
                      {biz.name}
                    </span>
                    <span className="font-mono-num text-xs text-[var(--status-success)] shrink-0">
                      {biz.metricValue}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme + Printable PDF + Legal Links */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              className="rr-btn-secondary flex h-11 w-full items-center justify-between px-4 text-sm font-semibold"
            >
              <span>Appearance</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </span>
            </button>

            <a
              href={BRAND_ASSETS.rateSheetPdfPath}
              download="RR-Consulting-Group-Rate-Sheet.pdf"
              className="rr-btn-secondary flex h-11 w-full items-center justify-between px-4 text-sm font-semibold"
            >
              <span>Download Rate Sheet (PDF)</span>
              <Download className="h-4 w-4 text-[var(--text-muted)]" />
            </a>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--text-muted)] pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLegal('terms');
              }}
              className="hover:text-[var(--text-heading)] underline-offset-4 hover:underline"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLegal('privacy');
              }}
              className="hover:text-[var(--text-heading)] underline-offset-4 hover:underline"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLegal('support');
              }}
              className="hover:text-[var(--text-heading)] underline-offset-4 hover:underline"
            >
              Support & Handoff
            </button>
          </div>
        </div>

        {/* Lower Thumb-Zone CTA inside Drawer */}
        <div className="border-t border-[var(--border-hairline)] p-5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPreviewSheet();
            }}
            className="rr-btn-primary inline-flex h-12 w-full items-center justify-center px-5 text-sm font-semibold"
          >
            Request Free Live Preview
          </button>
        </div>
      </div>
    </div>
  );
}
