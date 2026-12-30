import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react';
import {
  SCHEDULER_API_URL,
  SHOW_ADDRESS_FIELD,
  createBooking,
  getConfig,
  getSlots,
  isDemoMode,
  type BookingSummary,
  type SchedulerConfig,
  type SchedulerService,
  type SchedulerSlot,
} from './config';

/* --------------------------------------------------------------------- */
/* Date helpers — pure component math on YYYY-MM-DD strings, so a date   */
/* can never shift by a day. Never `new Date('YYYY-MM-DD')`.             */
/* --------------------------------------------------------------------- */

interface DateParts { y: number; m: number; d: number }

function parseDateKey(key: string): DateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return { y: 1970, m: 1, d: 1 };
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

function addDays(key: string, days: number): string {
  const { y, m, d } = parseDateKey(key);
  const shifted = new Date(Date.UTC(y, m - 1, d + days));
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

function dayOfWeek(key: string): number {
  const { y, m, d } = parseDateKey(key);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function daysInMonth(y: number, m1Based: number): number {
  return new Date(Date.UTC(y, m1Based, 0)).getUTCDate();
}

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatLongDate(key: string): string {
  const { y, m, d } = parseDateKey(key);
  return `${WEEKDAYS_LONG[dayOfWeek(key)]}, ${MONTHS_LONG[m - 1]} ${d}, ${y}`;
}

function formatShortDate(key: string): string {
  const { y, m, d } = parseDateKey(key);
  return `${WEEKDAYS_SHORT[dayOfWeek(key)]}, ${MONTHS_SHORT[m - 1]} ${d}`;
}

function timezoneLabel(timezone: string): string {
  return (timezone.split('/').pop() || timezone).replace(/_/g, ' ');
}

function timeInZone(iso: string, timezone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
}

/* --------------------------------------------------------------------- */
/* Scheduler                                                             */
/* --------------------------------------------------------------------- */

type Step = 0 | 1 | 2 | 3;

type SlotsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; slots: SchedulerSlot[] };

function isConflictMessage(error: string): boolean {
  return /just been booked|pick a different slot|pick another slot|choose another time/i.test(error);
}

export default function Scheduler() {
  const [config, setConfig] = useState<SchedulerConfig | null>(null);
  const [configError, setConfigError] = useState(false);
  const [configLoading, setConfigLoading] = useState(true);

  const [step, setStep] = useState<Step>(0);
  const [serviceId, setServiceId] = useState<string | null>(null);

  const [view, setView] = useState<{ y: number; m: number } | null>(null);
  const [focusedDay, setFocusedDay] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<SchedulerSlot | null>(null);
  const [slots, setSlots] = useState<SlotsState>({ status: 'idle' });
  const [slotsEpoch, setSlotsEpoch] = useState(0); // bump to force a refresh

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<BookingSummary | null>(null);

  const [announcement, setAnnouncement] = useState('');
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const confirmedHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const submitGuard = useRef(false);

  function announce(text: string) {
    setAnnouncement(text);
  }

  const loadConfig = useCallback(async () => {
    setConfigLoading(true);
    setConfigError(false);
    const result = await getConfig();
    if (result.ok) {
      setConfig(result.data);
      if (result.data.services.length === 1) setServiceId(result.data.services[0].id);
      const { y, m, d } = parseDateKey(result.data.today);
      const initialView = { y, m: m - 1 };
      if (!monthHasOpenDay(result.data, initialView)) {
        const later = firstMonthWithOpenDay(result.data, initialView);
        if (later) { initialView.y = later.y; initialView.m = later.m; }
      }
      setView(initialView);
      setFocusedDay(firstOpenDayInMonth(result.data, initialView));
    } else {
      setConfigError(true);
    }
    setConfigLoading(false);
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  // Move focus to the new step's heading so keyboard and screen-reader users
  // land in the right place.
  useEffect(() => {
    if (step === 0) stepHeadingRef.current?.focus({ preventScroll: true });
    if (step === 1) stepHeadingRef.current?.focus({ preventScroll: true });
    if (step === 2) stepHeadingRef.current?.focus({ preventScroll: true });
    if (step === 3) confirmedHeadingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Availability is always re-fetched when the date or service changes and
  // after a conflict — slot lists are never cached across attempts.
  useEffect(() => {
    if (step !== 1 || !config || !serviceId || !selectedDate) {
      setSlots({ status: 'idle' });
      return;
    }
    let current = true;
    setSlots({ status: 'loading' });
    announce('Checking availability');
    void getSlots(selectedDate, serviceId).then((result) => {
      if (!current) return; // stale response — a newer request superseded it
      if (result.ok) {
        setSlots({ status: 'ready', slots: result.data });
        announce(result.data.length > 0 ? `${result.data.length} times available` : 'No times available on this day');
      } else {
        setSlots({ status: 'error' });
      }
    });
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, serviceId, selectedDate, step, slotsEpoch]);

  const service: SchedulerService | null = useMemo(
    () => config?.services.find((s) => s.id === serviceId) ?? null,
    [config, serviceId],
  );

  function selectService(id: string) {
    setServiceId(id);
    setSelectedSlot(null);
  }

  function chooseDay(day: string) {
    setSelectedDate(day);
    setSelectedSlot(null);
    setFocusedDay(day);
    setSubmitError(null);
  }

  function gotoStep(next: Step) {
    setSubmitError(null);
    setStep(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitGuard.current || !config || !service || !selectedDate || !selectedSlot) return;
    // Validation already ran in DetailsForm; this handler only submits.

    submitGuard.current = true;
    setSubmitting(true);
    setSubmitError(null);
    const result = await createBooking({
      serviceId: service.id,
      date: selectedDate,
      startIso: selectedSlot.startIso,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: '',
    });
    submitGuard.current = false;
    setSubmitting(false);

    if (result.ok) {
      setConfirmed(result.data);
      announce('Booking confirmed');
      setStep(3);
      return;
    }
    if (result.reason === 'network') {
      setSubmitError(NETWORK_COPY.submit);
      return;
    }
    setSubmitError(result.error);
    if (isConflictMessage(result.error)) {
      // Someone took the slot between selection and submit. Refresh
      // availability, clear the slot, and return to Step 2 with the
      // entered details preserved so only a new time is needed.
      setSelectedSlot(null);
      setSlotsEpoch((n) => n + 1);
      setStep(1);
      announce(result.error);
    }
  }

  function resetAll() {
    setServiceId(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setSlots({ status: 'idle' });
    setSlotsEpoch((n) => n + 1);
    setName('');
    setEmail('');
    setPhone('');
    setSubmitError(null);
    setConfirmed(null);
    setStep(0);
    announce('Started a new booking');
  }

  // --- render -----------------------------------------------------------

  if (configLoading) return <SchedulerSkeleton />;
  if (configError || !config) {
    return (
      <div role="alert" className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
        <p className="text-sm font-medium">{NETWORK_COPY.config}</p>
        <button type="button" onClick={() => void loadConfig()} className="mt-4 inline-flex h-11 items-center rounded-lg border border-[var(--border-strong)] px-5 text-sm font-semibold hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]">
          Try again
        </button>
      </div>
    );
  }

  const demo = isDemoMode(SCHEDULER_API_URL);

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-soft)]">
      <p aria-live="polite" className="sr-only">{announcement}</p>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-7">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--text-heading)]">Book an appointment</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            with {config.businessName} · Times shown in {timezoneLabel(config.timezone)} time
          </p>
        </div>
        <Stepper step={step} onStep={(target) => target < step && gotoStep(target)} />
      </div>

      {demo && (
        <p className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-2 text-xs text-[var(--text-muted)] sm:px-7">
          Demo mode — sample availability. No real bookings are saved yet.
        </p>
      )}
      {submitError && step === 1 && (
        <div role="alert" className="border-b border-[var(--border-hairline)] bg-[var(--status-error-bg)] px-5 py-3 text-sm sm:px-7">
          {submitError}
        </div>
      )}

      <div className="px-5 py-6 sm:px-7">
        {step === 0 && (
          <fieldset>
            <legend className="sr-only">Choose a service</legend>
            <h3 ref={stepHeadingRef} tabIndex={-1} className="text-sm font-semibold text-[var(--text-heading)]">
              What would you like to book?
            </h3>
            <div className="mt-4 grid gap-3">
              {config.services.map((svc) => (
                <ServiceOption key={svc.id} service={svc} selected={svc.id === serviceId} onSelect={() => selectService(svc.id)} />
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button type="button" disabled={!serviceId} onClick={() => gotoStep(1)}
                className="rr-btn-primary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45">
                Continue <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <h3 ref={stepHeadingRef} tabIndex={-1} className="text-sm font-semibold text-[var(--text-heading)]">Pick a date</h3>
              <MonthCalendar
                config={config}
                view={view}
                onViewChange={setView}
                focusedDay={focusedDay}
                onFocusDay={setFocusedDay}
                selectedDate={selectedDate}
                onSelect={chooseDay}
              />
            </div>
            <SlotsPanel
              service={service}
              selectedDate={selectedDate}
              state={slots}
              selectedSlot={selectedSlot}
              timezone={config.timezone}
              onSelectSlot={(slot) => {
                setSelectedSlot(slot);
                setSubmitError(null);
              }}
              onRetry={() => setSlotsEpoch((n) => n + 1)}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-2">
              <button type="button" onClick={() => gotoStep(0)} className="rr-btn-secondary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold">
                <ArrowLeft size={17} aria-hidden="true" /> Back
              </button>
              <div className="flex flex-col items-end gap-1">
                {selectedSlot && selectedDate && (
                  <p className="text-xs text-[var(--text-muted)]">
                    {formatShortDate(selectedDate)} · {selectedSlot.label} – {timeInZone(selectedSlot.endIso, config.timezone)}
                  </p>
                )}
                <button type="button" disabled={!selectedSlot} onClick={() => gotoStep(2)}
                  className="rr-btn-primary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45">
                  Continue <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && service && selectedSlot && selectedDate && (
          <DetailsForm
            service={service}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            timezone={config.timezone}
            name={name}
            email={email}
            phone={phone}
            onName={setName}
            onEmail={setEmail}
            onPhone={setPhone}
            submitting={submitting}
            submitError={submitError}
            stepHeadingRef={stepHeadingRef}
            onSubmit={handleSubmit}
            onBack={() => gotoStep(1)}
          />
        )}

        {step === 3 && confirmed && (
          <Confirmed summary={confirmed} demo={demo} headingRef={confirmedHeadingRef} onReset={resetAll} />
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */
/* Step chrome                                                           */
/* --------------------------------------------------------------------- */

const STEPS = ['Service', 'Date & time', 'Details', 'Confirmed'] as const;

function Stepper({ step, onStep }: { step: Step; onStep: (target: Step) => void }) {
  return (
    <ol className="flex items-center gap-1.5 sm:gap-2" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const state = i === step ? 'current' : i < step ? 'done' : 'todo';
        const dot = (
          <span
            className={
              'grid size-6 place-items-center rounded-full border text-[11px] font-bold ' +
              (state === 'current'
                ? 'border-transparent bg-[var(--brand-primary)] text-white'
                : state === 'done'
                  ? 'border-[var(--brand-primary)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-strong)] text-[var(--text-muted)]')
            }
          >
            {state === 'done' ? <Check size={12} aria-hidden="true" /> : i + 1}
          </span>
        );
        return (
          <li key={label} className="flex items-center gap-1.5" aria-current={state === 'current' ? 'step' : undefined}>
            {state === 'done' ? (
              <button
                type="button"
                onClick={() => onStep(i as Step)}
                className="flex items-center gap-1.5 rounded-full py-0.5 pr-1.5 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                {dot}
                <span className="hidden text-xs font-medium sm:inline">{label}</span>
                <span className="sr-only">{label} — completed, go back</span>
              </button>
            ) : (
              <span className="flex items-center gap-1.5">
                {dot}
                <span className={state === 'current' ? 'hidden text-xs font-semibold sm:inline' : 'hidden text-xs sm:inline'} aria-hidden={state !== 'current'}>
                  {label}
                </span>
              </span>
            )}
            {i < STEPS.length - 1 && <span aria-hidden="true" className="h-px w-3 bg-[var(--border-strong)]" />}
          </li>
        );
      })}
    </ol>
  );
}

/* --------------------------------------------------------------------- */
/* Step 1 — service                                                      */
/* --------------------------------------------------------------------- */

function ServiceOption({ service, selected, onSelect }: { service: SchedulerService; selected: boolean; onSelect: () => void }) {
  return (
    <label
      className={
        'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--brand-primary)] ' +
        (selected
          ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]')
      }
    >
      <input type="radio" name="scheduler-service" value={service.id} checked={selected} onChange={onSelect} className="sr-only" />
      <span aria-hidden="true" className={'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border ' + (selected ? 'border-[var(--brand-primary)]' : 'border-[var(--border-strong)]')}>
        {selected && <span className="size-2.5 rounded-full bg-[var(--brand-primary)]" />}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-semibold text-[var(--text-heading)]">{service.name}</span>
          <span className="text-xs tabular-nums text-[var(--text-muted)]">{service.durationMinutes} min</span>
          {service.priceLabel && (
            <span className="rounded-full bg-[var(--brand-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-primary)]">
              {service.priceLabel}
            </span>
          )}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-[var(--text-body)]">{service.description}</span>
      </span>
    </label>
  );
}

/* --------------------------------------------------------------------- */
/* Step 2 — month calendar + live slots                                  */
/* --------------------------------------------------------------------- */

interface CalendarProps {
  config: SchedulerConfig;
  view: { y: number; m: number } | null;
  onViewChange: (view: { y: number; m: number }) => void;
  focusedDay: string | null;
  onFocusDay: (day: string) => void;
  selectedDate: string | null;
  onSelect: (day: string) => void;
}

function isDayClosed(config: SchedulerConfig, day: string): boolean {
  if (day < config.today || day > config.maxDate) return true;
  if (!config.openDays.includes(dayOfWeek(day))) return true;
  if (config.blockedDates.includes(day)) return true;
  return false;
}

function dayAriaLabel(config: SchedulerConfig, day: string): string {
  const { y, m, d } = parseDateKey(day);
  const dow = dayOfWeek(day);
  const base = `${WEEKDAYS_LONG[dow]}, ${MONTHS_LONG[m - 1]} ${d}, ${y}`;
  if (!isDayClosed(config, day)) return `${base}, available`;
  if (dayOfWeek === null) return base;
  if (config.blockedDates.includes(day) || !config.openDays.includes(dow)) return `${base}, closed`;
  return `${base}, unavailable`;
}

function monthHasOpenDay(config: SchedulerConfig, view: { y: number; m: number }): boolean {
  const total = daysInMonth(view.y, view.m + 1);
  for (let d = 1; d <= total; d++) {
    const day = `${view.y}-${pad2(view.m + 1)}-${pad2(d)}`;
    if (!isDayClosed(config, day)) return true;
  }
  return false;
}

function firstOpenDayInMonth(config: SchedulerConfig, view: { y: number; m: number }): string | null {
  const total = daysInMonth(view.y, view.m + 1);
  for (let d = 1; d <= total; d++) {
    const day = `${view.y}-${pad2(view.m + 1)}-${pad2(d)}`;
    if (!isDayClosed(config, day)) return day;
  }
  return null;
}

function firstMonthWithOpenDay(config: SchedulerConfig, start: { y: number; m: number }): { y: number; m: number } | null {
  const endKey = monthKeyOf(config.maxDate);
  let key = monthKeyOf(`${start.y}-${pad2(start.m + 1)}-01`);
  const end = Math.min(endKey, key + 12);
  while (key <= end) {
    const y = Math.floor(key / 12);
    const m = key % 12;
    if (monthHasOpenDay(config, { y, m })) return { y, m };
    key += 1;
  }
  return null;
}

function monthKeyOf(key: string): number {
  const { y, m } = parseDateKey(key);
  return y * 12 + (m - 1);
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 7) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

/** Steps ±days from a day, skipping closed days; stops at the window edge. */
function stepToOpenDay(config: SchedulerConfig, from: string, days: number): string | null {
  let cursor = from;
  for (let i = 0; i < 31; i++) {
    cursor = addDays(cursor, days);
    if (cursor < config.today || cursor > config.maxDate) return null;
    if (!isDayClosed(config, cursor)) return cursor;
  }
  return null;
}

/** From a target day, walks toward `dir` until it finds an open day (≤7 steps). */
function nearestOpenDay(config: SchedulerConfig, target: string, dir: 1 | -1): string | null {
  let cursor = target;
  for (let i = 0; i < 7; i++) {
    if (!isDayClosed(config, cursor)) return cursor;
    cursor = addDays(cursor, dir);
    if (cursor < config.today || cursor > config.maxDate) return null;
  }
  return null;
}

function MonthCalendar({ config, view, onViewChange, focusedDay, onFocusDay, selectedDate, onSelect }: CalendarProps) {
  if (!view) return null;
  const { y, m } = view;
  const total = daysInMonth(y, m + 1);
  const leading = dayOfWeek(`${y}-${pad2(m + 1)}-01`);

  const cells: Array<string | null> = [];
  for (let i = 0; i < leading; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(`${y}-${pad2(m + 1)}-${pad2(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);

  const thisMonthKey = y * 12 + m;
  const prevDisabled = thisMonthKey <= monthKeyOf(config.today);
  const nextDisabled = thisMonthKey >= monthKeyOf(config.maxDate);

  function shiftMonth(delta: number) {
    let ny = y;
    let nm = m + delta;
    if (nm < 0) { nm = 11; ny -= 1; }
    if (nm > 11) { ny += 1; nm = 0; }
    const key = ny * 12 + nm;
    if (key < monthKeyOf(config.today) || key > monthKeyOf(config.maxDate)) return;
    onViewChange({ y: ny, m: nm });
    const anchor = firstOpenDayInMonth(config, { y: ny, m: nm });
    if (anchor) onFocusDay(anchor);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLTableSectionElement>) {
    const from = focusedDay;
    if (!from) return;
    let next: string | null = null;
    switch (event.key) {
      case 'ArrowLeft': next = stepToOpenDay(config, from, -1); break;
      case 'ArrowRight': next = stepToOpenDay(config, from, 1); break;
      case 'ArrowUp': next = stepToOpenDay(config, from, -7); break;
      case 'ArrowDown': next = stepToOpenDay(config, from, 7); break;
      case 'Home': next = nearestOpenDay(config, addDays(from, -dayOfWeek(from)), 1); break;
      case 'End': next = nearestOpenDay(config, addDays(from, 6 - dayOfWeek(from)), -1); break;
      case 'PageUp': shiftMonth(-1); event.preventDefault(); return;
      case 'PageDown': shiftMonth(1); event.preventDefault(); return;
      default: return;
    }
    if (!next) return;
    event.preventDefault();
    onFocusDay(next);
    const ny = Number(next.slice(0, 4));
    const nm = Number(next.slice(5, 7)) - 1;
    if (ny !== y || nm !== m) onViewChange({ y: ny, m: nm });
  }

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-base font-semibold text-[var(--text-heading)]">
          {MONTHS_LONG[m]} {y}
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            disabled={prevDisabled}
            aria-label="Previous month"
            className="grid size-11 place-items-center rounded-lg border border-[var(--border-strong)] text-[var(--text-heading)] transition-colors hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => void shiftMonth(1)}
            disabled={nextDisabled}
            aria-label="Next month"
            className="grid size-11 place-items-center rounded-lg border border-[var(--border-strong)] text-[var(--text-heading)] transition-colors hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <table className="mt-2 w-full select-none border-collapse" aria-label={`Available dates, ${MONTHS_LONG[m]} ${y}`}>
        <thead>
          <tr>
            {WEEKDAYS_SHORT.map((wd, i) => (
              <th key={wd} scope="col" className="pb-1.5 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <span aria-hidden="true">{wd}</span>
                <span className="sr-only">{WEEKDAYS_LONG[i]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody onKeyDown={onKeyDown}>
          {chunk(cells, 7).map((week, wi) => (
            <tr key={wi}>
              {week.map((day, di) => {
                if (!day) return <td key={di} className="p-0" />;
                const closed = isDayClosed(config, day);
                const selected = day === selectedDate;
                return (
                  <td key={di} className="p-0.5 text-center">
                    <button
                      type="button"
                      disabled={closed}
                      aria-disabled={closed || undefined}
                      aria-pressed={selected}
                      tabIndex={day === focusedDay ? 0 : -1}
                      aria-label={dayAriaLabel(config, day)}
                      onClick={() => onSelect(day)}
                      className={
                        'h-11 w-full rounded-lg text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ' +
                        (selected
                          ? 'bg-[var(--brand-primary)] text-white'
                          : closed
                            ? 'cursor-not-allowed text-[var(--text-muted)] opacity-45'
                            : 'text-[var(--text-heading)] hover:bg-[var(--bg-subtle)]') +
                        (day === config.today && !selected ? ' ring-1 ring-inset ring-[var(--brand-primary)]' : '')
                      }
                    >
                      {Number(day.slice(8, 10))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!monthHasOpenDay(config, view) && (
        <p className="mt-2 text-sm text-[var(--text-muted)]">No open days this month — use the arrow to check the next one.</p>
      )}
    </div>
  );
}

interface SlotsPanelProps {
  service: SchedulerService | null;
  selectedDate: string | null;
  state: SlotsState;
  selectedSlot: SchedulerSlot | null;
  timezone: string;
  onSelectSlot: (slot: SchedulerSlot) => void;
  onRetry: () => void;
}

function SlotsPanel({ service, selectedDate, state, selectedSlot, timezone, onSelectSlot, onRetry }: SlotsPanelProps) {
  return (
    <div aria-busy={state.status === 'loading'} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
      <h4 className="text-sm font-semibold text-[var(--text-heading)]">
        {selectedDate ? `Open times · ${formatShortDate(selectedDate)}` : 'Open times'}
      </h4>
      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
        {service ? `${service.name} · ${service.durationMinutes} min · ${timezoneLabel(timezone)} time` : 'Choose a service first'}
      </p>
      <div className="mt-3">
        {!selectedDate && <p className="text-sm text-[var(--text-muted)]">Pick a date to see open times.</p>}

        {selectedDate && state.status === 'loading' && (
          <div className="grid grid-cols-3 gap-2" role="status" aria-label="Checking availability">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-11 animate-pulse rounded-lg bg-[var(--bg-inset)]" />
            ))}
          </div>
        )}

        {selectedDate && state.status === 'error' && (
          <div role="alert" className="text-sm">
            <p className="text-[var(--text-body)]">We couldn’t load times for this day.</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex h-10 items-center rounded-lg border border-[var(--border-strong)] px-4 text-sm font-semibold hover:bg-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              Try again
            </button>
          </div>
        )}

        {selectedDate && state.status === 'ready' && state.slots.length === 0 && (
          <p className="text-sm text-[var(--text-muted)]">No open times on this day. Try another date.</p>
        )}

        {selectedDate && state.status === 'ready' && state.slots.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {state.slots.map((slot) => {
              const active = selectedSlot?.startIso === slot.startIso;
              return (
                <button
                  key={slot.startIso}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectSlot(slot)}
                  className={
                    'inline-flex h-11 min-w-18 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ' +
                    (active
                      ? 'border-transparent bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-heading)] hover:border-[var(--brand-primary)]')
                  }
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */
/* Step 3 — details                                                      */
/* --------------------------------------------------------------------- */

const NETWORK_COPY = {
  config: 'We couldn’t load booking options right now.',
  submit: 'We couldn’t reach the booking system. Please check your connection and try again.',
};

function validateDetails(name: string, email: string, phone: string): Partial<Record<'name' | 'email' | 'phone', string>> {
  const errors: Partial<Record<'name' | 'email' | 'phone', string>> = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();
  if (!trimmedName) errors.name = 'Please enter your full name.';
  else if (trimmedName.length > 100) errors.name = 'Please shorten your name to 100 characters or fewer.';
  if (trimmedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) errors.email = 'Please enter a valid email address.';
  if (
    trimmedPhone.length > 40 ||
    !/^[0-9+().\-\s xX]+$/i.test(trimmedPhone) ||
    trimmedPhone.replace(/\D/g, '').length < 7 ||
    trimmedPhone.replace(/\D/g, '').length > 15
  ) {
    errors.phone = 'Please enter a valid phone number.';
  }
  return errors;
}

const inputBase =
  'mt-1.5 block w-full rounded-lg border bg-[var(--bg-surface)] px-3 py-3 text-base text-[var(--text-heading)] focus:outline-2 focus:outline-[var(--brand-primary)]';

function inputClass(invalid: boolean): string {
  return invalid ? `${inputBase} border-[var(--status-error)]` : `${inputBase} border-[var(--border-strong)]`;
}

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

function Field({ label, htmlFor, error, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-[var(--text-heading)]">
        {label}
      </label>
      {children}
      {hint && !error && <p id={htmlFor + '-hint'} className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>}
      {error && (
        <p id={htmlFor + '-error'} role="alert" className="mt-1 text-xs font-medium text-[var(--status-error)]">
          {error}
        </p>
      )}
    </div>
  );
}

interface DetailsFormProps {
  service: SchedulerService;
  selectedDate: string;
  selectedSlot: SchedulerSlot;
  timezone: string;
  name: string;
  email: string;
  phone: string;
  onName: (v: string) => void;
  onEmail: (v: string) => void;
  onPhone: (v: string) => void;
  submitting: boolean;
  submitError: string | null;
  stepHeadingRef: React.RefObject<HTMLHeadingElement | null>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
}

function DetailsForm({
  service, selectedDate, selectedSlot, timezone,
  name, email, phone, onName, onEmail, onPhone,
  submitting, submitError, stepHeadingRef, onSubmit, onBack,
}: DetailsFormProps) {
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'phone', string>>>({});

  function revalidateField(field: 'name' | 'email' | 'phone') {
    setErrors((prev) => ({ ...prev, [field]: validateDetails(name, email, phone)[field] }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const all = validateDetails(name, email, phone);
    setErrors(all);
    if (all.name) { nameRef.current?.focus(); return; }
    if (all.email) { emailRef.current?.focus(); return; }
    if (all.phone) { phoneRef.current?.focus(); return; }
    onSubmit(event);
  }

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);

  const emailId = 'sched-email';
  const phoneId = 'sched-phone';
  const nameId = 'sched-name';
  const notesId = 'sched-notes';

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
      <h3 ref={stepHeadingRef} tabIndex={-1} className="text-sm font-semibold text-[var(--text-heading)]">Your details</h3>
      <div className="mt-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 text-sm">
        <p className="font-semibold text-[var(--text-heading)]">
          {service.name} · {selectedSlot.label} – {timeInZone(selectedSlot.endIso, timezone)}
        </p>
        <p className="text-[var(--text-muted)]">{formatLongDate(selectedDate)} · {timezoneLabel(timezone)} time</p>
      </div>

      <div className="mt-5 grid gap-4">
        <Field label="Full name" htmlFor={nameId} error={errors.name}>
          <input
            ref={nameRef}
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(e) => onName(e.target.value)}
            onBlur={() => revalidateField('name')}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? nameId + '-error' : undefined}
            className={inputClass(!!errors.name)}
          />
        </Field>
        <Field label="Email" htmlFor={emailId} error={errors.email}>
          <input
            ref={emailRef}
            id="sched-email"
            name="email"
            type="email"
            autoComplete="email"
            className={inputClass(!!errors.email)}
            value={email}
            onChange={(e) => onEmail(e.target.value)}
            onBlur={() => revalidateField('email')}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? emailId + '-error' : undefined}
          />
        </Field>
        <Field label="Phone" htmlFor={phoneId} error={errors.phone} hint="For appointment reminders.">
          <input
            ref={phoneRef}
            id="sched-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={40}
            className={inputClass(!!errors.phone)}
            value={phone}
            onChange={(e) => onPhone(e.target.value)}
            onBlur={() => revalidateField('phone')}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? phoneId + '-error' : undefined}
          />
        </Field>
        {SHOW_ADDRESS_FIELD && (
          <Field label="Service address (optional)" htmlFor="sched-address">
            <input id="sched-address" name="address" type="text" autoComplete="street-address" maxLength={300} className={inputClass(false)} />
          </Field>
        )}
        <Field label="Anything we should know? (optional)" htmlFor="sched-notes">
          <textarea id="sched-notes" name="notes" rows={3} maxLength={1000} className={inputClass(false) + ' min-h-24 resize-y'} />
        </Field>
      </div>

      {submitError && (
        <div role="alert" className="mt-4 rounded-lg border border-[var(--status-error)] bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--text-heading)]">
          {submitError}
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={onBack} disabled={submitting} className="rr-btn-secondary inline-flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45">
          <ArrowLeft size={17} aria-hidden="true" /> Back
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rr-btn-primary inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <LoaderCircle size={17} className="motion-safe:animate-spin" aria-hidden="true" /> Booking…
            </>
          ) : (
            <>
              Confirm booking <ArrowRight size={17} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

/* --------------------------------------------------------------------- */
/* Step 4 — confirmation + .ics                                          */
/* --------------------------------------------------------------------- */

function toIcsUtc(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function icsEscape(text: string): string {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function buildIcs(summary: BookingSummary): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//' + icsEscape(summary.businessName) + '//Appointments//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:' + summary.bookingId + '@custom-calendar-scheduler',
    'DTSTAMP:' + toIcsUtc(new Date().toISOString()),
    'DTSTART:' + toIcsUtc(summary.startIso),
    'DTEND:' + toIcsUtc(summary.endIso),
    'SUMMARY:' + icsEscape(summary.serviceName + ' — ' + summary.businessName),
    'LOCATION:' + icsEscape(summary.location),
    'DESCRIPTION:' + icsEscape('Booking reference: ' + summary.bookingId + '\nStatus: Confirmed'),
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

function downloadIcs(summary: BookingSummary) {
  const blob = new Blob([buildIcs(summary)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `appointment-${summary.bookingId}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function ConfirmedRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
      <dt className="shrink-0 text-[var(--text-muted)]">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-[var(--text-heading)] [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

interface ConfirmedProps {
  summary: BookingSummary;
  demo: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onReset: () => void;
}

function Confirmed({ summary, demo, headingRef, onReset }: ConfirmedProps) {
  return (
    <div>
      <span className="grid size-12 place-items-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success)]">
        <Check size={26} aria-hidden="true" />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 font-display text-2xl font-bold tracking-tight text-[var(--text-heading)]">
        You’re booked!
      </h3>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        {demo ? 'Demo booking — no calendar event was created.' : 'A confirmation email is on its way to you.'}
      </p>
      <dl className="mt-5 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <ConfirmedRow label="Service">
          {summary.serviceName}
          {summary.priceLabel ? ` · ${summary.priceLabel}` : ''} · {summary.durationMinutes} min
        </ConfirmedRow>
        <ConfirmedRow label="Date">{formatLongDate(summary.date)}</ConfirmedRow>
        <ConfirmedRow label="Time">
          {summary.startTimeLabel} – {summary.endTimeLabel} · {timezoneLabel(summary.timezone)} time
        </ConfirmedRow>
        <ConfirmedRow label="Location">{summary.location || 'To be confirmed'}</ConfirmedRow>
        <ConfirmedRow label="Reference">
          <span className="font-mono-num">{summary.bookingId}</span>
        </ConfirmedRow>
        <ConfirmedRow label="With">{summary.businessName}</ConfirmedRow>
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => downloadIcs(summary)}
          className="rr-btn-secondary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold"
        >
          Add to calendar (.ics)
        </button>
        <button type="button" onClick={onReset} className="rr-btn-primary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold">
          Book another appointment <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */
/* Loading skeleton                                                      */
/* --------------------------------------------------------------------- */

function SchedulerSkeleton() {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-soft)]" aria-hidden="true">
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4 sm:px-7">
        <div className="space-y-2">
          <div className="h-4 w-40 animate-pulse rounded bg-[var(--bg-subtle)]" />
          <div className="h-3 w-56 animate-pulse rounded bg-[var(--bg-subtle)]" />
        </div>
        <div className="h-6 w-28 animate-pulse rounded bg-[var(--bg-subtle)]" />
      </div>
      <div className="space-y-4 px-5 py-6 sm:px-7">
        <div className="h-20 w-full animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
        <div className="h-20 w-full animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
        <div className="h-11 w-32 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
      </div>
    </div>
  );
}
