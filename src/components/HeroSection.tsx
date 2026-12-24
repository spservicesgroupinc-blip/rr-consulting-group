import { type MouseEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
} from 'lucide-react';
import {
  AGENCY_CAPABILITIES,
  DEVELOPED_BUSINESSES,
  DevelopedBusiness,
} from '../data/rrData';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';

interface HeroSectionProps {
  onOpenPreviewSheet: () => void;
  onInspectBusiness: (business: DevelopedBusiness) => void;
}

const HERO_WORLDS = DEVELOPED_BUSINESSES.filter((b) => b.featuredInHero);
const AUTO_ADVANCE_MS = 8500;

export function HeroSection({
  onOpenPreviewSheet,
  onInspectBusiness,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [stageHovered, setStageHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [metricsReady, setMetricsReady] = useState(false);

  const activeBiz = HERO_WORLDS[activeIndex] ?? DEVELOPED_BUSINESSES[0];
  const isPaused = !autoPlay || stageHovered;

  // Slow, smooth count-up arrival on hero proof metrics
  useEffect(() => {
    const id = window.setTimeout(() => setMetricsReady(true), 360);
    return () => window.clearTimeout(id);
  }, []);

  const industriesCount = useAnimatedNumber(metricsReady ? 6 : 0, 1400, true);
  const ownershipPct = useAnimatedNumber(metricsReady ? 100 : 0, 1650, true);

  // Slow, calm automatic side-to-side client crossfade (pauses cleanly on hover/manual pause)
  useEffect(() => {
    if (isPaused || HERO_WORLDS.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_WORLDS.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleSelectWorld = (nextIdx: number) => {
    if (nextIdx === activeIndex) return;
    setActiveIndex(nextIdx);
  };

  const handleStep = (delta: -1 | 1) => {
    setActiveIndex((prev) => (prev + delta + HERO_WORLDS.length) % HERO_WORLDS.length);
  };

  const handleStageMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = (e.clientX - rect.left) / rect.width - 0.5;
    const yNorm = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-yNorm * 3.5).toFixed(2)),
      ry: Number((xNorm * 4.5).toFixed(2)),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  // Duplicate capabilities once for seamless continuous side-to-side glide
  const ribbonItems = [...AGENCY_CAPABILITIES, ...AGENCY_CAPABILITIES];

  return (
    <section
      id="top"
      className="relative overflow-x-clip bg-[var(--bg-canvas)]"
    >
      {/* Subtle GPU-Composited Ambient Light Wash (Slow 22s breathing) */}
      <div
        aria-hidden="true"
        className="rr-ambient-glow pointer-events-none absolute -top-24 right-[-6%] h-[540px] w-[640px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(244, 63, 94, 0.14) 0%, rgba(212, 164, 67, 0.08) 45%, transparent 72%)',
        }}
      />

      {/* Seamless Open Full-Screen Hero */}
      <div className="relative mx-auto max-w-[1360px] px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-10 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Open Editorial Copy with Slow Masked Line-by-Line Reveal */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <div className="rr-reveal flex items-center gap-3">
                <span className="h-[1.5px] w-7 bg-[var(--gold-rule)]" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                  Marketing & Business Development
                </p>
              </div>

              <h1 className="font-display text-[38px] leading-[1.06] font-bold tracking-[-0.035em] text-[var(--text-heading)] sm:text-[48px] lg:text-[54px]">
                <span className="block overflow-hidden pb-0.5">
                  <span className="rr-mask-line" style={{ animationDelay: '120ms' }}>
                    Brands local markets
                  </span>
                </span>
                <span className="block overflow-hidden pb-0.5">
                  <span className="rr-mask-line" style={{ animationDelay: '280ms' }}>
                    can’t ignore—and you
                  </span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span
                    className="rr-mask-line text-[var(--brand-primary)]"
                    style={{ animationDelay: '440ms' }}
                  >
                    own every pixel.
                  </span>
                </span>
              </h1>

              <p
                className="rr-reveal max-w-lg text-[16px] sm:text-[17px] leading-[1.6] text-[var(--text-body)]"
                style={{ animationDelay: '520ms' }}
              >
                From flagship hair salons and wellness studios to hospitality, retail
                boutiques, clinics, and equipment leaders—RR Consulting Group designs
                custom websites you preview live before spending a dollar.
              </p>
            </div>

            {/* Symmetrical Primary & Secondary CTAs */}
            <div
              className="rr-reveal flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: '660ms' }}
            >
              <button
                type="button"
                onClick={onOpenPreviewSheet}
                className="rr-btn-primary group inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
              >
                <span>Get Free Live Preview</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </button>

              <a
                href="#businesses"
                className="rr-btn-secondary inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>View Built Sites</span>
              </a>
            </div>

            {/* Open Unboxed Metrics Row with Slow Count-Up */}
            <div
              className="rr-reveal border-t border-[var(--border-hairline)] pt-5"
              style={{ animationDelay: '780ms' }}
            >
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="font-mono-num text-xl font-bold text-[var(--text-heading)]">
                    $0
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Monthly retainer fee
                  </p>
                </div>
                <div>
                  <p className="font-mono-num text-xl font-bold text-[var(--text-heading)]">
                    {industriesCount}+
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Industries developed
                  </p>
                </div>
                <div>
                  <p className="font-mono-num text-xl font-bold text-[var(--text-heading)]">
                    {ownershipPct}%
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Client-owned assets
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Unboxed Full-Bleed Zero-Flash Crossfading Landing Page Stage */}
          <div
            data-testid="hero-world-stage"
            data-active-world={activeBiz.id}
            data-autoplay={autoPlay ? 'true' : 'false'}
            onMouseEnter={() => setStageHovered(true)}
            onMouseLeave={() => {
              setStageHovered(false);
              handleStageMouseLeave();
            }}
            className="rr-reveal lg:col-span-7 space-y-4"
            style={{ animationDelay: '260ms' }}
          >
            {/* All 4 Hero Landing Pages Stay Mounted & Crossfade Smoothly Over 1400ms (Zero Flash!) */}
            <button
              type="button"
              onClick={() => onInspectBusiness(activeBiz)}
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              aria-label={`Inspect full ${activeBiz.name} landing page`}
              className="group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              style={{ perspective: '1400px' }}
            >
              <div
                className="rr-edge-fade-bottom relative aspect-[16/9] w-full overflow-hidden rounded-t-[10px] transition-transform duration-700 will-change-transform"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transitionTimingFunction: 'var(--ease-spring)',
                }}
              >
                {HERO_WORLDS.map((world, idx) => {
                  const isActive = idx === activeIndex;
                  const offsetX = isActive ? '0%' : idx < activeIndex ? '-3.5%' : '3.5%';
                  return (
                    <div
                      key={world.id}
                      aria-hidden={!isActive}
                      className="rr-crossfade-layer absolute inset-0"
                      style={{
                        backgroundColor: world.imageCanvasBg,
                        opacity: isActive ? 1 : 0,
                        transform: `translate3d(${offsetX}, 0, 0) scale(${isActive ? 1 : 1.018})`,
                        zIndex: isActive ? 2 : 1,
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                    >
                      <img
                        src={world.imageUrl}
                        alt={world.imageAlt}
                        className={`h-full w-full object-top transition-transform duration-1000 group-hover:scale-[1.02] ${
                          world.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                        }`}
                        style={{
                          transform: world.imageScale
                            ? `scale(${world.imageScale})`
                            : undefined,
                          transitionTimingFunction: 'var(--ease-spring)',
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </button>

            {/* Open Caption Line + Directional Controls + Auto-Progress Tabs */}
            <div className="flex flex-col gap-4 pt-1">
              <div
                key={`caption-${activeBiz.id}`}
                className="rr-stage-morph flex items-start justify-between gap-4"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="text-base font-bold text-[var(--text-heading)]">
                      {activeBiz.name}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {activeBiz.category} · {activeBiz.town}
                    </span>
                  </div>
                  <p className="font-mono-num text-xs font-semibold text-[var(--status-success)]">
                    {activeBiz.headlineOutcome}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onInspectBusiness(activeBiz)}
                  className="group inline-flex h-11 shrink-0 items-center gap-1 text-xs font-semibold text-[var(--text-heading)] hover:text-[var(--brand-primary)] transition-colors whitespace-nowrap"
                >
                  <span>Full Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>

              {/* Borderless Auto-Progress Underline Tabs + Subtle Playback Controls */}
              <div className="flex items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-3">
                <div
                  role="tablist"
                  aria-label="Featured client landing pages"
                  className="flex items-center gap-6 overflow-x-auto scrollbar-none"
                >
                  {HERO_WORLDS.map((world, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={world.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => handleSelectWorld(idx)}
                        className={`relative h-11 shrink-0 pb-1 text-xs font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                          selected
                            ? 'text-[var(--text-heading)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
                        }`}
                      >
                        <span
                          className="mr-1.5 font-mono-num text-[11px]"
                          style={{
                            color: selected ? 'var(--brand-primary)' : 'var(--text-muted)',
                          }}
                        >
                          0{idx + 1}
                        </span>
                        {world.shortLabel}
                        {/* Subtle base track */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--border-hairline)]"
                          style={{ opacity: selected ? 1 : 0 }}
                        />
                        {/* Animated progress sweep filling while active */}
                        {selected && (
                          <span
                            key={`prog-${activeIndex}-${autoPlay}`}
                            aria-hidden="true"
                            data-paused={isPaused ? 'true' : 'false'}
                            className="rr-auto-progress absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--brand-primary)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Compact Slide Controls */}
                <div className="hidden sm:flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    aria-label={autoPlay ? 'Pause automatic hero slideshow' : 'Play automatic hero slideshow'}
                    aria-pressed={autoPlay}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[var(--text-muted)] hover:text-[var(--text-heading)] hover:bg-[var(--bg-subtle)] active:scale-[0.95] transition-all"
                  >
                    {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous featured client site"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[var(--text-muted)] hover:text-[var(--text-heading)] hover:bg-[var(--bg-subtle)] active:scale-[0.95] transition-all"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next featured client site"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[var(--text-muted)] hover:text-[var(--text-heading)] hover:bg-[var(--bg-subtle)] active:scale-[0.95] transition-all"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Automatic Side-to-Side Gliding Capabilities Ribbon (Pauses on Hover, Zero Linear Easing) */}
      <div className="border-t border-[var(--border-hairline)] overflow-hidden">
        <div className="rr-edge-fade-x mx-auto max-w-[1440px] py-7">
          <div className="rr-glide-ribbon flex w-max items-center gap-12 px-6 sm:px-10">
            {ribbonItems.map((cap, idx) => (
              <div
                key={`${cap.index}-${idx}`}
                className="flex shrink-0 items-baseline gap-3 whitespace-nowrap"
              >
                <p className="text-xs font-semibold text-[var(--text-heading)]">
                  <span className="mr-1.5 font-mono-num text-[var(--gold-text)]">
                    {cap.index}
                  </span>
                  {cap.label}
                </p>
                <span className="text-xs text-[var(--text-muted)]">· {cap.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
