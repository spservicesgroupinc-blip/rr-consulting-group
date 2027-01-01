import { useEffect, useRef } from 'react';
import { ArrowUpRight, Moon, Phone, Sun, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { requestTopic } from './ServicesSection';

interface NavDrawerProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const LINKS = [
  { index: '01', label: 'What we build', href: '#services' },
  { index: '02', label: 'Our work', href: '#work' },
  { index: '03', label: 'Book a free consultation', href: '#book' },
  { index: '04', label: 'Let’s talk', href: '#contact' },
  { index: '05', label: 'Free AI audit', href: '#contact', topic: 'Free AI audit' },
];

const INBOX = 'spservicesgroupinc@gmail.com';

const SMOOTH = '[transition-timing-function:var(--ease-snappy)] motion-reduce:transition-none';

export function NavDrawer({ open, onClose, isDark, onToggleTheme }: NavDrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Focus management, Escape, focus trap and background scroll lock.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('a[href], button')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, [open]);

  /** Anchor navigation: unlock the page before the browser scrolls, then close. */
  function navigate(topic?: string) {
    if (topic) requestTopic(topic);
    document.body.style.overflow = '';
    onClose();
  }

  return (
    <div inert={!open} className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-[var(--bg-canvas)]/70 backdrop-blur-[2px] transition-opacity duration-[480ms] [transition-timing-function:var(--ease-exit)] motion-reduce:transition-none ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        ref={panelRef}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={`absolute inset-y-0 right-0 flex w-[min(88vw,25rem)] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-soft)] transition-transform duration-[720ms] ${SMOOTH} ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.97] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Site" className="flex-1 overflow-y-auto px-6 py-6">
          <ul className="grid">
            {LINKS.map((link, i) => (
              <li
                key={link.index}
                className={`border-b border-[var(--border-hairline)] transition-[transform,opacity] duration-[650ms] ${SMOOTH} ${
                  open ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
                }`}
                style={{ transitionDelay: open ? `${180 + i * 110}ms` : '0ms' }}
              >
                <a
                  href={link.href}
                  onClick={() => navigate(link.topic)}
                  className="group flex items-center gap-4 py-5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--brand-primary)]"
                >
                  <span aria-hidden="true" className="text-xs font-semibold tabular-nums text-[var(--gold-text)]">
                    {link.index}
                  </span>
                  <span className="font-display text-[1.35rem] font-bold leading-snug tracking-tight text-[var(--text-heading)] transition-colors duration-150 group-hover:text-[var(--brand-primary)]">
                    {link.label}
                  </span>
                  <ArrowUpRight
                    size={20}
                    aria-hidden="true"
                    className="ml-auto shrink-0 -translate-x-1 translate-y-1 text-[var(--brand-primary)] opacity-0 transition-[transform,opacity] duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid gap-4 border-t border-[var(--border-hairline)] px-6 py-6">
          <a href="tel:+12604149691" className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-[var(--gold-tint)] text-[var(--gold-text)]">
              <Phone size={18} strokeWidth={1.75} />
            </span>
            <span>
              <span className="block text-xs font-semibold text-[var(--text-muted)]">Call or text Ryan</span>
              <span className="block font-display text-lg font-bold tracking-tight text-[var(--text-heading)] transition-colors duration-150 group-hover:text-[var(--brand-primary)]">
                (260) 414-9691
              </span>
            </span>
          </a>
          <a
            href={'mailto:' + INBOX}
            className="text-sm underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
          >
            {INBOX}
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-full border border-[var(--border-hairline)] px-4 text-sm font-semibold text-[var(--text-body)] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            {isDark ? <Sun size={16} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={16} strokeWidth={1.75} aria-hidden="true" />}
            {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          </button>
        </div>
      </aside>
    </div>
  );
}
