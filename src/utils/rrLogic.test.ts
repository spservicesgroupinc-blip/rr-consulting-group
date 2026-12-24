import test from 'node:test';
import assert from 'node:assert/strict';
import { DEVELOPED_BUSINESSES } from '../data/rrData';
import {
  buildPreviewSlug,
  calculateInvestment,
  estimateMonthlyCalls,
  filterBusinesses,
  validatePreviewRequest,
} from './rrLogic';

test('calculateInvestment accurately computes All-In Starter with and without Care Pass', () => {
  const base = calculateInvestment('all-in-starter', [], false);
  assert.equal(base.yearOneTotal, 750);
  assert.equal(base.yearTwoOptionalTotal, 0);
  assert.equal(base.splitPaymentLabel, '$250 down + $500 at launch, or 3 × $250');

  const withPassAndAddon = calculateInvestment(
    'all-in-starter',
    ['missed-call-textback', 'online-booking'],
    true
  );
  // $750 + $350 (missed-call setup) + $300 (booking setup) = $1,400
  assert.equal(withPassAndAddon.yearOneTotal, 1400);
  // $200 (care pass min) + $250 (missed-call annual) = $450
  assert.equal(withPassAndAddon.yearTwoOptionalTotal, 450);
  assert.equal(withPassAndAddon.selectedAddonNames.length, 2);
});

test('calculateInvestment handles Quick Launch and Partner Custom tiers accurately', () => {
  const quick = calculateInvestment('quick-launch', [], false);
  assert.equal(quick.yearOneTotal, 250);
  assert.equal(quick.yearTwoOptionalTotal, 0);

  const partner = calculateInvestment('partner-custom', ['after-hours-receptionist'], false);
  assert.equal(partner.yearOneTotal, 4250);
  assert.equal(partner.yearTwoOptionalTotal, 4400);
});

test('filterBusinesses filters cross-industry catalog by category, search terms, and handles zero results', () => {
  const all = filterBusinesses(DEVELOPED_BUSINESSES, 'All', '');
  assert.equal(all.length, 6);

  const salons = filterBusinesses(DEVELOPED_BUSINESSES, 'Salons & Beauty', '');
  assert.equal(salons.length, 1);
  assert.equal(salons[0].id, 'maison-velour-salon');

  const wellnessRetail = filterBusinesses(DEVELOPED_BUSINESSES, 'Wellness & Retail', '');
  assert.equal(wellnessRetail.length, 2);
  assert.ok(wellnessRetail.every((b) => b.category === 'Wellness & Retail'));

  const bakery = filterBusinesses(DEVELOPED_BUSINESSES, 'All', 'sourdough');
  assert.equal(bakery.length, 1);
  assert.equal(bakery[0].id, 'hearthstone-bakery');

  const boutique = filterBusinesses(DEVELOPED_BUSINESSES, 'All', 'ceramics');
  assert.equal(boutique.length, 1);
  assert.equal(boutique[0].id, 'forma-folk-home');

  const none = filterBusinesses(DEVELOPED_BUSINESSES, 'All', 'nonexistent-company-xyz');
  assert.equal(none.length, 0);
});

test('validatePreviewRequest rejects empty and invalid inputs with clear field errors', () => {
  const invalid = validatePreviewRequest({
    businessName: '',
    ownerName: 'A',
    phone: '555-12',
    email: 'not-an-email',
    town: 'Carmel',
    industry: 'Salons & Beauty',
    packageId: 'all-in-starter',
    addonIds: [],
  });

  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.businessName);
  assert.ok(invalid.errors.ownerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);

  const valid = validatePreviewRequest({
    businessName: 'Atelier Luna Hair Studio',
    ownerName: 'Camille Laurent',
    phone: '(317) 555-0199',
    email: 'camille@atelierluna.com',
    town: 'Carmel, IN',
    industry: 'Salons & Beauty',
    packageId: 'all-in-starter',
    addonIds: ['online-booking'],
  });

  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildPreviewSlug and estimateMonthlyCalls produce deterministic results', () => {
  assert.equal(buildPreviewSlug('Maison Velour & Co.!'), 'maison-velour-co');
  assert.equal(buildPreviewSlug('   '), 'your-business');

  const baseline = estimateMonthlyCalls(20, []);
  const upgraded = estimateMonthlyCalls(20, ['online-booking', 'ai-quote-triage']);
  assert.ok(upgraded.projectedCalls > baseline.projectedCalls);
  assert.ok(upgraded.liftPercent > baseline.liftPercent);
});
