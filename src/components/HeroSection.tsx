import { ArrowRight } from 'lucide-react';
import { AGENCY_CAPABILITIES, BRAND_ASSETS } from '../data/rrData';

export function HeroSection() {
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
                We design websites, build booking tools, and help local businesses
                show customers what they offer and how to reach them.
              </p>
            </div>

            {/* Symmetrical Primary & Secondary CTAs */}
            <div
              className="rr-reveal flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ animationDelay: '660ms' }}
            >
              <a href="#packages"
                className="rr-btn-primary group inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
              >
                <span>Explore packages</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </a>

              <a
                href="#preview-lab"
                className="rr-btn-secondary inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>Try brand styles</span>
              </a>
            </div>

          </div>
          <figure id="businesses" className="lg:col-span-7 scroll-mt-24">
            <a href={BRAND_ASSETS.rfeScreenshot} aria-label="View full RFE Foam Equipment screenshot">
              <img className="w-full rounded-xl border border-[var(--border-hairline)]" src={BRAND_ASSETS.rfeScreenshot} alt="RFE Foam Equipment website showing equipment, training and shop support" />
            </a>
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <strong className="text-[var(--text-heading)]">RFE Foam Equipment</strong>
              <a className="text-sm underline underline-offset-4" href={BRAND_ASSETS.rfeScreenshot}>View full screenshot</a>
            </figcaption>
          </figure>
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
