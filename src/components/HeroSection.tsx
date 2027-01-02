import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import './HeroSection.css';
import salon from '../assets/images/editorial_hair_salon_1798033588877.jpg';

const slides = [
  { name: 'Shop owner', src: '/photos/shop-owner-large.webp', portrait: true },
  { name: 'Neighborhood bakery', src: '/photos/bakery-large.webp', position: '88% 40%' },
  { name: 'Stylist with a client', src: salon, portrait: true },
];

export function HeroSection() {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState<boolean[]>([]);

  function finishSlide(index: number, loaded: boolean) {
    setReady(current => {
      const next = [...current];
      next[index] = loaded;
      return next;
    });
  }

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
              <img alt="" src={i === 0 || ready[i - 1] !== undefined ? slide.src : undefined} className={slide.portrait ? 'rr-hero-portrait' : undefined}
                fetchPriority={i === 0 ? 'high' : 'low'}
                onError={() => finishSlide(i, false)}
                onLoad={() => finishSlide(i, true)}
                style={slide.portrait ? undefined : { objectPosition: slide.position }}
              />
            </div>
          ))}
        </div>
        <div className="rr-hero-inner">
          <div className="rr-hero-copy">
            <h1 className="font-display font-bold tracking-[-0.04em]">
              Websites, mobile apps &<br /><span className="text-[#ffe0a1]">AI automations</span> — built for you.
            </h1>
            <p className="text-sm text-white sm:text-lg">
              From a $250 website to custom software and AI workflows. Your business owns the finished
              work — no monthly subscription.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#book" className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#bd1839] px-5 text-sm font-semibold text-white hover:bg-[#a1112e]">
                Book a free consultation <ArrowRight size={17} />
              </a>
              <a href="#contact" className="inline-flex h-12 items-center rounded-lg border border-white/35 px-5 text-sm font-semibold text-white hover:bg-white/10">
                Contact us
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
    </section>
  );
}
