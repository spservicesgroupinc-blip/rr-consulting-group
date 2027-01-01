import { useEffect } from 'react';
import { X } from 'lucide-react';
import { LEGAL_DOCUMENTS } from '../data/rrData';

interface LegalSheetProps {
  docKey: 'terms' | 'privacy' | 'support' | null;
  onClose: () => void;
}

export function LegalSheet({ docKey, onClose }: LegalSheetProps) {
  useEffect(() => {
    if (!docKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docKey, onClose]);

  if (!docKey) return null;
  const doc = LEGAL_DOCUMENTS[docKey];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <div
        onClick={onClose}
        className="rr-backdrop-enter fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
      />
      <div className="rr-sheet-enter relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] sm:rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs text-[var(--text-muted)]">
              R² Development Group LLC · {doc.updated}
            </p>
            <h2
              id="legal-sheet-title"
              className="text-lg font-extrabold text-[var(--text-heading)]"
            >
              {doc.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal sheet"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-heading)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {doc.sections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--text-heading)]">
                {section.heading}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-body)]">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--border-hairline)] px-5 py-4 sm:px-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rr-btn-primary inline-flex h-11 items-center justify-center px-5 text-sm font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
