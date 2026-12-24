import { Menu, Moon, Sun } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ScrollProgressBar } from './ScrollProgressBar';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenPreviewSheet: () => void;
  onOpenMobileDrawer: () => void;
  savedCount: number;
}

export function Header({
  isDark,
  onToggleTheme,
  onOpenPreviewSheet,
  onOpenMobileDrawer,
  savedCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <ScrollProgressBar />
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean Brand wordmark */}
        <a
          href="#top"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-[10px]"
          aria-label="RR Consulting Group home"
        >
          <BrandLogo size="md" />
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-[13px] font-semibold tracking-[0.02em] text-[var(--text-muted)]"
        >
          <a
            href="#businesses"
            className="whitespace-nowrap shrink-0 py-2 text-[var(--text-body)] hover:text-[var(--text-heading)] transition-colors duration-150 relative after:absolute after:bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[var(--brand-primary)] hover:after:w-full after:transition-all after:duration-200"
          >
            Client Work
          </a>
          <a
            href="#preview-lab"
            className="whitespace-nowrap shrink-0 py-2 text-[var(--text-body)] hover:text-[var(--text-heading)] transition-colors duration-150 relative after:absolute after:bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[var(--brand-primary)] hover:after:w-full after:transition-all after:duration-200"
          >
            Brand Studio
          </a>
          <a
            href="#packages"
            className="whitespace-nowrap shrink-0 py-2 text-[var(--text-body)] hover:text-[var(--text-heading)] transition-colors duration-150 relative after:absolute after:bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[var(--brand-primary)] hover:after:w-full after:transition-all after:duration-200"
          >
            Packages
          </a>
          <a
            href="#addons"
            className="whitespace-nowrap shrink-0 py-2 text-[var(--text-body)] hover:text-[var(--text-heading)] transition-colors duration-150 relative after:absolute after:bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[var(--brand-primary)] hover:after:w-full after:transition-all after:duration-200"
          >
            Add-Ons
          </a>
        </nav>

        {/* Zone 3: Theme toggle + Primary action (and mobile menu button on small screens) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rr-tooltip-trigger inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:text-[var(--text-heading)] hover:border-[var(--border-strong)] active:scale-[0.97] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            {isDark ? <Sun className="h-5 w-5" strokeWidth={1.75} /> : <Moon className="h-5 w-5" strokeWidth={1.75} />}
            <span
              role="tooltip"
              className="rr-tooltip-bubble hidden md:block absolute top-full mt-2 right-0 whitespace-nowrap rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-heading)] shadow-sm"
            >
              {isDark ? 'Light mode' : 'Dark mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenPreviewSheet}
            className="rr-btn-primary hidden sm:inline-flex h-11 items-center justify-center px-5 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
          >
            Get Free Preview
          </button>

          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open navigation menu"
            className="relative inline-flex md:hidden h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-heading)] active:scale-[0.97] transition-transform duration-150"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
            {savedCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--brand-primary)]"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
