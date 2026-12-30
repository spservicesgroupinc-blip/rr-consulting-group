import { useState } from 'react';
import { ArrowRight, Check, Plus, Sparkles } from 'lucide-react';
import {
  CARE_PASS_INFO, PackageId, POWER_UP_ADDONS, SERVICE_PACKAGES,
} from '../data/rrData';
import { calculateInvestment, formatCurrency } from '../utils/rrLogic';

import { SwipeSection } from './SwipeSection';

interface PricingAndAddonsSectionProps {
  selectedPackageId: PackageId;
  selectedAddonIds: string[];
  onSelectPackage: (id: PackageId) => void;
  onToggleAddon: (id: string) => void;
}

export function PricingAndAddonsSection({
  selectedPackageId, selectedAddonIds, onSelectPackage, onToggleAddon,
}: PricingAndAddonsSectionProps) {
  const [includeCarePass, setIncludeCarePass] = useState(false);
  const breakdown = calculateInvestment(selectedPackageId, selectedAddonIds, includeCarePass);
  const websitePackages = SERVICE_PACKAGES.filter(pkg => pkg.id === 'quick-launch' || pkg.id === 'all-in-starter');

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <SwipeSection id="packages" title="Website pricing">
          {websitePackages.map(pkg => (
            <div key={pkg.id} className="contents">
              <h3>{pkg.name}</h3>
              <p className="price">{pkg.priceDisplay}</p>
              <p className="terms">{pkg.cadenceLabel}</p>
              <p className="description">
                {pkg.id === 'quick-launch'
                  ? 'Launch your approved design as it is. We connect your domain and set up SSL.'
                  : 'A custom 1–3 page site, one round of edits, Google Business Profile setup, and a year of hosting and domain registration.'}
              </p>
              <a href="#estimate" onClick={() => onSelectPackage(pkg.id)} className="action">
                Estimate {pkg.name} <ArrowRight size={17} />
              </a>
            </div>
          ))}
        </SwipeSection>
        <SwipeSection id="addons" title="Add-ons">
          {POWER_UP_ADDONS.map(addon => {
            const active = selectedAddonIds.includes(addon.id);
            return (
              <div key={addon.id} className="contents">
                <h3>{addon.name}</h3>
                <p className="price">{addon.annualPrice ? formatCurrency(addon.setupPrice) : addon.investmentDisplay.replace(' one-time', '')}</p>
                <p className="terms">{addon.annualPrice ? 'Setup + ' + addon.investmentDisplay.split(' + ')[1] : addon.cadenceNote}</p>
                <p className="description">{addon.description}</p>
                <button type="button" className="action" onClick={() => onToggleAddon(addon.id)} aria-pressed={active}>
                  {active ? <><Check size={17} /> Remove from estimate</> : <><Plus size={17} /> Add to estimate</>}
                </button>
              </div>
            );
          })}
        </SwipeSection>
      </div>

      <section id="estimate" aria-label="Project estimate" className="mx-auto mt-8 max-w-2xl scroll-mt-20 space-y-5 border-t border-[var(--border-hairline)] pt-8">

        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-text)]">
              Project estimate
            </p>
            <h4 className="mt-0.5 font-display text-2xl font-bold text-[var(--text-heading)]">
              {breakdown.packageName}
            </h4>
          </div>
          <Sparkles className="h-5 w-5 text-[var(--gold-rule)]" />
        </div>

        <div className="print:hidden space-y-3">
          <label className="block text-sm">
            Package
            <select className="mt-1 block w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3"
              value={selectedPackageId} onChange={event => onSelectPackage(event.target.value as PackageId)}>
              {SERVICE_PACKAGES.map(pkg => (
                <option key={pkg.id} value={pkg.id}>{pkg.name} · {pkg.priceDisplay}</option>
              ))}
            </select>
          </label>
          {!websitePackages.some(pkg => pkg.id === selectedPackageId) && (
            <p className="text-sm">{SERVICE_PACKAGES.find(pkg => pkg.id === selectedPackageId)?.summary}</p>
          )}
          {selectedPackageId !== 'partner-custom' && (
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input className="mt-1" type="checkbox" checked={includeCarePass}
                onChange={event => setIncludeCarePass(event.target.checked)} />
              <span>{CARE_PASS_INFO.name} ({CARE_PASS_INFO.priceDisplay})
                <span className="mt-1 block text-xs text-[var(--text-muted)]">{CARE_PASS_INFO.summary}</span>
              </span>
            </label>
          )}
        </div>
        <div className="divide-y divide-[var(--border-hairline)] text-sm">
          <div className="flex items-center justify-between gap-3 py-2.5">
            <span className="text-[var(--text-body)]">
              Base Package ({breakdown.packageName})
            </span>
            <span className="font-mono-num font-semibold text-[var(--text-heading)]">
              {formatCurrency(breakdown.packageBase)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-2.5">
            <span className="text-[var(--text-body)]">
              Selected add-ons ({breakdown.selectedAddonNames.length})
            </span>
            <span className="font-mono-num font-semibold text-[var(--text-heading)]">
              {formatCurrency(breakdown.addonsSetupTotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-3">
            <span className="font-semibold text-[var(--text-heading)]">
              Estimated Year 1 Total
            </span>
            <span
              data-testid="estimator-year-one-total"
              className="font-mono-num text-2xl font-bold text-[var(--text-heading)]"
            >
              {formatCurrency(breakdown.yearOneTotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <span className="text-[var(--text-muted)]">Payment terms</span>
            <span className="font-medium text-[var(--text-body)] text-right">
              {breakdown.splitPaymentLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <span className="text-[var(--text-muted)]">
              Estimated year 2 renewal
            </span>
            <span className="font-mono-num font-semibold text-[var(--text-heading)]">
              {breakdown.yearTwoOptionalTotal > 0
                ? `${formatCurrency(breakdown.yearTwoOptionalTotal)}/yr`
                : '$0 (Clean Self-Host Handoff)'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <span className="text-[var(--text-muted)]">
              {breakdown.selectedAddonNames.join(' · ') || 'No add-ons selected'}
            </span>
          </div>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Estimates use the starting package and renewal rates, $300 for online booking and the one-time review option. Annual add-on fees appear in year two.
        </p>
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => window.print()}
            className="rr-btn-primary group inline-flex h-12 w-full items-center justify-center gap-2 px-5 text-sm font-semibold"
          >
            <span>Print or save estimate</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
          <p className="text-xs text-[var(--text-muted)]">
            Choose Save as PDF in your print dialog to keep a copy.
          </p>
        </div>
      </section>
    </div>
  );
}
