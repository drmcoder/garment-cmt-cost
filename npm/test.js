/**
 * Verification tests for garment-cmt-cost.
 *
 * Standard verification example:
 *   SAM = 15, CPM = $0.10 (Bangladesh), efficiency = 0.5 (50%)
 *   Making cost = (15 × 0.10) / 0.5 = $3.00 per garment
 *   With $0.30 trims + $0.20 packaging → CMT = $3.50
 *
 * Run: npm test
 */

const {
  calculateCMTCost,
  calculateCPM,
  calculateMakingCost,
  estimateCMTByCountry,
  compareByCountry,
  addMargin,
  COUNTRY_CPM_DEFAULTS,
} = require('./index');

let passed = 0;
let failed = 0;

function assertClose(actual, expected, label, tolerance = 0.01) {
  if (Math.abs(actual - expected) < tolerance) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.log(`  ✗ ${label}\n    expected: ~${expected}\n    actual:   ${actual}`);
    failed++;
  }
}

function assertEqual(actual, expected, label) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.log(`  ✗ ${label}\n    expected: ${JSON.stringify(expected)}\n    actual:   ${JSON.stringify(actual)}`);
    failed++;
  }
}

function assertThrows(fn, label) {
  try {
    fn();
    console.log(`  ✗ ${label} (expected throw)`);
    failed++;
  } catch (_) {
    console.log(`  ✓ ${label}`);
    passed++;
  }
}

console.log('\n=== calculateCMTCost (standard verification) ===');
const r1 = calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0.5, trims: 0.30, packaging: 0.20 });
assertClose(r1.makingCost, 3.0, 'Making cost = (15 × 0.10) / 0.5 = $3.00');
assertClose(r1.cmtCost, 3.5, 'CMT cost = 3.0 + 0.3 + 0.2 = $3.50');
assertClose(r1.perDozenCmt, 42, 'Per dozen = $42');
assertClose(r1.perHundredCmt, 350, 'Per 100 = $350');

console.log('\n=== calculateCMTCost (no trims, no packaging) ===');
const r2 = calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0.5 });
assertClose(r2.cmtCost, 3.0, 'No trims/pack → CMT = making cost');
assertClose(r2.trims, 0, 'Trims default to 0');
assertClose(r2.packaging, 0, 'Packaging default to 0');

console.log('\n=== calculateCMTCost (high efficiency reduces cost) ===');
const r3 = calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0.75, trims: 0.30, packaging: 0.20 });
assertClose(r3.makingCost, 2.0, '75% efficiency → making cost = 2.0');
assertClose(r3.cmtCost, 2.5, '75% efficiency → CMT = 2.5');

console.log('\n=== calculateCPM ===');
// $50,000 / (200 × 8 × 26 × 60) = 50000 / 2,496,000 = 0.02003... (BD-typical for inflated numbers)
const cpm1 = calculateCPM({ monthlyCost: 50000, workers: 200, hoursPerDay: 8, workingDays: 26 });
assertClose(cpm1, 0.02003, '$50k monthly / 2.496M min = $0.020/min');
// A larger cost example: $250,000 / (200 × 8 × 26 × 60) = $0.1002/min
const cpm2 = calculateCPM({ monthlyCost: 250000, workers: 200, hoursPerDay: 8, workingDays: 26 });
assertClose(cpm2, 0.10016, '$250k monthly = ~$0.10/min (Bangladesh-typical)');

console.log('\n=== calculateMakingCost ===');
assertClose(calculateMakingCost({ sam: 15, cpm: 0.10, efficiency: 0.5 }), 3.0, 'Making cost direct');
assertClose(calculateMakingCost({ sam: 10, cpm: 0.18, efficiency: 0.6 }), 3.0, 'India example: SAM 10, CPM .18, eff 60%');

console.log('\n=== estimateCMTByCountry ===');
const bd = estimateCMTByCountry({ sam: 15, country: 'bangladesh', efficiency: 0.5, trims: 0.3, packaging: 0.2 });
assertEqual(bd.country, 'bangladesh', 'Country = bangladesh');
assertClose(bd.cpm, 0.10, 'Bangladesh CPM = $0.10');
assertClose(bd.cmtCost, 3.5, 'Bangladesh CMT = $3.50');

const usa = estimateCMTByCountry({ sam: 15, country: 'usa', efficiency: 0.5, trims: 0.3, packaging: 0.2 });
assertClose(usa.cmtCost, 30.5, 'USA CMT = (15×1.0)/0.5 + 0.5 = $30.50');

// Case-insensitivity
const bd2 = estimateCMTByCountry({ sam: 15, country: 'BANGLADESH', efficiency: 0.5 });
assertEqual(bd2.country, 'bangladesh', 'Country name case-insensitive');

console.log('\n=== compareByCountry ===');
const cmp = compareByCountry({
  sam: 15, efficiency: 0.5, trims: 0.3, packaging: 0.2,
  countries: ['bangladesh', 'india', 'vietnam', 'usa'],
});
assertEqual(cmp.length, 4, '4 countries compared');
assertClose(cmp[0].cmtCost, 3.5, 'Bangladesh = $3.50');
assertClose(cmp[1].cmtCost, (15 * 0.18) / 0.5 + 0.5, 'India = $5.90');
assertClose(cmp[2].cmtCost, (15 * 0.16) / 0.5 + 0.5, 'Vietnam = $5.30');
assertClose(cmp[3].cmtCost, 30.5, 'USA = $30.50');

console.log('\n=== addMargin ===');
const m1 = addMargin(3.50, 15);
assertClose(m1.margin, 0.525, '15% margin on $3.50 = $0.525');
assertClose(m1.finalPrice, 4.025, 'Final price = $4.025');

const m2 = addMargin(10, 0);
assertClose(m2.margin, 0, '0% margin = 0');
assertClose(m2.finalPrice, 10, 'No margin → price unchanged');

console.log('\n=== COUNTRY_CPM_DEFAULTS ===');
// Sanity check the ordering: Ethiopia cheapest, USA most expensive (in our defaults)
assertClose(COUNTRY_CPM_DEFAULTS.ethiopia, 0.07, 'Ethiopia CPM = $0.07');
assertClose(COUNTRY_CPM_DEFAULTS.usa, 1.00, 'USA CPM = $1.00');
const hasAll = ['bangladesh', 'india', 'vietnam', 'cambodia', 'usa', 'ethiopia'].every(
  (c) => typeof COUNTRY_CPM_DEFAULTS[c] === 'number',
);
assertEqual(hasAll, true, 'Has all major sourcing countries');

console.log('\n=== Input validation ===');
assertThrows(() => calculateCMTCost({ sam: 0, cpm: 0.10, efficiency: 0.5 }), 'Throws on sam 0');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0, efficiency: 0.5 }), 'Throws on cpm 0');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 1.5 }), 'Throws on efficiency > 1');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0 }), 'Throws on efficiency 0');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0.5, trims: -1 }), 'Throws on negative trims');
assertThrows(() => calculateCPM({ monthlyCost: 0, workers: 200, hoursPerDay: 8, workingDays: 26 }), 'Throws on monthly cost 0');
assertThrows(() => estimateCMTByCountry({ sam: 15, country: 'mars', efficiency: 0.5 }), 'Throws on unknown country');
assertThrows(() => compareByCountry({ sam: 15, efficiency: 0.5, countries: [] }), 'Throws on empty countries');
assertThrows(() => addMargin(-1, 10), 'Throws on negative cost');
assertThrows(() => addMargin(10, -5), 'Throws on negative margin');

console.log(`\n${passed}/${passed + failed} tests passed.${failed > 0 ? ' ' + failed + ' FAILED.' : ''}`);
process.exit(failed > 0 ? 1 : 0);
