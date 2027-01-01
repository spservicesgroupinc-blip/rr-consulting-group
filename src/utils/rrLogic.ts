import {
  CARE_PASS_INFO,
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

/**
 * Calculates transparent Year 1 investment and optional Year 2 renewal costs
 * based strictly on R² Development Group's published Rate Sheet.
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

  let splitPaymentLabel = `${formatCurrency(yearOneTotal)} estimated upfront`;
  if (packageId === 'all-in-starter' && addonsSetupTotal === 0) {
    splitPaymentLabel = '$250 down + $500 at launch, or 3 × $250';
  } else if (packageId === 'partner-custom') {
    splitPaymentLabel = `${formatCurrency(yearOneTotal)} annual partnership`;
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
 * Formats USD integer currency values cleanly with comma separators.
 */
export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}
