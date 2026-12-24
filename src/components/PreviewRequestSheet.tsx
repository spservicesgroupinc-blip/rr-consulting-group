import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronsRight,
  Loader2,
  X,
} from 'lucide-react';
import {
  BusinessCategory,
  PackageId,
  POWER_UP_ADDONS,
  SERVICE_PACKAGES,
} from '../data/rrData';
import {
  buildPreviewSlug,
  calculateInvestment,
  formatCurrency,
  validatePreviewRequest,
  ValidationResult,
} from '../utils/rrLogic';
import { PreviewDraft } from './PreviewLabSection';

export interface SubmittedPreviewRecord {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  slug: string;
  packageName: string;
  estimatedTotal: number;
  createdAt: string;
}

interface PreviewRequestSheetProps {
  open: boolean;
  draft: PreviewDraft;
  onChangeDraft: (next: PreviewDraft) => void;
  onClose: () => void;
  onSubmitted: (record: SubmittedPreviewRecord) => void;
}

export function PreviewRequestSheet({
  open,
  draft,
  onChangeDraft,
  onClose,
  onSubmitted,
}: PreviewRequestSheetProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<ValidationResult['errors']>({});
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedPreviewRecord | null>(null);

  // Tactile Swipe-to-Confirm Slider State
  const [sliderProgress, setSliderProgress] = useState(0);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setErrors({});
    setIsSubmitting(false);
    setReceipt(null);
    setSliderProgress(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const estimate = useMemo(
    () => calculateInvestment(draft.packageId, draft.addonIds, false),
    [draft.packageId, draft.addonIds]
  );

  if (!open) return null;

  const submitForm = () => {
    const result = validatePreviewRequest({
      businessName: draft.businessName,
      ownerName,
      phone: draft.phone,
      email,
      town: draft.town,
      industry: draft.industry,
      packageId: draft.packageId,
      addonIds: draft.addonIds,
    });

    if (!result.isValid) {
      setErrors(result.errors);
      setShakeTrigger((n) => n + 1);
      setSliderProgress(0);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    // Snappy realistic confirmation choreography
    window.setTimeout(() => {
      const record: SubmittedPreviewRecord = {
        id: `RR-${Math.floor(100000 + Math.random() * 900000)}`,
        businessName: draft.businessName.trim(),
        ownerName: ownerName.trim(),
        phone: draft.phone.trim(),
        email: email.trim(),
        slug: buildPreviewSlug(draft.businessName),
        packageName: estimate.packageName,
        estimatedTotal: estimate.yearOneTotal,
        createdAt: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      };
      setIsSubmitting(false);
      setReceipt(record);
      setStep(3);
      onSubmitted(record);
    }, 520);
  };

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isSubmitting) return;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const usable = Math.max(1, rect.width - 52);
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left - 26) / usable));
    setSliderProgress(ratio);
  };

  const handleSliderPointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (sliderProgress >= 0.78) {
      setSliderProgress(1);
      submitForm();
    } else {
      setSliderProgress(0);
    }
  };

  const toggleAddon = (id: string) => {
    const exists = draft.addonIds.includes(id);
    const next = exists
      ? draft.addonIds.filter((x) => x !== id)
      : [...draft.addonIds, id];
    onChangeDraft({ ...draft, addonIds: next });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
    >
      <div
        onClick={onClose}
        className="rr-backdrop-enter fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
      />

      <div className="rr-sheet-enter relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[24px] sm:rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
              {step === 3
                ? 'Preview Request Confirmed'
                : `Complimentary Brand Preview · Step ${step} of 2`}
            </p>
            <h2
              id="preview-sheet-title"
              className="font-display text-xl sm:text-2xl font-bold text-[var(--text-heading)]"
            >
              {step === 1
                ? 'Choose your starting scope'
                : step === 2
                  ? 'Where should we send your live preview?'
                  : 'Your staging preview is queued'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview request"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-heading)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {step === 1 && (
            <div className="space-y-5">
              <p className="text-sm text-[var(--text-body)]">
                Your live preview is 100% free with zero obligation. Picking a package
                helps us tailor your staging build, or tap Skip to jump straight to
                contact details.
              </p>

              <div className="space-y-2">
                {SERVICE_PACKAGES.map((pkg) => {
                  const active = draft.packageId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() =>
                        onChangeDraft({ ...draft, packageId: pkg.id as PackageId })
                      }
                      aria-pressed={active}
                      className={`flex w-full items-center justify-between gap-4 rounded-[12px] border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-[var(--text-heading)]">
                          {pkg.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {pkg.cadenceLabel}
                        </p>
                      </div>
                      <span className="font-mono-num text-sm font-extrabold text-[var(--text-heading)] shrink-0">
                        {pkg.priceDisplay}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-4">
                <p className="text-xs font-semibold text-[var(--text-muted)] mb-2.5">
                  Optional Power-Up Add-Ons (tap to toggle)
                </p>
                <div className="flex flex-wrap gap-2">
                  {POWER_UP_ADDONS.map((addon) => {
                    const selected = draft.addonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        aria-pressed={selected}
                        className={`h-10 rounded-[10px] border px-3 text-xs font-semibold transition-all ${
                          selected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-body)]'
                        }`}
                      >
                        {addon.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <form
              key={shakeTrigger}
              onSubmit={(e) => {
                e.preventDefault();
                submitForm();
              }}
              noValidate
              className={`space-y-4 ${
                Object.keys(errors).length > 0 ? 'rr-shake' : ''
              }`}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-business"
                    className="block text-sm font-semibold text-[var(--text-heading)] mb-1.5"
                  >
                    Business Name *
                  </label>
                  <input
                    id="req-business"
                    type="text"
                    required
                    autoComplete="organization"
                    value={draft.businessName}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, businessName: e.target.value })
                    }
                    placeholder="Atelier Luna Hair Studio"
                    className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-heading)] focus:outline-none focus:ring-2 ${
                      errors.businessName
                        ? 'border-[var(--status-error)] focus:ring-[var(--status-error)]/25'
                        : 'border-[var(--border-strong)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20'
                    }`}
                  />
                  {errors.businessName && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-[var(--status-error)]"
                    >
                      {errors.businessName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="req-owner"
                    className="block text-sm font-semibold text-[var(--text-heading)] mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="req-owner"
                    type="text"
                    required
                    autoComplete="name"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Jordan Ellis"
                    className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-heading)] focus:outline-none focus:ring-2 ${
                      errors.ownerName
                        ? 'border-[var(--status-error)] focus:ring-[var(--status-error)]/25'
                        : 'border-[var(--border-strong)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20'
                    }`}
                  />
                  {errors.ownerName && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-[var(--status-error)]"
                    >
                      {errors.ownerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="req-phone"
                    className="block text-sm font-semibold text-[var(--text-heading)] mb-1.5"
                  >
                    Mobile Number (for SMS preview) *
                  </label>
                  <input
                    id="req-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={draft.phone}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, phone: e.target.value })
                    }
                    placeholder="(574) 555-0190"
                    className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-heading)] focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-[var(--status-error)] focus:ring-[var(--status-error)]/25'
                        : 'border-[var(--border-strong)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20'
                    }`}
                  />
                  {errors.phone && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-[var(--status-error)]"
                    >
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="req-email"
                    className="block text-sm font-semibold text-[var(--text-heading)] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="req-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@yourbusiness.com"
                    className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-heading)] focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-[var(--status-error)] focus:ring-[var(--status-error)]/25'
                        : 'border-[var(--border-strong)] focus:border-[var(--brand-primary)] focus:ring-[var(--brand-primary)]/20'
                    }`}
                  />
                  {errors.email && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-[var(--status-error)]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="req-industry"
                    className="block text-sm font-semibold text-[var(--text-heading)] mb-1.5"
                  >
                    Industry Category
                  </label>
                  <select
                    id="req-industry"
                    value={draft.industry}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        industry: e.target.value as Exclude<BusinessCategory, 'All'>,
                      })
                    }
                    className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-heading)]"
                  >
                    <option value="Salons & Beauty">Salons, Color Studios & Aesthetics</option>
                    <option value="Hospitality & Food">Cafés, Bakeries & Hospitality</option>
                    <option value="Wellness & Retail">Wellness Studios & Retail Boutiques</option>
                    <option value="Clinics">Dental, Medical & Specialty Clinics</option>
                    <option value="Home & Trades">Architectural Trades & Home Services</option>
                  </select>
                </div>
              </div>

              {/* Receipt Summary Inside Form */}
              <div className="border-t border-b border-[var(--border-hairline)] py-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Staging Preview URL</span>
                  <span className="font-mono-num font-semibold text-[var(--text-heading)]">
                    preview.rrgroup.com/{buildPreviewSlug(draft.businessName)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">
                    Preview Fee Today
                  </span>
                  <span className="font-mono-num font-bold text-[var(--status-success)]">
                    $0.00 (Complimentary)
                  </span>
                </div>
              </div>

              {/* Tactile Swipe-to-Confirm Slider + Accessible Submit Button */}
              <div className="space-y-3 pt-1">
                <div
                  ref={sliderRef}
                  onPointerDown={handleSliderPointerDown}
                  onPointerMove={handleSliderPointerMove}
                  onPointerUp={handleSliderPointerUp}
                  onPointerCancel={handleSliderPointerUp}
                  className="relative flex h-13 select-none items-center rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-1 touch-none cursor-grab active:cursor-grabbing"
                >
                  <div
                    className="absolute inset-y-1 left-1 rounded-[9px] bg-[var(--brand-primary)]/18"
                    style={{
                      width: `calc(${Math.round(sliderProgress * 100)}% + 44px)`,
                      maxWidth: 'calc(100% - 8px)',
                    }}
                  />
                  <div
                    className="relative z-10 flex h-11 w-11 items-center justify-center rounded-[9px] bg-[var(--brand-primary)] text-white shadow-sm"
                    style={{
                      transform: `translateX(${
                        sliderProgress * ((sliderRef.current?.clientWidth ?? 320) - 54)
                      }px)`,
                      transition: isDraggingRef.current
                        ? 'none'
                        : 'transform 360ms var(--ease-spring)',
                    }}
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <ChevronsRight className="h-5 w-5" />
                    )}
                  </div>
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-[var(--text-muted)]">
                    {isSubmitting
                      ? 'Assembling your preview queue…'
                      : 'Slide right to confirm free preview'}
                  </span>
                </div>

                {/* Symmetrical Button Fallback for Desktop & Screen Readers */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rr-btn-secondary inline-flex h-11 flex-1 items-center justify-center gap-1.5 px-4 text-sm font-semibold"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rr-btn-primary inline-flex h-11 flex-1 items-center justify-center gap-2 px-4 text-sm font-semibold"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting…</span>
                      </>
                    ) : (
                      <span>Confirm Free Preview</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Peak-End Confirmation Receipt */}
          {step === 3 && receipt && (
            <div
              data-testid="preview-confirmation-receipt"
              className="rr-reveal space-y-5"
            >
              <div className="flex items-start gap-3 text-[var(--status-success)]">
                <CheckCircle2 className="h-7 w-7 shrink-0" strokeWidth={2} />
                <div>
                  <h3 className="text-lg font-extrabold text-[var(--text-heading)]">
                    We’re building {receipt.businessName}’s mobile preview
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-body)]">
                    Your complimentary staging link will be texted to {receipt.phone} and
                    copied to {receipt.email}. Zero obligation until you approve it.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)] text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-muted)]">Reference ID</span>
                  <span className="font-mono-num font-semibold text-[var(--text-heading)]">
                    {receipt.id}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-muted)]">Staging URL</span>
                  <span className="font-mono-num font-semibold text-[var(--brand-primary)]">
                    preview.rrgroup.com/{receipt.slug}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-muted)]">Target Package</span>
                  <span className="font-semibold text-[var(--text-heading)]">
                    {receipt.packageName} ({formatCurrency(receipt.estimatedTotal)})
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-muted)]">Due Today</span>
                  <span className="font-mono-num font-bold text-[var(--status-success)]">
                    $0.00
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rr-btn-primary inline-flex h-12 w-full items-center justify-center px-6 text-sm font-semibold"
              >
                Done · Return to Showcase
              </button>
            </div>
          )}
        </div>

        {/* Step 1 Symmetrical Escape Hatch Footer (Skip + Continue) */}
        {step === 1 && (
          <div className="flex items-center gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rr-btn-secondary inline-flex h-11 flex-1 items-center justify-center px-4 text-sm font-semibold"
            >
              Skip
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rr-btn-primary inline-flex h-11 flex-1 items-center justify-center gap-2 px-4 text-sm font-semibold"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
