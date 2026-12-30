export type AestheticDirectionId =
  | 'editorial-luxury'
  | 'warm-hospitality'
  | 'modern-clinical'
  | 'bold-craft';

export type PackageId = 'quick-launch' | 'all-in-starter' | 'local-growth' | 'partner-custom';

export interface AestheticPreset {
  id: AestheticDirectionId;
  name: string;
  vibe: string;
  surfaceBg: string;
  cardBg: string;
  headingColor: string;
  bodyColor: string;
  accentColor: string;
  accentText: string;
  borderColor: string;
  useSerifHeading: boolean;
}

export interface ServicePackage {
  id: PackageId;
  index: string;
  name: string;
  badgeText?: string;
  basePrice: number;
  maxPrice?: number;
  priceDisplay: string;
  cadenceLabel: string;
  paymentPlanNote: string;
  summary: string;
  deliverables: Array<{ label: string; detail: string }>;
  bestFor: string;
}

export interface PowerUpAddon {
  id: string;
  name: string;
  setupPrice: number;
  annualPrice: number;
  investmentDisplay: string;
  cadenceNote: string;
  description: string;
}

export const BRAND_ASSETS = {
  logoPath: '/assets/aistudio/Gemini_Generated_Image_82e60c9f3832b288_87d0b6b9.jpeg',
  rfeScreenshot: '/assets/aistudio/Screenshot_2026-12-23_133224_055e5c56.png',
};

export const AESTHETIC_PRESETS: AestheticPreset[] = [
  {
    id: 'editorial-luxury',
    name: 'Editorial Luxury',
    vibe: 'Salons, spas & design-led boutiques',
    surfaceBg: '#161210',
    cardBg: '#221C18',
    headingColor: '#F9F5EE',
    bodyColor: '#CFC6BA',
    accentColor: '#C89B54',
    accentText: '#14110E',
    borderColor: '#362D27',
    useSerifHeading: false,
  },
  {
    id: 'warm-hospitality',
    name: 'Warm Hospitality',
    vibe: 'Cafés, bakeries & tasting rooms',
    surfaceBg: '#FBF7F0',
    cardBg: '#FFFFFF',
    headingColor: '#231A14',
    bodyColor: '#5B4D42',
    accentColor: '#9A4A24',
    accentText: '#FFFFFF',
    borderColor: '#E7DDD0',
    useSerifHeading: false,
  },
  {
    id: 'modern-clinical',
    name: 'Modern Clinical',
    vibe: 'Dental, wellness & med-spas',
    surfaceBg: '#F6F9F8',
    cardBg: '#FFFFFF',
    headingColor: '#102220',
    bodyColor: '#48605C',
    accentColor: '#176B5D',
    accentText: '#FFFFFF',
    borderColor: '#D8E5E2',
    useSerifHeading: false,
  },
  {
    id: 'bold-craft',
    name: 'Bold Craft',
    vibe: 'Equipment, trades & builders',
    surfaceBg: '#111622',
    cardBg: '#1A2233',
    headingColor: '#F8FAFC',
    bodyColor: '#CBD5E1',
    accentColor: '#E11D48',
    accentText: '#FFFFFF',
    borderColor: '#2B364E',
    useSerifHeading: false,
  },
];

export const AGENCY_CAPABILITIES = [
  { index: '01.', label: 'Brand Identity & Direction', detail: 'Logos, typography & mood' },
  { index: '02.', label: 'Flagship Web Design', detail: 'Bespoke mobile-first craft' },
  { index: '03.', label: 'Local Search Authority', detail: 'Google Business Profile' },
  { index: '04.', label: 'Booking & Client Apps', detail: 'Calendars, intake & SMS' },
  { index: '05.', label: 'Built to Own Outright', detail: 'Zero monthly retainers' },
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'quick-launch',
    index: '01.',
    name: 'Quick Launch',
    basePrice: 250,
    priceDisplay: '$250',
    cadenceLabel: 'One-time flat fee',
    paymentPlanNote: 'Single flat payment · Zero monthly retainer',
    summary:
      'Your live preview website launched as-is and connected to your custom domain. Ideal for getting online immediately with zero layout changes.',
    deliverables: [
      { label: 'Live mobile preview', detail: 'Launched as-is' },
      { label: 'Custom domain connection', detail: 'Included' },
      { label: 'SSL & click-to-call / booking', detail: 'Ready day 1' },
      { label: 'Ownership model', detail: '100% yours' },
    ],
    bestFor: 'Fast zero-friction launch when you love your live preview right out of the gate.',
  },
  {
    id: 'all-in-starter',
    index: '02.',
    name: 'All-In Starter',
    basePrice: 750,
    priceDisplay: '$750',
    cadenceLabel: '$250 down + $500 at launch, or 3 × $250',
    paymentPlanNote: 'Three simple payments and you own it—never a forever bill',
    summary:
      'Customized 1–3 page mobile-first website, 1 consolidated round of edits, Google Business Profile verification & cleanup, and Year 1 domain + hosting.',
    deliverables: [
      { label: 'Customized mobile-first site', detail: '1–3 pages' },
      { label: 'Consolidated revision round', detail: '1 full round' },
      { label: 'Google Business Profile', detail: 'Profile setup' },
      { label: 'Year 1 domain + hosting', detail: 'Included' },
    ],
    bestFor: 'Salons, studios, shops & service brands turning local searches into booked clients.',
  },
  {
    id: 'local-growth',
    index: '03.',
    name: 'Local Growth',
    basePrice: 1500,
    maxPrice: 1800,
    priceDisplay: '$1,500–$1,800',
    cadenceLabel: 'Per year or flat project',
    paymentPlanNote: 'Transparent project scope · No surprise agency billing',
    summary:
      'Brand and logo refresh, customer review-capture links, seasonal website and Google profile updates, and foundational local SEO.',
    deliverables: [
      { label: 'Brand & logo refresh', detail: 'Full identity kit' },
      { label: 'Customer review-capture links', detail: 'Google reviews' },
      { label: 'Seasonal web & Google updates', detail: 'Handled for you' },
      { label: 'Foundational local SEO', detail: 'Map Pack focus' },
    ],
    bestFor: 'Design-conscious storefronts, hospitality & growing brands claiming #1 locally.',
  },
  {
    id: 'partner-custom',
    index: '04.',
    name: 'Partner / Custom',
    basePrice: 3500,
    priceDisplay: '$3,500/yr',
    cadenceLabel: 'Annual partnership',
    paymentPlanNote: 'Dedicated brand, marketing & custom app development partner',
    summary:
      'Ongoing business consulting, full brand and marketing oversight, and custom web or mobile apps (quoting, intake, booking, or internal workflow tools).',
    deliverables: [
      { label: 'Business & marketing oversight', detail: 'Year-round partner' },
      { label: 'Custom web or mobile apps', detail: 'Booking / Intake' },
      { label: 'Internal workflow software', detail: 'Bespoke build' },
      { label: 'Priority brand evolution', detail: 'Included' },
    ],
    bestFor: 'Scaling multi-chair studios, clinics & leaders replacing manual friction with software.',
  },
];

export const CARE_PASS_INFO = {
  name: 'Optional Year 2+ Care Pass',
  annualMin: 200,
  annualMax: 250,
  priceDisplay: '$200–$250/yr',
  summary:
    'Covers annual domain renewal, hosting, SSL security, and up to 4 quick text-in updates per year. Prefer to manage it yourself? We provide a clean handoff of your domain and files—no lock-in, ever.',
};

export const POWER_UP_ADDONS: PowerUpAddon[] = [
  {
    id: 'online-booking',
    name: 'Online Booking & Scheduling',
    setupPrice: 300,
    annualPrice: 0,
    investmentDisplay: '$200–$400',
    cadenceNote: 'One-time setup',
    description:
      'Let clients book salon chairs, studio classes, consultations, or service windows directly from your website—synced straight to your calendar.',
  },
  {
    id: 'missed-call-textback',
    name: 'Missed-Call Text-Back',
    setupPrice: 350,
    annualPrice: 250,
    investmentDisplay: '$350 + $250/yr',
    cadenceNote: 'Setup + annual pass',
    description:
      'Automatically texts callers back the moment you miss a call with a client or on a job, asking them to leave their contact details.',
  },
  {
    id: 'google-review-booster',
    name: 'Google Review Booster',
    setupPrice: 200,
    annualPrice: 0,
    investmentDisplay: '$200 one-time',
    cadenceNote: 'Or $300 + $150/yr automated',
    description:
      'Custom QR cards or automated post-visit follow-up links that make it effortless for clients to leave a Google review.',
  },
  {
    id: 'ai-quote-triage',
    name: '24/7 AI Chat & Smart Quote Triage',
    setupPrice: 450,
    annualPrice: 250,
    investmentDisplay: '$450 + $250/yr',
    cadenceNote: 'Setup + annual pass',
    description:
      'Answers common service questions late at night, collects inspiration photos or project details from prospects, and texts a clean summary to your phone.',
  },
  {
    id: 'after-hours-receptionist',
    name: 'After-Hours AI Phone Receptionist',
    setupPrice: 750,
    annualPrice: 900,
    investmentDisplay: '$750 + $900–$1,200/yr',
    cadenceNote: 'Setup + annual pass',
    description:
      'Answers calls gracefully when you are closed or with another client, handles basic questions, schedules callbacks, and sends you a clear call summary.',
  },
];

export const LEGAL_DOCUMENTS: Record<
  'terms' | 'privacy' | 'support',
  { title: string; updated: string; sections: Array<{ heading: string; body: string }> }
> = {
  terms: {
    title: 'Terms of Service & Ownership Guarantee',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. Built-to-Own Ownership',
        body: 'Once your chosen RR Consulting Group Inc. package is paid in full, you retain 100% ownership of your custom domain, website source files, and brand assets. There are no mandatory monthly agency retainers or lock-in contracts.',
      },
      {
        heading: '2. Complimentary Live Previews',
        body: 'Complimentary mobile previews are provided for evaluation purposes with zero financial obligation. Launching a preview to your live domain requires selecting a package from the published Local Business Rate Sheet.',
      },
      {
        heading: '3. Payment Schedules & Scope',
        body: 'All-In Starter projects may be settled in full, via $250 down + $500 at launch (within 14 days), or via 3 equal monthly payments of $250. Scope changes beyond the included edit round are quoted transparently before work begins.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'The style picker and price estimator run in your browser. They do not send a request to RR Consulting Group.',
      },
      {
        heading: '2. Zero Data Resale',
        body: 'RR Consulting Group Inc. never sells, rents, or distributes business contact information to third-party lead brokers or marketing networks.',
      },
      {
        heading: '3. Local Preference Storage',
        body: 'This site stores your theme preference locally. Your style and package selections reset when you reload.',
      },
    ],
  },
  support: {
    title: 'Support & Clean Handoff Policy',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. Year 1 Included Support',
        body: 'All-In Starter, Local Growth, and Partner packages include Year 1 domain registration, SSL security, and high-speed hosting configured by RR Consulting Group Inc.',
      },
      {
        heading: '2. Optional Year 2+ Care Pass',
        body: 'For $200–$250/yr, the optional Care Pass covers annual domain renewal, hosting, SSL certificates, and up to 4 quick text-in updates per year (hours, photos, seasonal menus, or promotions).',
      },
      {
        heading: '3. Clean Handoff Guarantee',
        body: 'Prefer to self-host or move your site at any time? We transfer your domain registrar access and deliver a clean archive of all website files with zero exit fees.',
      },
    ],
  },
};
