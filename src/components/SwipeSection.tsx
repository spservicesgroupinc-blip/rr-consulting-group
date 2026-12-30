import { Children, type ReactNode, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import './SwipeSection.css';

interface SwipeSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function SwipeSection({ id, title, children }: SwipeSectionProps) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = Children.count(children);

  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(false);
  const direction = useRef(1);

  useEffect(() => {
    const row = track.current;
    if (!row) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .5), { threshold: .5 });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || count < 2) return;
    const timer = window.setTimeout(() => {
      if (index === count - 1) direction.current = -1;
      if (index === 0) direction.current = 1;
      goTo(index + direction.current);
    }, id === 'packages' ? 6500 : 8000);
    return () => window.clearTimeout(timer);
  }, [count, id, index, paused, visible]);

  function step(delta: number) {
    setPaused(true);
    goTo(index + delta);
  }

  function goTo(next: number) {
    const row = track.current;
    const slide = row?.children[next] as HTMLElement | undefined;
    if (row && slide) row.scrollTo({ left: slide.offsetLeft });
  }

  return (
    <section id={id} aria-label={title} aria-roledescription="carousel" className="rr-options">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-heading)] sm:text-3xl">{title}</h2>
        <div className="flex items-center">
          <button type="button" aria-label={(paused ? 'Play ' : 'Pause ') + title}
            onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <button type="button" aria-label={'Previous ' + title} disabled={index === 0}
            onClick={() => step(-1)}><ArrowLeft size={19} /></button>
          <span aria-live={paused ? 'polite' : 'off'} className="whitespace-nowrap text-xs tabular-nums text-[var(--text-muted)]">
            {index + 1} / {count}
          </span>
          <button type="button" aria-label={'Next ' + title} disabled={index === count - 1}
            onClick={() => step(1)}><ArrowRight size={19} /></button>
        </div>
      </div>
      <div aria-hidden="true" className="rr-options-progress">
        <span style={{ width: 100 / count + '%', transform: 'translateX(' + index * 100 + '%)' }} />
      </div>
      <div ref={track} className="rr-swipe-track" data-last={index === count - 1}
        tabIndex={0} role="group" aria-label={title + ' options'}
        onPointerDown={() => setPaused(true)}
        onWheel={event => { if (event.deltaX || event.shiftKey) setPaused(true); }}
        onFocus={() => setPaused(true)}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          step(event.key === 'ArrowRight' ? 1 : -1);
        }}
        onScroll={event => {
          const row = event.currentTarget;
          const step = (row.children[1] as HTMLElement)?.offsetLeft;
          if (step) setIndex(Math.max(0, Math.min(count - 1, Math.round(row.scrollLeft / step))));
        }}>
        {Children.map(children, (child, i) => (
          <article className="rr-swipe-item" aria-roledescription="slide"
            aria-label={(i + 1) + ' of ' + count}
            onFocus={() => { if (i !== index) goTo(i); }}>
            {child}
          </article>
        ))}
      </div>
    </section>
  );
}

