import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { BookingSection } from './components/BookingSection';
import { ContactForm } from './components/ContactForm';
import { LegalSheet } from './components/LegalSheet';

export default function App() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [privacy, setPrivacy] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try { localStorage.setItem('rr-theme', isDark ? 'dark' : 'light'); } catch { /* Storage disabled */ }
  }, [isDark]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-8">
          <a href="#top" aria-label="R² Development Group home"><BrandLogo size="sm" /></a>
          <div className="flex items-center gap-2">
            <a href="#book"
              className="hidden h-10 items-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:inline-flex sm:h-9 sm:px-3.5">
              Book a consultation
            </a>
            <button onClick={() => setIsDark(!isDark)} className="grid size-11 place-items-center"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {isDark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <HeroSection />
        <ServicesSection />
        <BookingSection />
        <ContactForm />
      </main>
      <footer className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 border-t border-[var(--border-hairline)] px-5 py-6 text-xs text-[var(--text-muted)]">
        <span>© {new Date().getFullYear()} R² Development Group LLC</span>
        <button onClick={() => setPrivacy(true)}>Privacy policy</button>
      </footer>
      <LegalSheet docKey={privacy ? 'privacy' : null} onClose={() => setPrivacy(false)} />
    </>
  );
}

