/**
 * Appointment scheduler configuration and data adapter.
 *
 * SCHEDULER_API_URL is the single place the booking backend URL lives.
 * After deploying the Google Apps Script backend (see SCHEDULER_SETUP.md at
 * the repo root), paste its Web App URL — it ends with "/exec" — between the
 * quotes below. Until then the scheduler runs in demo mode with sample
 * availability and no real bookings.
 */
export const SCHEDULER_API_URL = 'YOUR_APPS_SCRIPT_WEB_APP_URL';

/** Consultations happen by phone or video call, so no service-address field. */
export const SHOW_ADDRESS_FIELD = false;

/** Demo mode runs on realistic mock data until the Apps Script URL is pasted. */
export function isDemoMode(url: string): boolean {
  const v = (url || '').trim();
  if (!v) return true;
  if (!/^https:\/\//i.test(v)) return true;
  return /(YOUR_|PASTE|REPLACE_|CHANGE_ME|example\.com)/i.test(v);
}

/* --------------------------------------------------------------------- */
/* Types                                                                 */
/* --------------------------------------------------------------------- */

export interface SchedulerService {
  id: string;
  name: string;
  durationMinutes: number;
  bufferMinutes: number;
  priceLabel: string;
  description: string;
}

export interface SchedulerConfig {
  businessName: string;
  timezone: string;
  location: string;
  services: SchedulerService[];
  openDays: number[];
  blockedDates: string[];
  maxDaysAhead: number;
  slotIntervalMinutes: number;
  minNoticeHours: number;
  today: string;
  maxDate: string;
}

export interface SchedulerSlot {
  startIso: string;
  endIso: string;
  label: string;
}

export interface BookingInput {
  serviceId: string;
  date: string;
  startIso: string;
  name: string;
  email: string;
  phone: string;
  /** Sent as "" unless the business serves customers on site. */
  address: string;
}

export interface BookingSummary {
  bookingId: string;
  businessName: string;
  serviceId: string;
  serviceName: string;
  priceLabel: string;
  durationMinutes: number;
  date: string;
  startIso: string;
  endIso: string;
  startTimeLabel: string;
  endTimeLabel: string;
  timezone: string;
  location: string;
}

/** reason:'network' means transport/parsing failure — safe to retry. */
export type SchedulerResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: 'network' | 'api'; error: string };

/* --------------------------------------------------------------------- */
/* Live backend calls (Google Apps Script).                              */
/* Responses are always HTTP 200 JSON; branch on payload flags, never on */
/* res.ok. POSTs are sent as text/plain;charset=utf-8 because Apps       */
/* Script cannot answer CORS preflights.                                 */
/* --------------------------------------------------------------------- */

function withTimeout(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

async function readJson(res: Response): Promise<Record<string, unknown> | null> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null; // HTML error page, captive portal, offline, …
  }
}

export async function getConfig(): Promise<SchedulerResult<SchedulerConfig>> {
  if (isDemoMode(SCHEDULER_API_URL)) {
    demoWarnOnce();
    await sleep(simulatedLatency());
    return { ok: true, data: demoConfig() };
  }
  try {
    const res = await fetch(`${SCHEDULER_API_URL}?action=config`, {
      method: 'GET',
      cache: 'no-store',
      redirect: 'follow',
    });
    const data = await readJson(res);
    if (data && data.ok === true && Array.isArray(data.services)) {
      return { ok: true, data: data as unknown as SchedulerConfig };
    }
    return {
      ok: false,
      reason: 'api',
      error: String((data && data.error) || 'The booking calendar is not available right now. Please try again shortly.'),
    };
  } catch {
    return { ok: false, reason: 'network', error: '' };
  }
}

export async function getSlots(date: string, serviceId: string): Promise<SchedulerResult<SchedulerSlot[]>> {
  if (isDemoMode(SCHEDULER_API_URL)) {
    await sleep(simulatedLatency());
    return { ok: true, data: demoSlots(date, serviceId) };
  }
  try {
    const url = `${SCHEDULER_API_URL}?action=slots&date=${date}&serviceId=${encodeURIComponent(serviceId)}`;
    const res = await fetch(url, { method: 'GET', cache: 'no-store', redirect: 'follow' });
    const data = await readJson(res);
    if (data && data.ok === true && Array.isArray(data.slots)) {
      return { ok: true, data: data.slots as SchedulerSlot[] };
    }
    return {
      ok: false,
      reason: 'api',
      error: String((data && data.error) || 'We couldn’t load times for this day.'),
    };
  } catch {
    return { ok: false, reason: 'network', error: '' };
  }
}

export async function createBooking(input: BookingInput): Promise<SchedulerResult<BookingSummary>> {
  if (isDemoMode(SCHEDULER_API_URL)) {
    await sleep(simulatedLatency());
    return demoCreateBooking(input);
  }
  try {
    const res = await fetch(SCHEDULER_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(input),
    });
    const data = await readJson(res);
    if (data && data.success === true && data.summary) {
      return { ok: true, data: data.summary as BookingSummary };
    }
    return {
      ok: false,
      reason: 'api',
      error: String((data && data.error) || 'We couldn’t complete your booking right now. Please try again or contact us directly.'),
    };
  } catch {
    return { ok: false, reason: 'network', error: '' };
  }
}

/* --------------------------------------------------------------------- */
/* Demo mode — mirrors the backend contract with realistic sample data:  */
/* Mon–Fri 9:00–17:00 (12:00–13:00 lunch), Sat 10:00–14:00, plus a       */
/* deterministic busy block so unavailable times are visible.            */
/* ---------------------------------------------------------------------- */

const DEMO_TIMEZONE = 'America/Indiana/Indianapolis';
const DEMO_BUSINESS_NAME = 'R² Development Group LLC.';
const DEMO_LOCATION = 'Phone or video call';

const DEMO_SERVICES: SchedulerService[] = [
  {
    id: 'free-consultation',
    name: 'Free Consultation',
    durationMinutes: 30,
    bufferMinutes: 10,
    priceLabel: 'Free',
    description: 'Talk through your business, your website, and what you want customers to do. No pressure, no jargon.'
  },
  {
    id: 'website-launch-planning',
    name: 'Website Launch Planning',
    durationMinutes: 60,
    bufferMinutes: 10,
    priceLabel: '',
    description: 'Map out pages, photos, and content so your Quick Launch or All-In Starter site is ready to build.'
  },
  {
    id: 'marketing-growth-session',
    name: 'Marketing & Growth Session',
    durationMinutes: 60,
    bufferMinutes: 15,
    priceLabel: '',
    description: 'A focused working session on brand, brand voice, local SEO, and seasonal updates that turn visits into calls.'
  }
];

const demoBookings = new Set<string>(); // `${date}|${startIso}` taken this session

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function simulatedLatency(): number {
  return 400 + Math.round(Math.random() * 300);
}

let demoWarned = false;
function demoWarnOnce(): void {
  if (demoWarned) return;
  demoWarned = true;
  console.warn('[scheduler] SCHEDULER_API_URL is not configured — running in demo mode with sample data.');
}

function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

interface ZonedParts { year: number; month: number; day: number; hour: number; minute: number; second: number }

function zonedParts(date: Date, timeZone: string): ZonedParts {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  const map: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) map[part.type] = part.value;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second)
  };
}

/** Wall-clock time in a timezone → absolute instant (component math, DST-safe). */
function zonedToUtc(year: number, month: number, day: number, hour: number, minute: number, timeZone: string): Date {
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = zonedParts(new Date(guess), timeZone);
    const shown = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    if (shown === target) break;
    guess += target - shown;
  }
  return new Date(guess);
}

function parseDateString(s: string): { y: number; m: number; d: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!match) return { y: 1970, m: 1, d: 1 };
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

function dayOfWeekUtc(dateStr: string): number {
  const { y, m, d } = parseDateString(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function addDaysToDateString(dateStr: string, days: number): string {
  const { y, m, d } = parseDateString(dateStr);
  const shifted = new Date(Date.UTC(y, m - 1, d + days));
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

function timeInZone(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
}

function demoConfig(): SchedulerConfig {
  const now = zonedParts(new Date(), DEMO_TIMEZONE);
  const today = `${now.year}-${pad2(now.month)}-${pad2(now.day)}`;
  return {
    businessName: DEMO_BUSINESS_NAME,
    timezone: DEMO_TIMEZONE,
    location: DEMO_LOCATION,
    services: DEMO_SERVICES,
    openDays: [1, 2, 3, 4, 5, 6],
    blockedDates: [addDaysToDateString(today, 7)],
    maxDaysAhead: 60,
    slotIntervalMinutes: 30,
    minNoticeHours: 2,
    today,
    maxDate: addDaysToDateString(today, 60)
  };
}

function demoOpenWindows(date: string): Array<[number, number]> {
  const dow = dayOfWeekUtc(date);
  if (dow === 0) return []; // Sunday closed
  if (dow === 6) return [[600, 840]]; // Saturday 10:00–14:00
  return [[540, 720], [780, 1020]]; // Mon–Fri 9:00–12:00, 13:00–17:00
}

function demoBusyBlocks(date: string): Array<{ start: number; end: number }> {
  const { y, m, d } = parseDateString(date);
  if (d % 2 !== 0) return []; // deterministic demo busy block on even days
  const start = zonedToUtc(y, m, d, 10, 0, DEMO_TIMEZONE).getTime();
  const end = zonedToUtc(y, m, d, 11, 0, DEMO_TIMEZONE).getTime();
  return [{ start, end }];
}

function demoSlots(date: string, serviceId: string): SchedulerSlot[] {
  const service = DEMO_SERVICES.find((s) => s.id === serviceId);
  if (!service) return [];
  const config = demoConfig();
  if (date < config.today || date > config.maxDate) return [];
  if (config.blockedDates.includes(date)) return [];

  const { y, m, d } = parseDateString(date);
  const blockMs = (service.durationMinutes + service.bufferMinutes) * 60000;
  const earliest = Date.now() + config.minNoticeHours * 3600000;
  const busy = demoBusyBlocks(date);
  const slots: SchedulerSlot[] = [];

  for (const [open, close] of demoOpenWindows(date)) {
    const windowEnd = zonedToUtc(y, m, d, Math.floor(close / 60), close % 60, DEMO_TIMEZONE).getTime();
    for (let minutes = open; minutes + service.durationMinutes + service.bufferMinutes <= close; minutes += config.slotIntervalMinutes) {
      const start = zonedToUtc(y, m, d, Math.floor(minutes / 60), minutes % 60, DEMO_TIMEZONE);
      const startMs = start.getTime();
      if (startMs < earliest) continue;
      if (startMs + blockMs > windowEnd) continue;
      if (busy.some((b) => startMs < b.end && startMs + blockMs > b.start)) continue;
      const startIso = start.toISOString();
      if (demoBookings.has(`${date}|${startIso}`)) continue;
      slots.push({
        startIso,
        endIso: new Date(startMs + service.durationMinutes * 60000).toISOString(),
        label: timeInZone(startIso, DEMO_TIMEZONE)
      });
    }
  }
  return slots;
}

function demoCreateBooking(input: BookingInput): SchedulerResult<BookingSummary> {
  const name = (input.name || '').trim();
  const email = (input.email || '').trim().toLowerCase();
  const phone = (input.phone || '').trim();
  const digits = phone.replace(/\D/g, '');
  if (!name) return { ok: false, reason: 'api', error: 'Please enter your full name.' };
  if (name.length > 100) return { ok: false, reason: 'api', error: 'Please shorten your name to 100 characters or fewer.' };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: 'api', error: 'Please enter a valid email address.' };
  }
  if (phone.length > 40 || !/^[0-9+().\-\s xX]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    return { ok: false, reason: 'api', error: 'Please enter a valid phone number.' };
  }

  const service = DEMO_SERVICES.find((s) => s.id === input.serviceId);
  if (!service) return { ok: false, reason: 'api', error: 'That service is no longer available. Please choose another service.' };

  const slot = demoSlots(input.date, input.serviceId).find((s) => s.startIso === input.startIso);
  if (!slot || demoBookings.has(`${input.date}|${input.startIso}`)) {
    return { ok: false, reason: 'api', error: 'That time was just booked. Please pick another slot.' };
  }

  demoBookings.add(`${input.date}|${input.startIso}`);
  const local = zonedParts(new Date(slot.startIso), DEMO_TIMEZONE);
  const stamp = `${local.year}${pad2(local.month)}${pad2(local.day)}-${pad2(local.hour)}${pad2(local.minute)}${pad2(local.second)}`;
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return {
    ok: true,
    data: {
      bookingId: `BK-${stamp}-${random}`,
      businessName: DEMO_BUSINESS_NAME,
      serviceName: service.name,
      serviceId: service.id,
      priceLabel: service.priceLabel,
      durationMinutes: service.durationMinutes,
      date: input.date,
      startIso: slot.startIso,
      endIso: slot.endIso,
      startTimeLabel: timeInZone(slot.startIso, DEMO_TIMEZONE),
      endTimeLabel: timeInZone(slot.endIso, DEMO_TIMEZONE),
      timezone: DEMO_TIMEZONE,
      location: DEMO_LOCATION
    }
  };
}
