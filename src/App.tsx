import { useEffect, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LegalSheet } from './components/LegalSheet';
import { MobileNavDrawer } from './components/MobileNavDrawer';
import { MobileThumbDock } from './components/MobileThumbDock';
import { BrandStudio } from './components/BrandStudio';
import { PricingAndAddonsSection } from './components/PricingAndAddonsSection';
import { PackageId } from './data/rrData';
import { useRevealOnScroll } from './utils/useRevealOnScroll';

function readInitialTheme(): boolean {
  if (typeof document === 'undefined') return true;
  return document.documentElement.classList.contains('dark');
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [packageId, setPackageId] = useState<PackageId>('all-in-starter');
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | 'support' | null>(
    null
  );

  const isOverlayOpen = Boolean(
    mobileDrawerOpen || legalDoc
  );
  const { ref: footerRef, visible: footerVisible } = useRevealOnScroll<HTMLElement>(0.05);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('rr-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota restrictions
    }
  }, [isDark]);

  const handleToggleAddon = (id: string) => {
    setAddonIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-body)]">
      {/* Main Interactive Shell — Smoothly scales down (~35% parallax depth) when sheets/drawers open */}
      <div
        className="rr-app-shell min-h-screen bg-[var(--bg-canvas)] pb-16 md:pb-0"
        data-parallax-active={isOverlayOpen ? 'true' : 'false'}
      >
        <Header
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        />

        <main>
          <HeroSection />
          <BrandStudio />
          <PricingAndAddonsSection
            selectedPackageId={packageId}
            selectedAddonIds={addonIds}
            onSelectPackage={setPackageId}
            onToggleAddon={handleToggleAddon}
          />
        </main>

        {/* Quiet Editorial Agency Footer with Scroll Fade-Up & Drawing Rule */}
        <footer
          ref={footerRef}
          data-visible={footerVisible ? 'true' : 'false'}
          className="rr-scroll-fade relative bg-[var(--bg-canvas)] py-12"
        >
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
            <div className="relative flex flex-col gap-8 border-b border-[var(--border-hairline)] pt-8 pb-8 md:flex-row md:items-center md:justify-between">
              <span
                aria-hidden="true"
                className="rr-line-draw absolute top-0 left-0 right-0 h-[1px] bg-[var(--border-hairline)]"
              />
              <div className="rr-stagger-up space-y-2.5">
                <BrandLogo size="md" />
                <p className="max-w-md text-sm text-[var(--text-muted)]">
                  RR Consulting Group Inc. — Multidisciplinary marketing, brand direction,
                  and custom digital foundations built for owners to own outright.
                </p>
              </div>

              <div className="rr-stagger-right flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[var(--text-body)]">
                <a href="#businesses" className="hover:text-[var(--text-heading)]">
                  Featured Work
                </a>
                <a href="#preview-lab" className="hover:text-[var(--text-heading)]">
                  Brand Studio
                </a>
                <a href="#packages" className="hover:text-[var(--text-heading)]">
                  Packages
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[var(--text-muted)]">
              <p>© {new Date().getFullYear()} RR Consulting Group Inc. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => setLegalDoc('terms')}
                  className="hover:text-[var(--text-heading)]"
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDoc('privacy')}
                  className="hover:text-[var(--text-heading)]"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setLegalDoc('support')}
                  className="hover:text-[var(--text-heading)]"
                >
                  Support & Handoff
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Thumb-Zone Bottom Dock */}
      <MobileThumbDock />
      <MobileNavDrawer
        open={mobileDrawerOpen}
        isDark={isDark}
        onClose={() => setMobileDrawerOpen(false)}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenLegal={(doc) => setLegalDoc(doc)}
      />

      <LegalSheet docKey={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
