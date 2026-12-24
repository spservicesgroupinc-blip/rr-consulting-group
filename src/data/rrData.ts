export type BusinessCategory =
  | 'All'
  | 'Salons & Beauty'
  | 'Hospitality & Food'
  | 'Wellness & Retail'
  | 'Clinics'
  | 'Home & Trades';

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
  sampleEyebrow: string;
}

export interface DevelopedBusiness {
  id: string;
  name: string;
  shortLabel: string;
  town: string;
  category: Exclude<BusinessCategory, 'All'>;
  aestheticStyle: AestheticDirectionId;
  featuredInHero?: boolean;
  ambientGlow: string;
  packageName: string;
  packageId: PackageId;
  investmentLabel: string;
  headlineOutcome: string;
  metricValue: string;
  metricLabel: string;
  timeframe: string;
  googleRating: number;
  reviewCount: number;
  imageUrl: string;
  imageAlt: string;
  imageScale?: number;
  imageFit?: 'cover' | 'contain';
  imageCanvasBg?: string;
  summary: string;
  beforeState: {
    title: string;
    issues: string[];
    monthlyLeads: number;
    leadsUnit: string;
    loadTime: string;
    mapStatus: string;
  };
  afterState: {
    title: string;
    wins: string[];
    monthlyLeads: number;
    leadsUnit: string;
    loadTime: string;
    mapStatus: string;
  };
  deliverables: Array<{ item: string; status: string }>;
  testimonial: {
    quote: string;
    author: string;
    role: string;
  };
  livePreview: {
    domain: string;
    phone: string;
    tagline: string;
    primaryService: string;
    hours: string;
    ctaLabel: string;
    secondaryAction: string;
    featuredReview: string;
    reviewerName: string;
    accentColor: string;
    surfaceTint: string;
    services: Array<{ name: string; price: string }>;
    bookingConfirmation: string;
  };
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
  previewFeature: string;
  sampleResponse: string;
}

export const BRAND_ASSETS = {
  logoPath: '/assets/aistudio/Gemini_Generated_Image_82e60c9f3832b288_87d0b6b9.jpeg',
  rateSheetPdfPath:
    '/assets/aistudio/RR_Consulting_Group___Printable_Sales___Rate_Sheet__1__edcb4e56.pdf',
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
    sampleEyebrow: 'ATELIER · BY APPOINTMENT',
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
    sampleEyebrow: 'FRESH DAILY · MAIN STREET',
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
    sampleEyebrow: 'ACCEPTING NEW PATIENTS',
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
    sampleEyebrow: 'DIRECT SHOP BACKING',
  },
];

export const AGENCY_CAPABILITIES = [
  { index: '01.', label: 'Brand Identity & Direction', detail: 'Logos, typography & mood' },
  { index: '02.', label: 'Flagship Web Design', detail: 'Bespoke mobile-first craft' },
  { index: '03.', label: 'Local Search Authority', detail: 'Google Maps & 5-star lift' },
  { index: '04.', label: 'Booking & Client Apps', detail: 'Calendars, intake & SMS' },
  { index: '05.', label: 'Built to Own Outright', detail: 'Zero monthly retainers' },
];

export const DEVELOPED_BUSINESSES: DevelopedBusiness[] = [
  {
    id: 'rfe-foam-equipment',
    name: 'RFE Foam Equipment',
    shortLabel: 'RFE Foam Equipment',
    town: 'Northeast Indiana',
    category: 'Home & Trades',
    aestheticStyle: 'bold-craft',
    featuredInHero: true,
    ambientGlow: 'rgba(196, 30, 58, 0.14)',
    packageName: 'Partner / Custom Annual',
    packageId: 'partner-custom',
    investmentLabel: '$3,500/yr Partnership',
    headlineOutcome: '+184% direct starter-rig inquiries & shop calls',
    metricValue: '+184%',
    metricLabel: 'Direct rig inquiries & calls',
    timeframe: '60 days post-launch',
    googleRating: 5.0,
    reviewCount: 148,
    imageUrl: '/assets/aistudio/Screenshot_2026-12-23_133224_055e5c56.png',
    imageAlt:
      'RFE Foam Equipment website landing page featuring Straightforward Equipment, Hands-On Training, Full Shop Backing and transparent $19,985 upfront pricing',
    imageFit: 'contain',
    imageCanvasBg: '#F7F3EC',
    summary:
      'Built a straightforward, no-fluff equipment flagship highlighting transparent $19,985 upfront starter-rig pricing, real shop photography, hands-on operator training, and direct click-to-call shop backing.',
    beforeState: {
      title: 'Lost contractors to high-markup national brokers',
      issues: [
        'Prospective spray-foam buyers couldn’t see honest upfront rig pricing online',
        'Real shop training and parts inventory weren’t showcased visually',
        'Mobile visitors lacked an immediate direct shop phone line above the fold',
      ],
      monthlyLeads: 18,
      leadsUnit: 'rig inquiries/mo',
      loadTime: 'Legacy site',
      mapStatus: 'Unoptimized',
    },
    afterState: {
      title: 'Direct-to-shop authority with transparent upfront pricing',
      wins: [
        'Clean editorial hero puts real people, real rigs, and $19,985 upfront pricing front and center',
        'Clear navigation across How It Works, Equipment, Service, and Starter Rig',
        'Click-to-call 260-414-9691 header connects contractors straight to the shop floor',
      ],
      monthlyLeads: 51,
      leadsUnit: 'rig inquiries/mo',
      loadTime: '0.5s mobile',
      mapStatus: 'Verified & linked',
    },
    deliverables: [
      { item: 'Custom multi-section equipment flagship website', status: 'Built to Own' },
      { item: 'Starter Rig transparent pricing showcase', status: 'Delivered' },
      { item: 'Google Business Profile & local search authority', status: 'Completed' },
      { item: 'Ongoing brand & business development partnership', status: 'Active' },
    ],
    testimonial: {
      quote:
        'Buyers call us already trusting our shop because the site shows real equipment, real pricing, and straight answers—no corporate fluff.',
      author: 'RFE Foam Equipment Team',
      role: 'Innovative Equipment Solutions',
    },
    livePreview: {
      domain: 'rfefoamequipment.com',
      phone: '260-414-9691',
      tagline: 'Straightforward Equipment. Hands-On Training. Full Shop Backing.',
      primaryService: 'Base Shore-Power Starter Rig ($19,985 upfront)',
      hours: 'Mon–Fri · Direct Shop Backing',
      ctaLabel: 'Call 260-414-9691',
      secondaryAction: 'View Starter Rig',
      featuredReview:
        'They built our rig, taught us how to run it, and answer the phone every time we need parts.',
      reviewerName: 'Verified Contractor',
      accentColor: '#C41E3A',
      surfaceTint: '#141824',
      services: [
        { name: 'Base Shore-Power Starter Rig', price: '$19,985' },
        { name: 'Hands-On Operator Training', price: 'Included' },
        { name: 'In-Stock Parts & Shop Service', price: 'Direct' },
      ],
      bookingConfirmation: 'Direct shop inquiry routed to 260-414-9691.',
    },
  },
  {
    id: 'maison-velour-salon',
    name: 'Maison Velour Hair & Color Studio',
    shortLabel: 'Maison Velour',
    town: 'Carmel, IN',
    category: 'Salons & Beauty',
    aestheticStyle: 'editorial-luxury',
    featuredInHero: true,
    ambientGlow: 'rgba(200, 155, 84, 0.14)',
    packageName: 'All-In Starter + Online Booking & Review Booster',
    packageId: 'all-in-starter',
    investmentLabel: '$1,250 Year 1',
    headlineOutcome: '+146% new color client bookings in 60 days',
    metricValue: '+146%',
    metricLabel: 'New color bookings in 60 days',
    timeframe: '60 days post-launch',
    googleRating: 5.0,
    reviewCount: 214,
    imageUrl: '/src/assets/images/landing_maison_velour_1798050854341.jpg',
    imageAlt:
      'Maison Velour Hair Studio website landing page showcasing Lived-In Color, Precision Cuts, Effortless Style and sunlit arched brass mirrors',
    summary:
      'Elevated an independent six-chair color studio from cluttered Instagram DM booking into an editorial flagship website with instant chair scheduling, stylist lookbooks, and automatic 5-star review invitations.',
    beforeState: {
      title: 'Lost high-ticket color clients in DM threads',
      issues: [
        'Prospective clients bounced from a generic link-tree page with zero pricing clarity',
        'Stylists spent 90 minutes nightly replying to Instagram DMs for balayage consultations',
        'Google Maps lacked studio photography and direct online booking link',
      ],
      monthlyLeads: 34,
      leadsUnit: 'color bookings/mo',
      loadTime: 'Link-tree only',
      mapStatus: 'No booking link',
    },
    afterState: {
      title: 'Editorial booking flagship & 5.0-star authority',
      wins: [
        'Bespoke luxury salon website showcasing dimensional color work & transparent service tiers',
        '2-tap chair booking synced directly to each stylist’s calendar',
        'Branded counter QR cards added 68 verified 5-star Google reviews in two months',
      ],
      monthlyLeads: 84,
      leadsUnit: 'color bookings/mo',
      loadTime: '0.5s mobile',
      mapStatus: 'Verified + Reserve',
    },
    deliverables: [
      { item: 'Editorial 3-page salon brand & lookbook site', status: 'Built to Own' },
      { item: 'Online Booking & stylist calendar sync', status: 'Active' },
      { item: 'Google Review Booster brass-finish QR cards', status: 'Deployed' },
      { item: 'Google Business Profile cleanup & Year 1 hosting', status: 'Included' },
    ],
    testimonial: {
      quote:
        'Every other agency pitched us a cookie-cutter template for $600 a month. RR Consulting Group built a preview that actually matched the feel of our salon floor—before we paid a cent. Our high-ticket color bookings more than doubled in sixty days.',
      author: 'Camille Laurent',
      role: 'Founder & Creative Director, Maison Velour',
    },
    livePreview: {
      domain: 'maisonvelourstudio.com',
      phone: '(317) 555-0148',
      tagline: 'Lived-In Color. Precision Cuts. Effortless Style.',
      primaryService: 'Dimensional Balayage & Gloss',
      hours: 'Tue–Sat · 9:00 AM – 7:00 PM',
      ctaLabel: 'Book Your Chair',
      secondaryAction: 'View Service Menu',
      featuredReview:
        'Walked in from Google Maps after seeing their gorgeous site—best lived-in blonde I have ever had.',
      reviewerName: 'Sophia R. · Google Verified',
      accentColor: '#C89B54',
      surfaceTint: '#1C1714',
      services: [
        { name: 'Lived-In Balayage + Gloss', price: '$265' },
        { name: 'Signature Precision Cut', price: '$95' },
        { name: 'Botanical Scalp Ritual', price: '$75' },
      ],
      bookingConfirmation: 'Chair reserved: Thu 2:30 PM with Camille · SMS reminder sent.',
    },
  },
  {
    id: 'hearthstone-bakery',
    name: 'Hearthstone Espresso & Bakehouse',
    shortLabel: 'Hearthstone',
    town: 'Stillwater, MN',
    category: 'Hospitality & Food',
    aestheticStyle: 'warm-hospitality',
    featuredInHero: true,
    ambientGlow: 'rgba(180, 95, 45, 0.14)',
    packageName: 'Local Growth Package',
    packageId: 'local-growth',
    investmentLabel: '$1,650 Project',
    headlineOutcome: '+92% weekend pastry & loaf pre-orders in 90 days',
    metricValue: '+92%',
    metricLabel: 'Weekend pre-orders in 90 days',
    timeframe: '90 days post-launch',
    googleRating: 4.9,
    reviewCount: 286,
    imageUrl: '/src/assets/images/landing_hearthstone_bakehouse_1798050855901.jpg',
    imageAlt:
      'Hearthstone Bakehouse website landing page showcasing Naturally Leavened Sourdough Baked Fresh at 6 AM and artisan loaves',
    summary:
      'Refreshed visual identity, built a fast mobile daily bake-list that owners update by text in seconds, and deployed table-tent Google review QR cards.',
    beforeState: {
      title: 'Unreadable scanned PDF menu on phones',
      issues: [
        '4MB scanned menu PDF stalled on downtown cellular connections',
        'Outdated seasonal hours caused weekend guests to drive past',
        'No simple way for regulars to reserve country sourdough loaves ahead',
      ],
      monthlyLeads: 48,
      leadsUnit: 'weekend pre-orders/wk',
      loadTime: '7.4s PDF',
      mapStatus: 'Wrong hours',
    },
    afterState: {
      title: 'Instant mobile bake-list & weekend sell-outs',
      wins: [
        'Editorial hospitality brand identity across web, menus, and pastry boxes',
        'Daily bake list updated in seconds via text-in workflow',
        'Direct Saturday loaf pre-order link synced to morning bake sheet',
      ],
      monthlyLeads: 92,
      leadsUnit: 'weekend pre-orders/wk',
      loadTime: '0.5s mobile',
      mapStatus: 'Synced seasonal',
    },
    deliverables: [
      { item: 'Brand refresh & print/web typography kit', status: 'Delivered' },
      { item: 'Mobile-first daily menu & loaf pre-order flow', status: 'Built to Own' },
      { item: 'Google Review Booster table-tent QR cards', status: 'Deployed' },
      { item: 'Seasonal Google Profile & local SEO updates', status: 'Included' },
    ],
    testimonial: {
      quote:
        'RR gave our bakehouse a warm, magazine-worthy website that feels just like stepping through our front door. Weekend regulars now reserve sourdough before 8 AM and our Google reviews jumped by sixty in one season.',
      author: 'Hannah Lindqvist',
      role: 'Founder & Head Baker, Hearthstone Bakehouse',
    },
    livePreview: {
      domain: 'hearthstonebakehouse.com',
      phone: '(651) 555-0147',
      tagline: 'Naturally Leavened Sourdough. Baked Fresh at 6 AM.',
      primaryService: 'Saturday Bake List & Loaf Reserve',
      hours: 'Tue–Sun · 6:30 AM – 2:30 PM',
      ctaLabel: 'Reserve Saturday Loaf',
      secondaryAction: 'Today’s Bake List',
      featuredReview:
        'Best cardamom buns and country loaves within 50 miles. Pre-ordering online saves the morning line.',
      reviewerName: 'Marcus T. · Google Verified',
      accentColor: '#B45309',
      surfaceTint: '#1F1813',
      services: [
        { name: 'Country Sourdough Boule', price: '$11' },
        { name: 'Brown Butter Croissant Box (6)', price: '$28' },
        { name: 'Seasonal Cardamom Knot', price: '$6' },
      ],
      bookingConfirmation: 'Loaf held: Saturday 8:30 AM pickup at Main St. counter.',
    },
  },
  {
    id: 'solstice-wellness',
    name: 'Solstice Reformer & Wellness House',
    shortLabel: 'Solstice Wellness',
    town: 'Zionsville, IN',
    category: 'Wellness & Retail',
    aestheticStyle: 'modern-clinical',
    featuredInHero: true,
    ambientGlow: 'rgba(134, 168, 148, 0.14)',
    packageName: 'Partner / Custom Annual',
    packageId: 'partner-custom',
    investmentLabel: '$3,500/yr Partnership',
    headlineOutcome: '+118% recurring studio memberships in 90 days',
    metricValue: '+118%',
    metricLabel: 'Recurring memberships in 90 days',
    timeframe: '90 days post-launch',
    googleRating: 5.0,
    reviewCount: 164,
    imageUrl: '/src/assets/images/landing_solstice_wellness_1798050856791.jpg',
    imageAlt:
      'Solstice Wellness House website landing page showcasing Reformer Pilates, Infrared Recovery, Calm Routine and sunlit pale oak reformers',
    summary:
      'Crafted an architectural wellness brand identity and bespoke class-pack & reformer booking web app under RR’s annual consulting partnership—replacing clunky third-party booking widgets.',
    beforeState: {
      title: 'Clunky third-party widgets killed trial sign-ups',
      issues: [
        'Embedded booking portal forced 7 clicks and account creation just to view class times',
        'Visual presence looked generic compared to the serene $240k physical studio build-out',
        'No automated welcome sequence after first introductory reformer session',
      ],
      monthlyLeads: 28,
      leadsUnit: 'new members/mo',
      loadTime: '4.9s widget',
      mapStatus: 'Missing classes',
    },
    afterState: {
      title: 'Seamless 2-tap trial pass & studio brand world',
      wins: [
        'Architectural photography direction & tranquil editorial web presence',
        'Custom 2-tap Intro 3-Pack & reformer waitlist web app built to own',
        'Quarterly marketing & local partnership strategy included year-round',
      ],
      monthlyLeads: 61,
      leadsUnit: 'new members/mo',
      loadTime: '0.5s mobile',
      mapStatus: 'Top 3 Wellness',
    },
    deliverables: [
      { item: 'Custom reformer schedule & class-pack web app', status: 'Partner App' },
      { item: 'Full studio brand identity & web flagship', status: 'Built to Own' },
      { item: 'Intro-to-Member automated follow-up flow', status: 'Active' },
      { item: 'Ongoing brand & business development counsel', status: 'Year-Round' },
    ],
    testimonial: {
      quote:
        'We invested everything into our physical studio, and RR made sure our online first impression felt just as calm and elevated. Dropping third-party booking clutter doubled our recurring memberships in one quarter.',
      author: 'Maya Krishnan',
      role: 'Founder, Solstice Reformer & Wellness House',
    },
    livePreview: {
      domain: 'solsticewellnesshouse.com',
      phone: '(317) 555-0188',
      tagline: 'Reformer Pilates. Infrared Recovery. Calm Routine.',
      primaryService: 'Introductory 3-Class Reformer Pass',
      hours: 'Daily · 6:00 AM – 8:00 PM',
      ctaLabel: 'Claim Intro 3-Pack',
      secondaryAction: 'Live Class Schedule',
      featuredReview:
        'The cleanest booking experience in town and the studio itself feels like a serene sanctuary.',
      reviewerName: 'Claire D. · Google Verified',
      accentColor: '#5F8D7B',
      surfaceTint: '#141B19',
      services: [
        { name: 'Intro 3-Class Reformer Pass', price: '$69' },
        { name: 'Private 1:1 Studio Session', price: '$110' },
        { name: 'Unlimited Monthly Founding', price: '$215' },
      ],
      bookingConfirmation: 'Mat #4 reserved: Fri 7:30 AM Sculpt · Calendar invite sent.',
    },
  },
  {
    id: 'forma-folk-home',
    name: 'Forma & Folk Home Goods',
    shortLabel: 'Forma & Folk',
    town: 'Traverse City, MI',
    category: 'Wellness & Retail',
    aestheticStyle: 'editorial-luxury',
    ambientGlow: 'rgba(196, 152, 108, 0.14)',
    packageName: 'Local Growth Package',
    packageId: 'local-growth',
    investmentLabel: '$1,500 Flat Project',
    headlineOutcome: '+78% showroom visits & private styling inquiries',
    metricValue: '+78%',
    metricLabel: 'Showroom & styling inquiries',
    timeframe: '1 season post-launch',
    googleRating: 4.9,
    reviewCount: 132,
    imageUrl: '/src/assets/images/landing_forma_folk_1798050858115.jpg',
    imageAlt:
      'Forma and Folk website landing page featuring Handmade Ceramics, Natural Linens, Built to Keep and sculptural stoneware display',
    imageScale: 1.12,
    summary:
      'Positioned a neighborhood ceramics and home-object boutique as a regional design destination with a curated seasonal lookbook, local SEO, and private room-styling bookings.',
    beforeState: {
      title: 'Hidden downtown gem invisible to weekend visitors',
      issues: [
        'Outdated DIY store theme failed to convey the craftsmanship of handmade ceramics',
        'Out-of-town shoppers searching “home decor near me” saw big-box chains first',
        'No simple way for interior designers to request trade holds or private appointments',
      ],
      monthlyLeads: 22,
      leadsUnit: 'styling inquiries/mo',
      loadTime: '3.8s theme',
      mapStatus: 'Unoptimized',
    },
    afterState: {
      title: 'Curated editorial storefront & regional authority',
      wins: [
        'Gallery-grade visual lookbook paired with instant local pickup holds',
        'Foundational local SEO ranked #1 for boutique home goods across the county',
        'Private styling consultation calendar drove $38k in new seasonal baskets',
      ],
      monthlyLeads: 39,
      leadsUnit: 'styling inquiries/mo',
      loadTime: '0.6s mobile',
      mapStatus: '#1 Map Pack',
    },
    deliverables: [
      { item: 'Editorial retail lookbook & brand refresh', status: 'Built to Own' },
      { item: 'Private styling & local pickup hold request', status: 'Active' },
      { item: 'Foundational local SEO & Google Maps photography', status: 'Completed' },
      { item: 'Seasonal collection updates & review QR kit', status: 'Included' },
    ],
    testimonial: {
      quote:
        'Shoppers now walk in on Saturday mornings showing our website on their phones asking for specific stoneware pieces. RR captured our exact aesthetic without trapping us in bloated agency fees.',
      author: 'Nora Lindholm',
      role: 'Owner & Curator, Forma & Folk Home Goods',
    },
    livePreview: {
      domain: 'formaandfolk.com',
      phone: '(231) 555-0164',
      tagline: 'Handmade Ceramics. Natural Linens. Built to Keep.',
      primaryService: 'Autumn Collection & Private Styling',
      hours: 'Wed–Sun · 10:00 AM – 6:00 PM',
      ctaLabel: 'Book Private Styling',
      secondaryAction: 'Browse Curated Objects',
      featuredReview:
        'Every corner feels like an architectural magazine. Reserving a ceramic set online took ten seconds.',
      reviewerName: 'Tessa W. · Google Verified',
      accentColor: '#B88454',
      surfaceTint: '#1B1815',
      services: [
        { name: 'Private 45-Min Room Styling', price: 'Complimentary' },
        { name: 'Wheel-Thrown Dining Set (4pc)', price: '$185' },
        { name: 'Gift Registry Curation', price: 'By Appt' },
      ],
      bookingConfirmation: 'Showroom session booked: Sat 11:00 AM · Espresso waiting.',
    },
  },
  {
    id: 'cedar-creek-dental',
    name: 'Cedar Creek Cosmetic & Family Dental',
    shortLabel: 'Cedar Creek Dental',
    town: 'New Braunfels, TX',
    category: 'Clinics',
    aestheticStyle: 'modern-clinical',
    ambientGlow: 'rgba(56, 152, 132, 0.14)',
    packageName: 'Partner / Custom Annual',
    packageId: 'partner-custom',
    investmentLabel: '$3,500/yr Partnership',
    headlineOutcome: '-41% front-desk phone backlog via mobile intake',
    metricValue: '-41%',
    metricLabel: 'Front-desk intake phone load',
    timeframe: 'First 120 days',
    googleRating: 5.0,
    reviewCount: 194,
    imageUrl: '/src/assets/images/landing_cedar_dental_1798050858876.jpg',
    imageAlt:
      'Cedar Creek Dental website landing page featuring Modern Cosmetic and Family Dentistry Zero Waiting Room Stress and warm white oak reception',
    summary:
      'Modernized an established aesthetic dental practice with calm editorial positioning, a custom mobile new-patient intake web app, and an automated 5-star review engine.',
    beforeState: {
      title: 'Paper clipboards & jammed front-desk phones',
      issues: [
        'New patients waited 18 minutes completing paper insurance clipboards in the lobby',
        'Dated clinic site broke on smartphones and hid cosmetic whitening services',
        'Zero consistent process to invite happy patients to leave Google reviews',
      ],
      monthlyLeads: 84,
      leadsUnit: 'patient bookings/mo',
      loadTime: '5.8s legacy',
      mapStatus: 'Outdated photos',
    },
    afterState: {
      title: 'Paperless mobile intake & 5.0-star local trust',
      wins: [
        'Custom mobile intake app completed on patient phones in under 2 minutes',
        '32 new local families & cosmetic consults booked directly online monthly',
        'Ongoing quarterly brand & marketing guidance under Partner plan',
      ],
      monthlyLeads: 149,
      leadsUnit: 'patient bookings/mo',
      loadTime: '0.5s mobile',
      mapStatus: 'Top 3 Map Pack',
    },
    deliverables: [
      { item: 'Custom patient intake & consult web app', status: 'Partner App' },
      { item: 'Architectural clinic website & brand polish', status: 'Built to Own' },
      { item: 'Automated Google Review Booster flow', status: 'Active' },
      { item: 'Quarterly consulting & growth oversight', status: 'Ongoing' },
    ],
    testimonial: {
      quote:
        'RR Consulting Group thinks like an operations and brand partner, not a flashy ad shop. Our custom intake tool cut front-desk bottlenecks by over 40% while elevating how new cosmetic patients perceive our practice.',
      author: 'Dr. Elena Morales, DDS',
      role: 'Principal Dentist, Cedar Creek Dental',
    },
    livePreview: {
      domain: 'cedarcreekdentalstudio.com',
      phone: '(830) 555-0163',
      tagline: 'Modern Cosmetic & Family Dentistry. Zero Waiting Room Stress.',
      primaryService: 'New Patient Exam & Digital Intake',
      hours: 'Mon–Thu 8 AM – 5 PM · Fri 8 AM – 1 PM',
      ctaLabel: 'Request Patient Visit',
      secondaryAction: '2-Min Digital Intake',
      featuredReview:
        'Filled out forms on my phone in two minutes and walked straight into a sunlit suite.',
      reviewerName: 'Samantha K. · Google Verified',
      accentColor: '#176B5D',
      surfaceTint: '#111A19',
      services: [
        { name: 'Comprehensive New Patient Exam', price: 'Insurance / $145' },
        { name: 'In-Office Cosmetic Whitening', price: '$395' },
        { name: 'Clear Aligner Consultation', price: 'Complimentary' },
      ],
      bookingConfirmation: 'Consult requested: Tue 10:00 AM · Mobile intake link texted.',
    },
  },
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
    badgeText: 'Most Popular',
    basePrice: 750,
    priceDisplay: '$750',
    cadenceLabel: '$250 down + $500 at launch, or 3 × $250',
    paymentPlanNote: 'Three simple payments and you own it—never a forever bill',
    summary:
      'Customized 1–3 page mobile-first website, 1 consolidated round of edits, Google Business Profile verification & cleanup, and Year 1 domain + hosting.',
    deliverables: [
      { label: 'Customized mobile-first site', detail: '1–3 pages' },
      { label: 'Consolidated revision round', detail: '1 full round' },
      { label: 'Google Business Profile', detail: 'Verified & cleaned' },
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
      { label: 'Customer review-capture links', detail: '5-star flow' },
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
    previewFeature: '2-tap appointment & calendar picker synced directly to your schedule',
    sampleResponse: 'Confirmed: Thu 2:30 PM appointment added directly to your calendar.',
  },
  {
    id: 'missed-call-textback',
    name: 'Missed-Call Text-Back',
    setupPrice: 350,
    annualPrice: 250,
    investmentDisplay: '$350 + $250/yr',
    cadenceNote: 'Setup + annual pass',
    description:
      'Automatically texts callers back the moment you miss a call with a client or on a job, capturing their request so they never call a competitor.',
    previewFeature: 'Instant 15-second SMS concierge when you cannot pick up',
    sampleResponse:
      '“Sorry we missed your call! We’re with a client right now—reply with what you’d like to book and we’ll text right back.”',
  },
  {
    id: 'google-review-booster',
    name: 'Google Review Booster',
    setupPrice: 200,
    annualPrice: 0,
    investmentDisplay: '$200 one-time',
    cadenceNote: 'Or $300 + $150/yr automated',
    description:
      'Custom QR cards or automated post-visit follow-up links that make it effortless for thrilled clients to leave a 5-star Google review.',
    previewFeature: '1-scan branded counter QR card & automated post-visit review link',
    sampleResponse: 'Direct link opens your 5-star Google review composer with zero friction.',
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
    previewFeature: 'Overnight concierge & photo intake texted directly to your phone',
    sampleResponse:
      'Lead Summary: Claire M. · Interested in full balayage + gloss (2 inspiration photos attached) · Prefers Friday AM.',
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
    previewFeature: 'Natural voice reception after hours with instant SMS summary',
    sampleResponse:
      'Call Summary (8:14 PM): Caller requested 10:00 AM consultation callback and received booking link.',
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
        body: 'When you request a complimentary live mobile preview, we collect only the business details you explicitly submit (business name, industry, phone number, email, and town) to build and send your staging preview.',
      },
      {
        heading: '2. Zero Data Resale',
        body: 'RR Consulting Group Inc. never sells, rents, or distributes business contact information to third-party lead brokers or marketing networks.',
      },
      {
        heading: '3. Local Preference Storage',
        body: 'This website stores your light/dark theme preference, saved case studies, and interactive brand studio inputs locally in your browser so your progress is preserved between visits.',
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
