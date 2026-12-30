import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateInvestment } from './rrLogic';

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

test('duplicate or unknown extras do not change the estimate', () => {
  const clean = calculateInvestment('local-growth', ['online-booking'], false);
  assert.deepEqual(calculateInvestment('local-growth', ['online-booking', 'online-booking', 'unknown'], false), clean);
});
