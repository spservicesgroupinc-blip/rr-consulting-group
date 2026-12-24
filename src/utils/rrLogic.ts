import {
  BusinessCategory,
  CARE_PASS_INFO,
  DevelopedBusiness,
  PackageId,
  POWER_UP_ADDONS,
  SERVICE_PACKAGES,
} from '../data/rrData';

export interface InvestmentBreakdown {
  packageName: string;
  packageBase: number;
  addonsSetupTotal: number;
  addonsAnnualTotal: number;
  yearOneTotal: number;
  yearTwoOptionalTotal: number;
  splitPaymentLabel: string;
  selectedAddonNames: string[];
}

export interface PreviewRequestInput {
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  town: string;
  industry: string;
  packageId: PackageId;
  addonIds: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: Partial<Record<'businessName' | 'ownerName' | 'phone' | 'email', string>>;
}

/**
 * Filters developed client businesses by category and free-text search query.
 */
export function filterBusinesses(
  businesses: DevelopedBusiness[],
  category: BusinessCategory,
  query: string
): DevelopedBusiness[] {
  const normalized = query.trim().toLowerCase();

  return businesses.filter((biz) => {
    const matchesCategory = category === 'All' || biz.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalized) {
      return true;
    }

    const haystack = [
      biz.name,
      biz.town,
      biz.category,
      biz.packageName,
      biz.headlineOutcome,
      biz.summary,
      biz.testimonial.author,
      biz.testimonial.quote,
      biz.livePreview.tagline,
      biz.livePreview.primaryService,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}

/**
 * Calculates transparent Year 1 investment and optional Year 2 renewal costs
 * based strictly on RR Consulting Group's published Rate Sheet.
 */
export function calculateInvestment(
  packageId: PackageId,
  addonIds: string[],
  includeYearTwoCarePass: boolean
): InvestmentBreakdown {
  const pkg =
    SERVICE_PACKAGES.find((item) => item.id === packageId) ?? SERVICE_PACKAGES[1];

  const uniqueAddonIds = Array.from(new Set(addonIds));
  const matchedAddons = POWER_UP_ADDONS.filter((addon) =>
    uniqueAddonIds.includes(addon.id)
  );

  const addonsSetupTotal = matchedAddons.reduce((sum, a) => sum + a.setupPrice, 0);
  const addonsAnnualTotal = matchedAddons.reduce((sum, a) => sum + a.annualPrice, 0);

  const yearOneTotal = pkg.basePrice + addonsSetupTotal;

  let yearTwoBase = 0;
  if (packageId === 'partner-custom') {
    yearTwoBase = pkg.basePrice;
  } else if (includeYearTwoCarePass) {
    yearTwoBase = CARE_PASS_INFO.annualMin;
  }

  const yearTwoOptionalTotal = yearTwoBase + addonsAnnualTotal;

  let splitPaymentLabel = `${formatCurrency(yearOneTotal)} one-time`;
  if (packageId === 'all-in-starter' && addonsSetupTotal === 0) {
    splitPaymentLabel = '$250 down + $500 at launch, or 3 × $250';
  } else if (packageId === 'partner-custom') {
    splitPaymentLabel = `${formatCurrency(yearOneTotal)} annual partnership`;
  } else if (yearOneTotal >= 750) {
    const installment = Math.ceil(yearOneTotal / 3);
    splitPaymentLabel = `Or 3 payments of ${formatCurrency(installment)}`;
  }

  return {
    packageName: pkg.name,
    packageBase: pkg.basePrice,
    addonsSetupTotal,
    addonsAnnualTotal,
    yearOneTotal,
    yearTwoOptionalTotal,
    splitPaymentLabel,
    selectedAddonNames: matchedAddons.map((a) => a.name),
  };
}

/**
 * Strictly validates the complimentary live preview request form.
 * Never substitutes silent fallbacks for empty or invalid inputs.
 */
export function validatePreviewRequest(input: PreviewRequestInput): ValidationResult {
  const errors: ValidationResult['errors'] = {};

  if (input.businessName.trim().length < 2) {
    errors.businessName = 'Enter your business name (at least 2 characters).';
  }

  if (input.ownerName.trim().length < 2) {
    errors.ownerName = 'Enter your name so we know who to address.';
  }

  const digitsOnly = input.phone.replace(/\D/g, '');
  if (digitsOnly.length < 10) {
    errors.phone = 'Enter a valid 10-digit phone number for your mobile preview link.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(input.email.trim())) {
    errors.email = 'Enter a valid email address for your confirmation receipt.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Formats USD integer currency values cleanly with comma separators.
 */
export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

/**
 * Generates a realistic preview subdomain slug from a business name.
 */
export function buildPreviewSlug(businessName: string): string {
  const cleaned = businessName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);

  return cleaned || 'your-business';
}

/**
 * Estimates realistic monthly call lift from selected power-ups and baseline calls.
 */
export function estimateMonthlyCalls(
  baselineCalls: number,
  addonIds: string[]
): { projectedCalls: number; liftPercent: number } {
  const safeBase = Math.max(5, Math.round(baselineCalls));
  let multiplier = 1.65; // Mobile-first + verified GBP baseline lift

  if (addonIds.includes('missed-call-textback')) multiplier += 0.35;
  if (addonIds.includes('online-booking')) multiplier += 0.25;
  if (addonIds.includes('google-review-booster')) multiplier += 0.2;
  if (addonIds.includes('ai-quote-triage')) multiplier += 0.3;
  if (addonIds.includes('after-hours-receptionist')) multiplier += 0.28;

  const projectedCalls = Math.round(safeBase * multiplier);
  const liftPercent = Math.round(((projectedCalls - safeBase) / safeBase) * 100);

  return { projectedCalls, liftPercent };
}
