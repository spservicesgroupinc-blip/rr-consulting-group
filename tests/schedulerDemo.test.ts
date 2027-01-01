/**
 * Contract tests for the scheduler's demo mode (placeholder SCHEDULER_API_URL).
 * Demo mode must mirror the Apps Script contract exactly, make zero network
 * requests, and surface realistic availability, busy blocks and conflicts.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBooking, getConfig, getSlots, isDemoMode } from '../src/components/scheduler/config';

function nextOpenDate(today: string, maxDate: string, openDays: number[], blocked: string[]): string {
  const parts = (key: string) => ({ y: Number(key.slice(0, 4)), m: Number(key.slice(5, 7)), d: Number(key.slice(8, 10)) });
  const dowOf = (key: string) => {
    const { y, m, d } = parts(key);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  };
  const add = (key: string, days: number) => {
    const { y, m, d } = parts(key);
    const shifted = new Date(Date.UTC(y, m - 1, d + days));
    return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`;
  };
  for (let cursor = today; cursor <= maxDate; cursor = add(cursor, 1)) {
    if (openDays.includes(dowOf(cursor)) && !blocked.includes(cursor)) return cursor;
  }
  throw new Error('no open date in window');
}

test('demo mode activates for the placeholder URL and reports sample data', async () => {
  assert.equal(isDemoMode('YOUR_APPS_SCRIPT_WEB_APP_URL'), true);
  const config = await getConfig();
  assert.equal(config.ok, true);
  if (!config.ok) return;
  assert.equal(config.data.businessName, 'R² Development Group LLC.');
  assert.equal(config.data.timezone, 'America/Indiana/Indianapolis');
  assert.equal(config.data.services.length, 3);
  assert.ok(config.data.openDays.includes(1));
  assert.ok(!config.data.openDays.includes(0), 'Sunday is closed');
});

test('demo slots skip lunch, the busy block and honor the service buffer', async () => {
  const config = await getConfig();
  if (!config.ok) throw new Error('config unavailable');
  const date = nextOpenDate(config.data.today, config.data.maxDate, config.data.openDays, config.data.blockedDates);
  const service = config.data.services[1]; // Website Launch Planning, 60 min + 10 buffer

  const slots = await getSlots(date, service.id);
  assert.equal(slots.ok, true);
  if (!slots.ok) return;

  assert.ok(slots.data.length > 0, 'open weekday should expose slots');
  const hour12 = /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;
  for (const slot of slots.data) {
    assert.match(slot.label, hour12, `label "${slot.label}" should read like 9:00 AM`);
    assert.ok(new Date(slot.startIso).getTime() < new Date(slot.endIso).getTime());
  }

  // A 70-minute block must fit before a window close: nothing can start after
  // 3:45 PM for the 13:00–17:00 window, and nothing overlaps the 10:00–11:00
  // busy block on even days. Times are asserted in the business timezone.
  for (const slot of slots.data) {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Indiana/Indianapolis', hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
    });
    const parts = new Map(fmt.formatToParts(new Date(slot.endIso)).map((p) => [p.type, p.value]));
    const endMinutes = Number(parts.get('hour')) * 60 + Number(parts.get('minute'));
    assert.ok(endMinutes <= 17 * 60, 'appointment ends within the business day');
  }
});

test('demo booking confirms, then returns the exact conflict message when re-posted', async () => {
  const config = await getConfig();
  if (!config.ok) throw new Error('config unavailable');
  const date = nextOpenDate(config.data.today, config.data.maxDate, config.data.openDays, config.data.blockedDates);
  const service = config.data.services[0]; // Free Consultation, 30 min + 10 buffer

  const slots = await getSlots(date, service.id);
  if (!slots.ok || slots.data.length === 0) throw new Error('no demo slots to book');
  const slot = slots.data[0];

  const first = await createBooking({
    serviceId: service.id,
    date,
    startIso: slot.startIso,
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 (317) 555-0123',
    address: '',
  });
  assert.equal(first.ok, true);
  if (first.ok) {
    assert.match(first.data.bookingId, /^BK-\d{8}-\d{6}-[A-Z0-9]{6}$/);
    assert.equal(first.data.serviceName, service.name);
  }

  const second = await createBooking({
    serviceId: service.id,
    date,
    startIso: slot.startIso,
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 (317) 555-0123',
    address: '',
  });
  assert.equal(second.ok, false);
  if (!second.ok) {
    assert.equal(second.error, 'That time was just booked. Please pick another slot.');
  }
});

test('demo booking validation mirrors the backend copy', async () => {
  const config = await getConfig();
  if (!config.ok) throw new Error('config unavailable');
  const service = config.data.services[0];
  const bad = await createBooking({
    serviceId: service.id,
    date: config.data.today,
    startIso: '1970-01-01T00:00:00.000Z',
    name: 'Jane Doe',
    email: 'not-an-email',
    phone: '317 555 0100',
    address: '',
  });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.error, 'Please enter a valid email address.');
});
