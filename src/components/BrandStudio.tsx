import { useState } from 'react';
import { AESTHETIC_PRESETS } from '../data/rrData';

export function BrandStudio() {
  const [style, setStyle] = useState(AESTHETIC_PRESETS[0]);
  const [name, setName] = useState('');
  return (
    <section id="preview-lab" className="mx-auto grid max-w-[1360px] scroll-mt-16 items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-10">
      <div className="space-y-5">
        <h2 className="font-display text-3xl font-bold text-[var(--text-heading)]">Brand Studio</h2>
        <p>Try your business name in four different color palettes.</p>
        <label className="block text-sm font-semibold">
          Business name
          <input value={name} maxLength={80} onChange={event => setName(event.target.value)}
            className="mt-2 block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          {AESTHETIC_PRESETS.map(option => (
            <button key={option.id} type="button" aria-pressed={option.id === style.id}
              className="rr-btn-secondary min-h-12 p-2 text-sm aria-pressed:ring-2 aria-pressed:ring-[var(--brand-primary)]"
              onClick={() => setStyle(option)}>{option.name}</button>
          ))}
        </div>
      </div>
      <div className="min-w-0 rounded-xl border p-8 sm:p-12" style={{ background: style.surfaceBg, borderColor: style.borderColor, color: style.bodyColor }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: style.accentColor }}>{style.name}</p>
        <p className="my-6 text-4xl font-bold [overflow-wrap:anywhere]" style={{ color: style.headingColor, fontFamily: style.useSerifHeading ? 'Georgia, serif' : 'inherit' }}>
          {name.trim() || 'Your business name'}
        </p>
        <p>{style.vibe}</p>
        <div className="mt-6 flex gap-3">{[style.headingColor, style.bodyColor, style.accentColor].map(color =>
          <span key={color} className="h-8 flex-1 rounded" style={{ background: color }} title={color} />)}</div>
      </div>
    </section>
  );
}
