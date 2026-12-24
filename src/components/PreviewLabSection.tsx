import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  MapPin,
  Pause,
  Phone,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  AESTHETIC_PRESETS,
  AestheticDirectionId,
  BusinessCategory,
  PackageId,
  POWER_UP_ADDONS,
} from '../data/rrData';
import {
  buildPreviewSlug,
  calculateInvestment,
  estimateMonthlyCalls,
  formatCurrency,
} from '../utils/rrLogic';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';

export interface PreviewDraft {
  businessName: string;
  town: string;
  phone: string;
  industry: Exclude<BusinessCategory, 'All'>;
  aestheticId: AestheticDirectionId;
  packageId: PackageId;
  addonIds: string[];
}

interface PreviewLabSectionProps {
  draft: PreviewDraft;
  onChangeDraft: (next: PreviewDraft) => void;
  onLaunchRequestWithDraft: () => void;
}

const INDUSTRY_OPTIONS: Array<{
  value: Exclude<BusinessCategory, 'All'>;
  label: string;
  sampleCta: string;
  sampleSubtitle: string;
}> = [
  {
    value: 'Salons & Beauty',
    label: 'Salons, Color Studios & Aesthetics',
    sampleCta: 'Reserve Your Chair',
    sampleSubtitle: 'Dimensional Color, Signature Cuts & Bespoke Care',
  },
  {
    value: 'Hospitality & Food',
    label: 'Cafés, Bakeries & Hospitality',
    sampleCta: 'Reserve Table or Pre-Order',
    sampleSubtitle: 'Craft Espresso, Daily Bake List & Seasonal Menu',
  },
  {
    value: 'Wellness & Retail',
    label: 'Wellness Studios & Retail Boutiques',
    sampleCta: 'Claim Intro Pass',
    sampleSubtitle: 'Curated Studio Sessions & Modern Objects',
  },
  {
    value: 'Clinics',
    label: 'Dental, Medical & Specialty Clinics',
    sampleCta: 'Request New Patient Visit',
    sampleSubtitle: 'Modern Care & 2-Minute Mobile Patient Intake',
  },
  {
    value: 'Home & Trades',
    label: 'Equipment, Trades & Builders',
    sampleCta: 'Call Shop Direct',
    sampleSubtitle: 'Straightforward Equipment, Service & Full Shop Backing',
  },
];

const STYLE_CYCLE_MS = 7500;

export function PreviewLabSection({
  draft,
  onChangeDraft,
  onLaunchRequestWithDraft,
}: PreviewLabSectionProps) {
  const [simulatedTap, setSimulatedTap] = useState(false);
  const [autoCycleStyles, setAutoCycleStyles] = useState(true);
  const [panelHovered, setPanelHovered] = useState(false);
  const { ref: sectionRef, visible } = useRevealOnScroll<HTMLElement>(0.05);

  const draftRef = useRef(draft);
  draftRef.current = draft;
  const onChangeDraftRef = useRef(onChangeDraft);
  onChangeDraftRef.current = onChangeDraft;

  // Gently auto-cycle visual directions when in view so the live canvas showcases all 4 styles
  useEffect(() => {
    if (!visible || !autoCycleStyles || panelHovered) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      const curr = draftRef.current;
      const idx = AESTHETIC_PRESETS.findIndex((p) => p.id === curr.aestheticId);
      const nextPreset = AESTHETIC_PRESETS[(idx + 1) % AESTHETIC_PRESETS.length];
      onChangeDraftRef.current({ ...curr, aestheticId: nextPreset.id });
    }, STYLE_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [visible, autoCycleStyles, panelHovered]);

  const activePreset =
    AESTHETIC_PRESETS.find((p) => p.id === draft.aestheticId) ?? AESTHETIC_PRESETS[0];

  const activeIndustry =
    INDUSTRY_OPTIONS.find((opt) => opt.value === draft.industry) ?? INDUSTRY_OPTIONS[0];

  const slug = useMemo(() => buildPreviewSlug(draft.businessName), [draft.businessName]);
  const investment = useMemo(
    () => calculateInvestment(draft.packageId, draft.addonIds, false),
    [draft.packageId, draft.addonIds]
  );
  const projection = useMemo(
    () => estimateMonthlyCalls(28, draft.addonIds),
    [draft.addonIds]
  );

  const animatedCalls = useAnimatedNumber(projection.projectedCalls, 1100, visible);
  const animatedLift = useAnimatedNumber(projection.liftPercent, 1100, visible);
  const animatedYearOne = useAnimatedNumber(investment.yearOneTotal, 1200, visible);

  const selectedAddons = useMemo(
    () => POWER_UP_ADDONS.filter((a) => draft.addonIds.includes(a.id)),
    [draft.addonIds]
  );

  const toggleAddon = (id: string) => {
    setAutoCycleStyles(false);
    const exists = draft.addonIds.includes(id);
    onChangeDraft({
      ...draft,
      addonIds: exists
        ? draft.addonIds.filter((item) => item !== id)
        : [...draft.addonIds, id],
    });
  };

  return (
    <section
      id="preview-lab"
      ref={sectionRef}
      data-visible={visible ? 'true' : 'false'}
      className="rr-scroll-fade overflow-x-clip border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-20 sm:py-26"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Section Heading with Staggered Fade-Up + Animated Hairline */}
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
              Complimentary Preview Configurator
            </p>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-heading)] sm:text-[42px] sm:leading-[1.08]">
            Configure your free custom preview before spending a dollar.
          </h2>
          <p className="text-[16px] leading-[1.6] text-[var(--text-body)]">
            Choose a visual direction, enter your business details, and layer any booking or
            lead-capture tools—we build your working preview free and text the link straight
            to your phone.
          </p>
        </div>

        {/* Open Hairline-Divided Full-Screen Split with Converging Left/Right Reveals */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start border-t border-[var(--border-hairline)] pt-10">
          {/* Left Column: Slides in from Left */}
          <div
            className="rr-stagger-left lg:col-span-6 space-y-8"
            style={{ '--stagger-delay': '130ms' } as CSSProperties}
          >
            {/* Step 1: Visual Direction */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-heading)]">
                  01 · Visual Direction
                </span>
                <button
                  type="button"
                  onClick={() => setAutoCycleStyles((v) => !v)}
                  aria-pressed={autoCycleStyles}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[10px] px-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-heading)] transition-colors"
                >
                  {autoCycleStyles ? (
                    <>
                      <Pause className="h-3 w-3 text-[var(--brand-primary)]" />
                      <span>Auto-cycling styles</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Auto-cycle styles</span>
                    </>
                  )}
                </button>
              </div>

              <div
                role="radiogroup"
                aria-label="Choose brand aesthetic direction"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {AESTHETIC_PRESETS.map((preset) => {
                  const selected = draft.aestheticId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setAutoCycleStyles(false);
                        onChangeDraft({ ...draft, aestheticId: preset.id });
                        setSimulatedTap(false);
                      }}
                      className={`rr-hover-lift flex items-start justify-between gap-3 border-b pb-3 pt-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                        selected
                          ? 'border-[var(--brand-primary)]'
                          : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold transition-colors ${
                            selected
                              ? 'text-[var(--brand-primary)]'
                              : 'text-[var(--text-heading)]'
                          }`}
                        >
                          {preset.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {preset.vibe}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)]"
                      >
                        <span
                          className="h-full w-1/2"
                          style={{ backgroundColor: preset.surfaceBg }}
                        />
                        <span
                          className="h-full w-1/2"
                          style={{ backgroundColor: preset.accentColor }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Business Details */}
            <div className="space-y-4">
              <span className="block text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-heading)]">
                02 · Your Business Details
              </span>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="lab-business-name"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]"
                  >
                    Business Name
                  </label>
                  <input
                    id="lab-business-name"
                    type="text"
                    value={draft.businessName}
                    onFocus={() => setAutoCycleStyles(false)}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, businessName: e.target.value })
                    }
                    placeholder="Atelier Luna Hair Studio"
                    className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-transparent px-3.5 text-sm text-[var(--text-heading)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lab-town"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]"
                  >
                    City / Market
                  </label>
                  <input
                    id="lab-town"
                    type="text"
                    value={draft.town}
                    onFocus={() => setAutoCycleStyles(false)}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, town: e.target.value })
                    }
                    placeholder="Carmel, IN"
                    className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-transparent px-3.5 text-sm text-[var(--text-heading)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lab-industry"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]"
                  >
                    Industry Category
                  </label>
                  <select
                    id="lab-industry"
                    value={draft.industry}
                    onFocus={() => setAutoCycleStyles(false)}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        industry: e.target.value as Exclude<BusinessCategory, 'All'>,
                      })
                    }
                    className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-heading)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                  >
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lab-phone"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]"
                  >
                    Primary Phone
                  </label>
                  <input
                    id="lab-phone"
                    type="tel"
                    value={draft.phone}
                    onFocus={() => setAutoCycleStyles(false)}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, phone: e.target.value })
                    }
                    placeholder="(317) 555-0190"
                    className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-transparent px-3.5 text-sm text-[var(--text-heading)] focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Power-Ups */}
            <div className="space-y-3">
              <span className="block text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-heading)]">
                03 · Optional Conversion Power-Ups
              </span>
              <div className="flex flex-wrap gap-2">
                {POWER_UP_ADDONS.map((addon) => {
                  const active = draft.addonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      aria-pressed={active}
                      className={`inline-flex h-11 items-center gap-2 rounded-[10px] border px-3.5 text-xs font-semibold transition-all duration-200 active:scale-[0.96] ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-body)] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      <span>{addon.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Slides in from Right with Live Morphing Brand Direction Canvas */}
          <div
            data-testid="live-brand-studio-preview"
            data-aesthetic={activePreset.id}
            onMouseEnter={() => setPanelHovered(true)}
            onMouseLeave={() => setPanelHovered(false)}
            className="rr-stagger-right lg:col-span-6 lg:border-l lg:border-[var(--border-hairline)] lg:pl-12 space-y-6"
            style={{ '--stagger-delay': '220ms' } as CSSProperties}
          >
            {/* Dynamic Velvety Morphing Direction Strip (Never unmounts — zero flash!) */}
            <div
              className="rr-edge-fade-bottom rounded-t-[10px] p-6 sm:p-8"
              style={{
                backgroundColor: activePreset.surfaceBg,
                color: activePreset.bodyColor,
                transition:
                  'background-color 1400ms var(--ease-spring), color 1400ms var(--ease-spring)',
              }}
            >
              <div
                className="flex items-center justify-between gap-4 pb-4 border-b"
                style={{ borderColor: activePreset.borderColor }}
              >
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: activePreset.accentColor }}
                >
                  {activePreset.sampleEyebrow}
                </span>
                <span className="font-mono-num text-xs opacity-75">
                  preview.rrgroup.com/{slug}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <h3
                  className="font-display text-2xl sm:text-3xl leading-[1.12] font-bold tracking-[-0.03em]"
                  style={{ color: activePreset.headingColor }}
                >
                  {draft.businessName.trim() || 'Your Brand Name'}
                </h3>

                <p className="text-sm leading-relaxed" style={{ color: activePreset.bodyColor }}>
                  {activeIndustry.sampleSubtitle} — crafted for{' '}
                  {draft.town.trim() || 'your local market'} with instant mobile booking
                  and verified Google visibility.
                </p>

                <div
                  className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs"
                  style={{ color: activePreset.bodyColor }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" style={{ color: activePreset.accentColor }} />
                    <span>{draft.town.trim() || 'Your City'} · Verified Pin</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-num">
                    <Phone className="h-3.5 w-3.5" style={{ color: activePreset.accentColor }} />
                    <span>{draft.phone.trim() || '(555) 010-0000'}</span>
                  </span>
                </div>
              </div>

              <div className="mt-6 pb-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setAutoCycleStyles(false);
                    setSimulatedTap((v) => !v);
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-sm font-semibold transition-transform active:scale-[0.97]"
                  style={{
                    backgroundColor: activePreset.accentColor,
                    color: activePreset.accentText,
                  }}
                >
                  {simulatedTap ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Preview Flow Active</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4" />
                      <span>{activeIndustry.sampleCta}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Active Power-Ups + Smoothly Animated Receipt Totals */}
            <div className="space-y-5">
              {selectedAddons.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--gold-text)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Included in preview:
                  </span>
                  <span>{selectedAddons.map((a) => a.name).join(' · ')}</span>
                </div>
              )}

              <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)] text-sm">
                <div className="flex items-center justify-between py-3">
                  <span className="text-[var(--text-muted)]">
                    Projected Monthly Inquiries
                  </span>
                  <span className="font-mono-num font-bold text-[var(--status-success)]">
                    ~{animatedCalls}/mo (+{animatedLift}%)
                  </span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-[var(--text-muted)]">
                    Estimated Built-to-Own Total ({investment.packageName})
                  </span>
                  <span className="font-mono-num font-bold text-[var(--text-heading)]">
                    {formatCurrency(animatedYearOne)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-[var(--text-muted)]">
                    Cost for Complimentary Preview Today
                  </span>
                  <span className="font-mono-num font-bold text-[var(--status-success)]">
                    $0.00
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchRequestWithDraft}
                className="rr-btn-primary group inline-flex h-12 w-full items-center justify-center gap-2 px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>Build My Real Free Preview</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
