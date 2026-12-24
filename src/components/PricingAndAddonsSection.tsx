import { type CSSProperties, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  CARE_PASS_INFO,
  PackageId,
  POWER_UP_ADDONS,
  SERVICE_PACKAGES,
} from '../data/rrData';
import { calculateInvestment, formatCurrency } from '../utils/rrLogic';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';

interface PricingAndAddonsSectionProps {
  selectedPackageId: PackageId;
  selectedAddonIds: string[];
  onSelectPackage: (id: PackageId) => void;
  onToggleAddon: (id: string) => void;
  onOpenPreviewSheet: (packageId?: PackageId) => void;
}

export function PricingAndAddonsSection({
  selectedPackageId,
  selectedAddonIds,
  onSelectPackage,
  onToggleAddon,
  onOpenPreviewSheet,
}: PricingAndAddonsSectionProps) {
  const [includeCarePass, setIncludeCarePass] = useState(true);
  const [activePackageSlide, setActivePackageSlide] = useState(1);
  const packagesTrackRef = useRef<HTMLDivElement | null>(null);

  const { ref: sectionRef, visible } = useRevealOnScroll<HTMLElement>(0.05);
  const { ref: addonsRef, visible: addonsVisible } = useRevealOnScroll<HTMLDivElement>(0.06);

  const breakdown = useMemo(
    () => calculateInvestment(selectedPackageId, selectedAddonIds, includeCarePass),
    [selectedPackageId, selectedAddonIds, includeCarePass]
  );

  // Smoothly roll investment receipt figures whenever package, add-ons, or care pass changes
  const animatedBase = useAnimatedNumber(breakdown.packageBase, 1050, addonsVisible);
  const animatedAddons = useAnimatedNumber(breakdown.addonsSetupTotal, 1050, addonsVisible);
  const animatedYearOne = useAnimatedNumber(breakdown.yearOneTotal, 1200, addonsVisible);
  const animatedYearTwo = useAnimatedNumber(breakdown.yearTwoOptionalTotal, 1050, addonsVisible);

  const scrollPackages = (direction: -1 | 1) => {
    const el = packagesTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 340, behavior: 'smooth' });
  };

  const handlePackagesScroll = () => {
    const el = packagesTrackRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / 320);
    setActivePackageSlide(Math.max(0, Math.min(SERVICE_PACKAGES.length - 1, idx)));
  };

  return (
    <section
      id="packages"
      ref={sectionRef}
      data-visible={visible ? 'true' : 'false'}
      className="rr-scroll-fade overflow-x-clip border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-20 sm:py-26"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 space-y-20">
        {/* Part 1: Open Architectural Rate Sheet Columns with Cascading Slide-Up */}
        <div>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div
              className="rr-stagger-up max-w-2xl space-y-3"
              style={{ '--stagger-delay': '40ms' } as CSSProperties}
            >
              <div className="flex items-center gap-3">
                <span
                  className="rr-line-draw h-[1.5px] w-7 bg-[var(--gold-rule)]"
                  aria-hidden="true"
                />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                  Transparent Built-to-Own Rate Sheet
                </p>
              </div>
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-heading)] sm:text-[42px] sm:leading-[1.08]">
                Agency-grade craft. Zero forever retainers.
              </h2>
              <p className="text-[16px] leading-[1.6] text-[var(--text-body)]">
                Pay once or split into three simple payments—never trapped in $500/month
                agency subscriptions. Select any tier below to calculate your exact scope.
              </p>
            </div>

            <div
              className="rr-stagger-right flex items-center gap-2.5 self-start lg:self-end"
              style={{ '--stagger-delay': '120ms' } as CSSProperties}
            >
              <a
                href={BRAND_ASSETS.rateSheetPdfPath}
                download="RR-Consulting-Group-Rate-Sheet.pdf"
                className="rr-btn-secondary inline-flex h-11 items-center gap-2 px-4 text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                <Download className="h-4 w-4 text-[var(--gold-text)]" />
                <span>Download Rate Sheet PDF</span>
              </a>

              <div className="hidden md:flex lg:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollPackages(-1)}
                  aria-label="Scroll packages left"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollPackages(1)}
                  aria-label="Scroll packages right"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Open Hairline-Top Architectural Columns (Sequential Cascade + Hover Lift) */}
          <div
            ref={packagesTrackRef}
            onScroll={handlePackagesScroll}
            className="rr-swipe-track mt-12 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 gap-8 pb-3 lg:overflow-visible"
          >
            {SERVICE_PACKAGES.map((pkg, idx) => {
              const selected = selectedPackageId === pkg.id;
              const isPopular = Boolean(pkg.badgeText);

              return (
                <div
                  key={pkg.id}
                  className="rr-swipe-item rr-stagger-up rr-hover-lift relative flex w-[82vw] sm:w-[330px] lg:w-auto flex-col justify-between pt-6"
                  style={
                    {
                      '--stagger-delay': `${180 + idx * 140}ms`,
                    } as CSSProperties
                  }
                >
                  {/* Animated Drawing Top Rule */}
                  <span
                    aria-hidden="true"
                    className="rr-line-draw absolute top-0 left-0 right-0 h-[2px] transition-colors duration-500"
                    style={
                      {
                        '--stagger-delay': `${220 + idx * 140}ms`,
                        backgroundColor: selected
                          ? 'var(--brand-primary)'
                          : isPopular
                            ? 'var(--gold-rule)'
                            : 'var(--border-hairline)',
                      } as CSSProperties
                    }
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[var(--gold-text)]">
                        {pkg.index}
                      </span>
                      {pkg.badgeText ? (
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--brand-primary)]">
                          {pkg.badgeText}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Built to Own
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-[var(--text-heading)]">
                      {pkg.name}
                    </h3>

                    <div className="mt-3 border-b border-[var(--border-hairline)] pb-4">
                      <span className="font-mono-num text-2xl sm:text-[28px] font-bold text-[var(--text-heading)]">
                        {pkg.priceDisplay}
                      </span>
                    </div>

                    <p className="mt-3 text-xs font-semibold text-[var(--text-heading)]">
                      {pkg.cadenceLabel}
                    </p>
                    <p className="mt-2 text-sm leading-[1.55] text-[var(--text-body)]">
                      {pkg.summary}
                    </p>

                    {/* Deliverables Receipt List */}
                    <div className="mt-5 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] text-xs">
                      {pkg.deliverables.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-2 py-2.5"
                        >
                          <span className="text-[var(--text-body)]">{row.label}</span>
                          <span className="font-mono-num font-semibold text-[var(--text-heading)] shrink-0">
                            {row.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectPackage(pkg.id)}
                      aria-pressed={selected}
                      className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                        selected
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'rr-btn-secondary'
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Selected in Estimator</span>
                        </>
                      ) : (
                        <span>Select {pkg.name}</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile swipe dots */}
          <div className="mt-2 flex items-center gap-1.5 lg:hidden" aria-hidden="true">
            {SERVICE_PACKAGES.map((pkg, idx) => (
              <span
                key={pkg.id}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: idx === activePackageSlide ? '24px' : '6px',
                  backgroundColor:
                    idx === activePackageSlide
                      ? 'var(--brand-primary)'
                      : 'var(--border-strong)',
                  transitionTimingFunction: 'var(--ease-spring)',
                }}
              />
            ))}
          </div>

          {/* Optional Year 2+ Care Pass Open Strip */}
          <div
            className="rr-stagger-up mt-10 flex flex-col gap-4 border-t border-b border-[var(--border-hairline)] py-5 sm:flex-row sm:items-center sm:justify-between"
            style={{ '--stagger-delay': '420ms' } as CSSProperties}
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-text)]" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[var(--text-heading)]">
                  {CARE_PASS_INFO.name} ({CARE_PASS_INFO.priceDisplay})
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-body)]">
                  {CARE_PASS_INFO.summary}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={includeCarePass}
              onClick={() => setIncludeCarePass((v) => !v)}
              className={`h-11 shrink-0 rounded-[10px] border px-4 text-xs font-semibold transition-all active:scale-[0.97] ${
                includeCarePass
                  ? 'border-[var(--gold-rule)] text-[var(--text-heading)]'
                  : 'border-[var(--border-strong)] text-[var(--text-muted)]'
              }`}
            >
              {includeCarePass ? 'Included in Year 2 Est.' : 'Self-Host Year 2 ($0)'}
            </button>
          </div>
        </div>

        {/* Part 2: Optional Power-Up Add-Ons + Open Live Investment Receipt (Dedicated Scroll Reveal) */}
        <div
          id="addons"
          ref={addonsRef}
          data-visible={addonsVisible ? 'true' : 'false'}
          className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start"
        >
          {/* Left 7 Columns: 5 Published Power-Up Add-Ons Cascading Up */}
          <div className="lg:col-span-7 space-y-5">
            <div
              className="rr-stagger-up space-y-2"
              style={{ '--stagger-delay': '30ms' } as CSSProperties}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                Optional Power-Up Add-Ons
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-heading)]">
                Automate bookings, reviews & after-hours leads.
              </h3>
              <p className="text-sm text-[var(--text-body)]">
                Toggle any add-on to preview its exact impact on your transparent built-to-own
                estimate.
              </p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
              {POWER_UP_ADDONS.map((addon, idx) => {
                const active = selectedAddonIds.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    className="rr-stagger-left py-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between transition-colors duration-200"
                    style={
                      {
                        '--stagger-delay': `${140 + idx * 120}ms`,
                      } as CSSProperties
                    }
                  >
                    <div className="space-y-1.5 pr-2">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h4 className="text-base font-bold text-[var(--text-heading)]">
                          {addon.name}
                        </h4>
                        <span className="font-mono-num text-xs font-semibold text-[var(--gold-text)]">
                          {addon.investmentDisplay}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                          · {addon.cadenceNote}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--text-body)]">
                        {addon.description}
                      </p>
                      {active && (
                        <p className="rr-stage-morph pt-1 text-xs text-[var(--status-success)]">
                          Live behavior: {addon.sampleResponse}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleAddon(addon.id)}
                      aria-pressed={active}
                      className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[10px] border px-4 text-xs font-semibold transition-all duration-200 active:scale-[0.96] sm:min-w-[116px] ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-strong)] bg-transparent text-[var(--text-heading)] hover:border-[var(--text-muted)]'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add Power-Up</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Columns: Sticky Investment Receipt Sliding In From Right */}
          <div
            className="rr-stagger-right lg:col-span-5 lg:sticky lg:top-24 lg:border-l lg:border-[var(--border-hairline)] lg:pl-10 space-y-5"
            style={{ '--stagger-delay': '180ms' } as CSSProperties}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
                  Live Investment Receipt
                </p>
                <h4 className="mt-0.5 font-display text-2xl font-bold text-[var(--text-heading)]">
                  {breakdown.packageName}
                </h4>
              </div>
              <Sparkles className="h-5 w-5 text-[var(--gold-rule)]" />
            </div>

            <div className="divide-y divide-[var(--border-hairline)] text-sm">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-[var(--text-body)]">
                  Base Package ({breakdown.packageName})
                </span>
                <span className="font-mono-num font-semibold text-[var(--text-heading)]">
                  {formatCurrency(animatedBase)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-[var(--text-body)]">
                  Selected Power-Ups ({breakdown.selectedAddonNames.length})
                </span>
                <span className="font-mono-num font-semibold text-[var(--text-heading)]">
                  {formatCurrency(animatedAddons)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <span className="font-semibold text-[var(--text-heading)]">
                  Estimated Year 1 Total
                </span>
                <span
                  data-testid="estimator-year-one-total"
                  className="font-mono-num text-2xl font-bold text-[var(--text-heading)]"
                >
                  {formatCurrency(animatedYearOne)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--text-muted)]">Payment Options</span>
                <span className="font-medium text-[var(--text-body)] text-right">
                  {breakdown.splitPaymentLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--text-muted)]">
                  Optional Year 2 Renewal
                </span>
                <span className="font-mono-num font-semibold text-[var(--text-heading)]">
                  {breakdown.yearTwoOptionalTotal > 0
                    ? `${formatCurrency(animatedYearTwo)}/yr`
                    : '$0 (Clean Self-Host Handoff)'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--text-muted)]">
                  Due Today for Live Preview
                </span>
                <span className="font-mono-num font-bold text-[var(--status-success)]">
                  $0.00
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenPreviewSheet(selectedPackageId)}
                className="rr-btn-primary group inline-flex h-12 w-full items-center justify-center gap-2 px-5 text-sm font-semibold"
              >
                <span>Request Free Preview with This Scope</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <p className="text-xs text-[var(--text-muted)]">
                No payment required today. Inspect your custom preview on your own phone first.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
