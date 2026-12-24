import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Star,
  X,
} from 'lucide-react';
import { DevelopedBusiness } from '../data/rrData';

interface CaseStudySheetProps {
  business: DevelopedBusiness | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onBuildSimilar: (business: DevelopedBusiness) => void;
}

export function CaseStudySheet({
  business,
  isSaved,
  onToggleSave,
  onClose,
  onBuildSimilar,
}: CaseStudySheetProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!business) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [business]);

  if (!business) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={onClose}
        className="rr-backdrop-enter fixed inset-0 bg-black/70 backdrop-blur-xs"
      />

      {/* Full Landing Page Case Study Viewer */}
      <div className="rr-sheet-enter relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[20px] sm:rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-2xl">
        {/* Clean Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)] truncate">
              Built Landing Page · {business.category} · {business.town}
            </p>
            <h2
              id="case-study-title"
              className="font-display text-xl sm:text-2xl font-bold text-[var(--text-heading)] truncate"
            >
              {business.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(business.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save case study'}
              aria-pressed={isSaved}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.96] transition-all"
            >
              <Bookmark
                className={`h-5 w-5 ${
                  isSaved ? 'fill-[var(--brand-primary)] text-[var(--brand-primary)]' : ''
                }`}
                strokeWidth={1.75}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close monograph"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.96] transition-all"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Scrollable Full-Width Landing Page Showcase + Details */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-7">
          {/* Full 16:9 Landing Page Screenshot */}
          <div
            className="rr-edge-fade-bottom relative aspect-[16/9] w-full overflow-hidden rounded-t-[10px]"
            style={{
              backgroundColor: business.imageCanvasBg,
            }}
          >
            <img
              src={business.imageUrl}
              alt={business.imageAlt}
              className={`h-full w-full object-top ${
                business.imageFit === 'contain' ? 'object-contain' : 'object-cover'
              }`}
              style={{
                transform: business.imageScale ? `scale(${business.imageScale})` : undefined,
              }}
            />
          </div>

          {/* Outcome Summary Row */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start">
            <div className="sm:col-span-5 space-y-2">
              <p className="font-mono-num text-3xl sm:text-4xl font-bold text-[var(--status-success)]">
                {business.metricValue}
              </p>
              <p className="font-display text-lg font-bold text-[var(--text-heading)]">
                {business.headlineOutcome}
              </p>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-mono-num font-semibold text-[var(--text-heading)]">
                  {business.googleRating.toFixed(1)}
                </span>
                <span>
                  ({business.reviewCount} reviews) · {business.investmentLabel}
                </span>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-3">
              <p className="text-sm sm:text-base leading-relaxed text-[var(--text-body)]">
                {business.summary}
              </p>
              <ul className="space-y-2 text-sm text-[var(--text-body)]">
                {business.afterState.wins.map((win) => (
                  <li key={win} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]" />
                    <span>{win}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Deliverables Receipt */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Delivered Scope · {business.packageName}
            </h3>
            <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)] text-sm">
              {business.deliverables.map((row) => (
                <div
                  key={row.item}
                  className="flex items-center justify-between gap-4 py-2.5"
                >
                  <span className="text-[var(--text-body)]">{row.item}</span>
                  <span className="font-mono-num text-xs font-semibold text-[var(--gold-text)] shrink-0">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Client Quote */}
          <blockquote className="space-y-2">
            <p className="text-base font-medium leading-relaxed text-[var(--text-heading)]">
              “{business.testimonial.quote}”
            </p>
            <footer className="text-xs font-medium text-[var(--text-muted)]">
              <strong className="text-[var(--text-heading)]">
                {business.testimonial.author}
              </strong>{' '}
              — {business.testimonial.role}
            </footer>
          </blockquote>
        </div>

        {/* Sticky Footer CTA */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="text-xs text-[var(--text-muted)]">
            Want a complimentary landing page preview built for your business?
          </div>
          <button
            type="button"
            onClick={() => onBuildSimilar(business)}
            className="rr-btn-primary inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-semibold whitespace-nowrap"
          >
            <span>Build a Site Like This</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
