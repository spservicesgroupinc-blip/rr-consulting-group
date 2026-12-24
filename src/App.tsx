import { useEffect, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { CaseStudySheet } from './components/CaseStudySheet';
import { DevelopedBusinessesSection } from './components/DevelopedBusinessesSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LegalSheet } from './components/LegalSheet';
import { MobileNavDrawer } from './components/MobileNavDrawer';
import { MobileThumbDock } from './components/MobileThumbDock';
import { PreviewDraft, PreviewLabSection } from './components/PreviewLabSection';
import {
  PreviewRequestSheet,
  SubmittedPreviewRecord,
} from './components/PreviewRequestSheet';
import { PricingAndAddonsSection } from './components/PricingAndAddonsSection';
import { BRAND_ASSETS, DevelopedBusiness, PackageId } from './data/rrData';
import { useRevealOnScroll } from './utils/useRevealOnScroll';

const DEFAULT_DRAFT: PreviewDraft = {
  businessName: 'Atelier Luna Hair Studio',
  town: 'Carmel, IN',
  phone: '(317) 555-0190',
  industry: 'Salons & Beauty',
  aestheticId: 'editorial-luxury',
  packageId: 'all-in-starter',
  addonIds: ['online-booking'],
};

function readInitialTheme(): boolean {
  if (typeof document === 'undefined') return true;
  return document.documentElement.classList.contains('dark');
}

function readSavedIds(): string[] {
  try {
    const raw = localStorage.getItem('rr-saved-businesses');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readRecentRequests(): SubmittedPreviewRecord[] {
  try {
    const raw = localStorage.getItem('rr-preview-requests');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [savedIds, setSavedIds] = useState<string[]>(readSavedIds);
  const [draft, setDraft] = useState<PreviewDraft>(DEFAULT_DRAFT);
  const [recentRequests, setRecentRequests] =
    useState<SubmittedPreviewRecord[]>(readRecentRequests);

  // Overlay states driving ~35% context-preserving parallax backdrop
  const [inspectedBusiness, setInspectedBusiness] =
    useState<DevelopedBusiness | null>(null);
  const [previewSheetOpen, setPreviewSheetOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | 'support' | null>(
    null
  );

  const isOverlayOpen = Boolean(
    inspectedBusiness || previewSheetOpen || mobileDrawerOpen || legalDoc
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

  useEffect(() => {
    try {
      localStorage.setItem('rr-saved-businesses', JSON.stringify(savedIds));
    } catch {
      // Ignore
    }
  }, [savedIds]);

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenPreviewSheet = (packageId?: PackageId) => {
    if (packageId) {
      setDraft((prev) => ({ ...prev, packageId }));
    }
    setPreviewSheetOpen(true);
  };

  const handleBuildSimilar = (biz: DevelopedBusiness) => {
    setInspectedBusiness(null);
    setDraft((prev) => ({
      ...prev,
      industry: biz.category,
      aestheticId: biz.aestheticStyle,
      packageId: biz.packageId,
    }));
    window.setTimeout(() => setPreviewSheetOpen(true), 120);
  };

  const handleToggleAddon = (addonId: string) => {
    setDraft((prev) => {
      const exists = prev.addonIds.includes(addonId);
      return {
        ...prev,
        addonIds: exists
          ? prev.addonIds.filter((id) => id !== addonId)
          : [...prev.addonIds, addonId],
      };
    });
  };

  const handleSubmitted = (record: SubmittedPreviewRecord) => {
    setRecentRequests((prev) => {
      const next = [record, ...prev].slice(0, 5);
      try {
        localStorage.setItem('rr-preview-requests', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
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
          onOpenPreviewSheet={() => handleOpenPreviewSheet()}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
          savedCount={savedIds.length}
        />

        <main>
          <HeroSection
            onOpenPreviewSheet={() => handleOpenPreviewSheet()}
            onInspectBusiness={(biz) => setInspectedBusiness(biz)}
          />

          <DevelopedBusinessesSection
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onInspectBusiness={(biz) => setInspectedBusiness(biz)}
          />

          <PreviewLabSection
            draft={draft}
            onChangeDraft={setDraft}
            onLaunchRequestWithDraft={() => handleOpenPreviewSheet()}
          />

          <PricingAndAddonsSection
            selectedPackageId={draft.packageId}
            selectedAddonIds={draft.addonIds}
            onSelectPackage={(packageId) =>
              setDraft((prev) => ({ ...prev, packageId }))
            }
            onToggleAddon={handleToggleAddon}
            onOpenPreviewSheet={handleOpenPreviewSheet}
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
                  Client Work
                </a>
                <a href="#preview-lab" className="hover:text-[var(--text-heading)]">
                  Brand Studio
                </a>
                <a href="#packages" className="hover:text-[var(--text-heading)]">
                  Packages
                </a>
                <a
                  href={BRAND_ASSETS.rateSheetPdfPath}
                  download="RR-Consulting-Group-Rate-Sheet.pdf"
                  className="hover:text-[var(--text-heading)]"
                >
                  Rate Sheet PDF
                </a>
              </div>
            </div>

            {recentRequests.length > 0 && (
              <div className="border-b border-[var(--border-hairline)] py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  Recent preview request saved:{' '}
                  <strong className="text-[var(--text-heading)]">
                    {recentRequests[0].businessName}
                  </strong>{' '}
                  ({recentRequests[0].id})
                </span>
                <span className="font-mono-num">
                  preview.rrgroup.com/{recentRequests[0].slug}
                </span>
              </div>
            )}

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
      <MobileThumbDock
        savedCount={savedIds.length}
        onOpenPreviewSheet={() => handleOpenPreviewSheet()}
      />

      {/* Spring-Animated Drawers & Modal Sheets */}
      <CaseStudySheet
        business={inspectedBusiness}
        isSaved={inspectedBusiness ? savedIds.includes(inspectedBusiness.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setInspectedBusiness(null)}
        onBuildSimilar={handleBuildSimilar}
      />

      <PreviewRequestSheet
        open={previewSheetOpen}
        draft={draft}
        onChangeDraft={setDraft}
        onClose={() => setPreviewSheetOpen(false)}
        onSubmitted={handleSubmitted}
      />

      <MobileNavDrawer
        open={mobileDrawerOpen}
        isDark={isDark}
        savedIds={savedIds}
        onClose={() => setMobileDrawerOpen(false)}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenPreviewSheet={() => handleOpenPreviewSheet()}
        onInspectBusiness={(biz) => setInspectedBusiness(biz)}
        onOpenLegal={(doc) => setLegalDoc(doc)}
      />

      <LegalSheet docKey={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
