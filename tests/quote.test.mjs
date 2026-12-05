import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateMonthlyPremium } from '../quote.mjs';

test('uses the selected coverage base rate', () => {
  assert.equal(calculateMonthlyPremium(25, 'liability', 0), 65);
  assert.equal(calculateMonthlyPremium(25, 'comprehensive', 0), 105);
});

test('charges the young-driver fee only below age 25', () => {
  assert.equal(calculateMonthlyPremium(24, 'liability', 0), 95);
  assert.equal(calculateMonthlyPremium(25, 'liability', 0), 65);
});

test('adds twenty dollars for each claim', () => {
  assert.equal(calculateMonthlyPremium(24, 'comprehensive', 2), 175);
});
