import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { AGENCY_CAPABILITIES, BRAND_ASSETS } from '../data/rrData';
import './HeroSection.css';

// Unsplash sources: JS5dEcIYpxI, rOvpex8XDeU, TSyD0nGc0Bs, respectively.
const slides = [
  { name: 'Business consultation', src: '/hero/consultation.webp', position: '78% center' },
  { name: 'Performance review', src: '/hero/presentation.webp', position: '60% center' },
  { name: 'Strategy planning', src: '/hero/planning.webp', position: '52% center' },
];

export function HeroSection() {
  const ribbonItems = [...AGENCY_CAPABILITIES, ...AGENCY_CAPABILITIES];
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState<boolean[]>([]);

  function show(index: number) {
    if (active === index) return;
    setPrevious(active);
    setActive(index);
  }

  useEffect(() => {
    const next = (active + 1) % slides.length;
    if (paused || !ready[next]) return;
    const timer = window.setTimeout(() => {
      setPrevious(active);
      setActive(next);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [active, paused, ready]);

  return (
    <section id="top" className="scroll-mt-16 overflow-x-clip">
      <div className="rr-hero">
        <div className="rr-hero-images" aria-hidden="true">
          {slides.map((slide, i) => (
            <div key={slide.src} className={i === active ? 'is-current' : i === previous ? 'is-previous' : ''}>
              <img alt="" src={slide.src}
                fetchPriority={i === 0 ? 'high' : 'low'}
                onLoad={() => setReady(current => {
                  const next = [...current];
                  next[i] = true;
                  return next;
                })}
                style={{ objectPosition: slide.position }}
              />
            </div>
          ))}
        </div>
        <div className="rr-hero-inner">
          <div className="rr-hero-copy">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#ffe0a1]">
              <span className="h-px w-7 bg-current" />Marketing &amp; Business Development
            </p>
            <h1 className="font-display font-bold tracking-[-0.045em]">
              Brands local markets<br />can’t ignore—and you<br />own every pixel.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
              We design websites, build booking tools, and help local businesses
              show customers what they offer and how to reach them.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#packages" className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#bd1839] px-5 text-sm font-semibold text-white hover:bg-[#a1112e]">
                Explore packages <ArrowRight size={17} />
              </a>
              <a href="#preview-lab" className="inline-flex h-12 items-center rounded-lg border border-white/60 bg-black/20 px-5 text-sm font-semibold hover:bg-white/15">
                Try brand styles
              </a>
            </div>
          </div>
          <div role="group" aria-label="Background photos" className="flex items-center gap-1">
            {slides.map((slide, i) => (
              <button key={slide.src} type="button" disabled={!ready[i]} aria-label={slide.name}
                aria-pressed={i === active} onClick={() => show(i)} className="group grid size-11 place-items-center">
                <span className="h-[3px] w-10 rounded-full bg-white/40 group-aria-pressed:bg-white" />
              </button>
            ))}
            <button type="button" onClick={() => setPaused(value => !value)}
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className="grid size-11 place-items-center">
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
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
    <figure id="businesses" className="mx-auto max-w-5xl px-5 py-12 scroll-mt-24">
      <a href={BRAND_ASSETS.rfeScreenshot} aria-label="View full RFE Foam Equipment screenshot">
        <img className="w-full rounded-xl border border-[var(--border-hairline)]" loading="lazy" src={BRAND_ASSETS.rfeScreenshot} alt="RFE Foam Equipment website showing equipment, training and shop support" />
      </a>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <strong className="text-[var(--text-heading)]">RFE Foam Equipment</strong>
        <a className="text-sm underline underline-offset-4" href={BRAND_ASSETS.rfeScreenshot}>View full screenshot</a>
      </figcaption>
    </figure>
    </section>
  );
}
