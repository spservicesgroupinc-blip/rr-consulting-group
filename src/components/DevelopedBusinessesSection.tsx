import { type CSSProperties, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Pause,
  Play,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  BusinessCategory,
  DEVELOPED_BUSINESSES,
  DevelopedBusiness,
} from '../data/rrData';
import { filterBusinesses } from '../utils/rrLogic';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';

interface DevelopedBusinessesSectionProps {
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onInspectBusiness: (business: DevelopedBusiness) => void;
}

const CATEGORIES: BusinessCategory[] = [
  'All',
  'Salons & Beauty',
  'Hospitality & Food',
  'Wellness & Retail',
  'Clinics',
  'Home & Trades',
];

const PORTFOLIO_AUTO_MS = 7200;

export function DevelopedBusinessesSection({
  savedIds,
  onToggleSave,
  onInspectBusiness,
}: DevelopedBusinessesSectionProps) {
  const [category, setCategory] = useState<BusinessCategory>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [recentlyPoppedId, setRecentlyPoppedId] = useState<string | null>(null);
  const [autoGlide, setAutoGlide] = useState(true);
  const [trackPausedByUser, setTrackPausedByUser] = useState(false);
  const glideDirectionRef = useRef<1 | -1>(1);
  const glideRafRef = useRef<number>(0);

  const { ref: sectionRef, visible } = useRevealOnScroll<HTMLElement>(0.05);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const visibleBusinesses = filterBusinesses(DEVELOPED_BUSINESSES, category, query);

  const cancelActiveGlide = () => {
    if (glideRafRef.current) {
      cancelAnimationFrame(glideRafRef.current);
      glideRafRef.current = 0;
    }
  };

  // Slow, velvety cubic ease-in-out horizontal scroll (1650ms) — zero jerky jump
  const smoothGlideTo = (el: HTMLDivElement, targetLeft: number, durationMs = 1650) => {
    cancelActiveGlide();
    const startLeft = el.scrollLeft;
    const distance = targetLeft - startLeft;
    if (Math.abs(distance) < 2) return;

    const prevSnap = el.style.scrollSnapType;
    const prevBehavior = el.style.scrollBehavior;
    el.style.scrollSnapType = 'none';
    el.style.scrollBehavior = 'auto';

    const startTime = performance.now();
    const stepFrame = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Smooth sine/cubic ease-in-out (never linear)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      el.scrollLeft = startLeft + distance * eased;

      if (t < 1) {
        glideRafRef.current = requestAnimationFrame(stepFrame);
      } else {
        el.scrollLeft = targetLeft;
        el.style.scrollSnapType = prevSnap;
        el.style.scrollBehavior = prevBehavior;
        glideRafRef.current = 0;
      }
    };

    glideRafRef.current = requestAnimationFrame(stepFrame);
  };

  useEffect(() => () => cancelActiveGlide(), []);

  const getStepWidth = (el: HTMLDivElement) => {
    const firstCard = el.querySelector<HTMLElement>('article');
    if (firstCard) {
      return firstCard.offsetWidth + 32; // card width + gap-8 (32px)
    }
    return Math.min(572, el.clientWidth * 0.85);
  };

  const scrollTrackByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = getStepWidth(el);
    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = Math.max(0, Math.min(maxScroll, el.scrollLeft + direction * step));
    smoothGlideTo(el, target, 1200);
  };

  const scrollToSlide = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const step = getStepWidth(el);
    const maxScroll = el.scrollWidth - el.clientWidth;
    smoothGlideTo(el, Math.min(maxScroll, index * step), 1350);
    setActiveSlide(index);
  };

  // Slow automatic side-to-side horizontal glide across client landing pages (bounces smoothly L->R and R->L)
  useEffect(() => {
    if (!visible || !autoGlide || trackPausedByUser || query.trim().length > 0) return;
    if (visibleBusinesses.length <= 1) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 12) return;

      const step = getStepWidth(el);
      const current = el.scrollLeft;

      if (glideDirectionRef.current === 1 && current >= maxScroll - 24) {
        glideDirectionRef.current = -1;
      } else if (glideDirectionRef.current === -1 && current <= 24) {
        glideDirectionRef.current = 1;
      }

      const nextLeft = Math.max(
        0,
        Math.min(maxScroll, current + glideDirectionRef.current * step)
      );
      smoothGlideTo(el, nextLeft, 1750);
    }, PORTFOLIO_AUTO_MS);

    return () => {
      window.clearInterval(timer);
      cancelActiveGlide();
    };
  }, [visible, autoGlide, trackPausedByUser, query, visibleBusinesses.length]);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || visibleBusinesses.length === 0) return;
    const step = getStepWidth(el);
    const idx = Math.round(el.scrollLeft / Math.max(1, step));
    setActiveSlide(Math.max(0, Math.min(visibleBusinesses.length - 1, idx)));
  };

  const handleBookmarkClick = (id: string) => {
    onToggleSave(id);
    setRecentlyPoppedId(id);
    window.setTimeout(() => {
      setRecentlyPoppedId((curr) => (curr === id ? null : curr));
    }, 450);
  };

  const handleOpenSearch = () => {
    setSearchOpen(true);
    window.setTimeout(() => searchInputRef.current?.focus(), 90);
  };

  const handleResetFilters = () => {
    setCategory('All');
    setQuery('');
    setActiveSlide(0);
    glideDirectionRef.current = 1;
    trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="businesses"
      ref={sectionRef}
      data-visible={visible ? 'true' : 'false'}
      className="rr-scroll-fade overflow-x-clip border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-20 sm:py-26"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Open Editorial Header with Directional Stagger */}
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
                Built Client Websites
              </p>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text-heading)] sm:text-[42px] sm:leading-[1.08]">
              Real landing pages we’ve designed across every local industry.
            </h2>
            <p className="text-[16px] leading-[1.6] text-[var(--text-body)]">
              Swipe across actual client sites—from heavy equipment and hair studios to
              bakeries, wellness houses, boutiques, and clinics. Click any landing page to
              inspect the full scope.
            </p>
          </div>

          {/* Search, Auto-Glide Toggle & Arrow Controls */}
          <div
            className="rr-stagger-right flex items-center gap-2 self-start lg:self-end"
            style={{ '--stagger-delay': '120ms' } as CSSProperties}
          >
            <div
              className="flex items-center overflow-hidden border-b border-[var(--border-strong)] transition-all duration-300"
              style={{
                width: searchOpen || query ? '240px' : '44px',
                transitionTimingFunction: 'var(--ease-spring)',
              }}
            >
              {searchOpen || query ? (
                <div className="flex h-11 w-full items-center gap-2">
                  <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search RFE, salon, dental…"
                    aria-label="Search developed client businesses"
                    className="w-full bg-transparent text-sm text-[var(--text-heading)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSearchOpen(false);
                    }}
                    aria-label="Clear and close search"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-heading)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenSearch}
                  aria-label="Search client portfolio"
                  className="inline-flex h-11 w-11 items-center justify-center text-[var(--text-body)] hover:text-[var(--text-heading)] transition-colors"
                >
                  <Search className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setAutoGlide((v) => !v)}
              aria-label={
                autoGlide
                  ? 'Pause automatic side-to-side portfolio slide'
                  : 'Resume automatic side-to-side portfolio slide'
              }
              aria-pressed={autoGlide}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.96] transition-all"
            >
              {autoGlide ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollTrackByCard(-1)}
                aria-label="Scroll client showcase left"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.96] transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrackByCard(1)}
                aria-label="Scroll client showcase right"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.96] transition-all"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Borderless Underline Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter developed businesses by industry"
          className="rr-stagger-up mt-8 flex items-center gap-6 overflow-x-auto border-b border-[var(--border-hairline)] scrollbar-none"
          style={{ '--stagger-delay': '160ms' } as CSSProperties}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat);
                  setActiveSlide(0);
                  glideDirectionRef.current = 1;
                  trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                }}
                className={`relative h-11 shrink-0 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? 'text-[var(--text-heading)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-heading)]'
                }`}
              >
                {cat}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] transition-opacity duration-200"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    opacity: active ? 1 : 0,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Zero-Result Defensive State */}
        {visibleBusinesses.length === 0 ? (
          <div
            data-testid="zero-results-state"
            className="mt-10 border-b border-[var(--border-hairline)] py-12 text-left sm:flex sm:items-center sm:justify-between gap-6"
          >
            <div className="space-y-1.5">
              <h3 className="font-display text-2xl font-bold text-[var(--text-heading)]">
                No matching landing pages for “{query}”
              </h3>
              <p className="text-sm text-[var(--text-body)]">
                Try searching for RFE, salon, bakehouse, pilates, ceramics, dental, or reset
                filters to see all 6 built landing pages.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rr-btn-primary mt-5 sm:mt-0 inline-flex h-11 shrink-0 items-center justify-center gap-2 px-5 text-sm font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <>
            {/* Full-Bleed Borderless Auto-Sliding Horizontal Landing-Page Showcase Track */}
            <div
              ref={trackRef}
              onScroll={handleTrackScroll}
              onWheel={cancelActiveGlide}
              onMouseEnter={() => {
                cancelActiveGlide();
                setTrackPausedByUser(true);
              }}
              onMouseLeave={() => setTrackPausedByUser(false)}
              onTouchStart={() => {
                cancelActiveGlide();
                setTrackPausedByUser(true);
              }}
              onFocus={() => setTrackPausedByUser(true)}
              onBlur={() => setTrackPausedByUser(false)}
              data-testid="businesses-swipe-track"
              data-autoglide={autoGlide ? 'true' : 'false'}
              className="rr-swipe-track mt-10 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 gap-8 pb-4"
            >
              {visibleBusinesses.map((biz, idx) => {
                const isSaved = savedIds.includes(biz.id);
                return (
                  <article
                    key={biz.id}
                    className="rr-swipe-item rr-stagger-up rr-hover-lift group flex w-[86vw] sm:w-[490px] lg:w-[540px] flex-col"
                    style={
                      {
                        '--stagger-delay': `${220 + Math.min(idx, 4) * 140}ms`,
                      } as CSSProperties
                    }
                  >
                    {/* Pure 16:9 Landing Page Screenshot — NO box border, soft bottom fade into canvas */}
                    <div className="relative w-full">
                      <button
                        type="button"
                        onClick={() => onInspectBusiness(biz)}
                        aria-label={`Inspect ${biz.name} landing page`}
                        className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                      >
                        <div
                          className="rr-edge-fade-bottom relative aspect-[16/9] w-full overflow-hidden rounded-t-[8px]"
                          style={{
                            backgroundColor: biz.imageCanvasBg,
                          }}
                        >
                          <img
                            src={biz.imageUrl}
                            alt={biz.imageAlt}
                            className={`h-full w-full object-top transition-transform duration-700 group-hover:scale-[1.03] ${
                              biz.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                            }`}
                            style={{
                              transform: biz.imageScale
                                ? `scale(${biz.imageScale})`
                                : undefined,
                              transitionTimingFunction: 'var(--ease-spring)',
                            }}
                          />
                        </div>
                      </button>

                      {/* Quiet Save Toggle */}
                      <button
                        type="button"
                        onClick={() => handleBookmarkClick(biz.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${biz.name} from saved references`
                            : `Save ${biz.name} for reference`
                        }
                        aria-pressed={isSaved}
                        className={`absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-black/50 text-white backdrop-blur-xs transition-all duration-150 hover:bg-black/70 active:scale-[0.94] ${
                          recentlyPoppedId === biz.id ? 'rr-pop' : ''
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${
                            isSaved
                              ? 'fill-[var(--brand-primary)] text-[var(--brand-primary)]'
                              : 'text-white'
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>
                    </div>

                    {/* Open Unboxed Editorial Caption Flowing Beneath the Screenshot */}
                    <div className="mt-4 flex items-start justify-between gap-4 border-t border-[var(--border-hairline)] pt-4 transition-colors duration-300 group-hover:border-[var(--border-strong)]">
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-[var(--text-muted)]">
                          <span className="font-mono-num text-[var(--gold-text)] mr-1.5">
                            0{idx + 1}
                          </span>
                          {biz.category} · {biz.town}
                        </p>
                        <h3 className="font-display text-xl font-bold text-[var(--text-heading)] transition-colors group-hover:text-[var(--brand-primary)]">
                          {biz.name}
                        </h3>
                        <p className="text-sm text-[var(--text-body)]">
                          <span className="font-mono-num font-semibold text-[var(--status-success)]">
                            {biz.metricValue}
                          </span>{' '}
                          {biz.metricLabel} · {biz.investmentLabel}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectBusiness(biz)}
                        className="inline-flex h-11 shrink-0 items-center gap-1 text-xs font-semibold text-[var(--text-heading)] hover:text-[var(--brand-primary)] transition-colors"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Interactive Progress Dots */}
            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {visibleBusinesses.map((biz, idx) => (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Jump to ${biz.name}`}
                    className="flex h-6 items-center py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-full"
                  >
                    <span
                      className="block h-1.5 rounded-full transition-all duration-300"
                      style={{
                        width: idx === activeSlide ? '28px' : '7px',
                        backgroundColor:
                          idx === activeSlide
                            ? 'var(--brand-primary)'
                            : 'var(--border-strong)',
                        transitionTimingFunction: 'var(--ease-spring)',
                      }}
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Showing {visibleBusinesses.length} of {DEVELOPED_BUSINESSES.length} built
                landing pages · {autoGlide && !trackPausedByUser ? 'Auto-sliding' : 'Swipe or use arrows'}
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
