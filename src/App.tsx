import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { HeroSection } from './components/HeroSection';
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
          <a href="#top" aria-label="RR Consulting Group home"><BrandLogo size="sm" /></a>
          <button onClick={() => setIsDark(!isDark)} className="grid size-11 place-items-center"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </header>
      <main>
        <HeroSection />
        <ContactForm />
      </main>
      <footer className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 border-t border-[var(--border-hairline)] px-5 py-6 text-xs text-[var(--text-muted)]">
        <span>© {new Date().getFullYear()} RR Consulting Group Inc.</span>
        <button onClick={() => setPrivacy(true)}>Privacy policy</button>
      </footer>
      <LegalSheet docKey={privacy ? 'privacy' : null} onClose={() => setPrivacy(false)} />
    </>
  );
}

