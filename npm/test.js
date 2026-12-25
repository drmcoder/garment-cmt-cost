/**
 * Verification tests for garment-cmt-cost.
 *
 * Standard verification example:
 *   SAM = 15, CPM = $0.10 (round number for easy checking, not a benchmark), efficiency = 0.5 (50%)
 *   Making cost = (15 × 0.10) / 0.5 = $3.00 per garment
 *   With $0.30 trims + $0.20 packaging → CMT = $3.50
 *
 * Run: npm test
 */

const {
  calculateCMTCost,
  calculateCPM,
  calculateMakingCost,
  compareByCountry,
  addMargin,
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
// $50,000 / (200 × 8 × 26 × 60) = 50000 / 2,496,000 = 0.02003...
const cpm1 = calculateCPM({ monthlyCost: 50000, workers: 200, hoursPerDay: 8, workingDays: 26 });
assertClose(cpm1, 0.02003, '$50k monthly / 2.496M min = $0.020/min');
// A larger cost example: $250,000 / (200 × 8 × 26 × 60) = $0.1002/min
const cpm2 = calculateCPM({ monthlyCost: 250000, workers: 200, hoursPerDay: 8, workingDays: 26 });
assertClose(cpm2, 0.10016, '$250k monthly = ~$0.10/min');

console.log('\n=== calculateMakingCost ===');
assertClose(calculateMakingCost({ sam: 15, cpm: 0.10, efficiency: 0.5 }), 3.0, 'Making cost direct');
assertClose(calculateMakingCost({ sam: 10, cpm: 0.18, efficiency: 0.6 }), 3.0, 'SAM 10, CPM .18, eff 60%');

console.log('\n=== compareByCountry (your own CPMs) ===');
const cmp = compareByCountry({
  sam: 15, efficiency: 0.5, trims: 0.3, packaging: 0.2,
  cpmByCountry: { nepal: 0.03, vietnam: 0.05 },
});
assertEqual(cmp.map((r) => r.country), ['nepal', 'vietnam'], 'One result per country, in order');
assertClose(cmp[0].cpm, 0.03, 'Returns the CPM you entered', 1e-9);
assertClose(cmp[0].cmtCost, 1.4, 'nepal: (15×0.03)/0.5 + 0.5 = $1.40', 1e-9);
assertClose(cmp[1].cmtCost, 2.0, 'vietnam: (15×0.05)/0.5 + 0.5 = $2.00', 1e-9);

console.log('\n=== addMargin ===');
const m1 = addMargin(3.50, 15);
assertClose(m1.margin, 0.525, '15% margin on $3.50 = $0.525');
assertClose(m1.finalPrice, 4.025, 'Final price = $4.025');

const m2 = addMargin(10, 0);
assertClose(m2.margin, 0, '0% margin = 0');
assertClose(m2.finalPrice, 10, 'No margin → price unchanged');

console.log('\n=== Built-in country values are gone (2.0.0) ===');
assertEqual(require('./index').COUNTRY_CPM_DEFAULTS, undefined, 'No built-in country CPM table');
assertEqual(require('./index').estimateCMTByCountry, undefined, 'No estimate from a country name alone');

console.log('\n=== Input validation ===');
assertThrows(() => calculateCMTCost({ sam: 0, cpm: 0.10, efficiency: 0.5 }), 'Throws on sam 0');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0, efficiency: 0.5 }), 'Throws on cpm 0');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 1.5 }), 'Throws on efficiency > 1');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0 }), 'Throws on efficiency 0');
assertThrows(() => calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0.5, trims: -1 }), 'Throws on negative trims');
assertThrows(() => calculateCPM({ monthlyCost: 0, workers: 200, hoursPerDay: 8, workingDays: 26 }), 'Throws on monthly cost 0');
assertThrows(() => compareByCountry({ sam: 15, efficiency: 0.5, cpmByCountry: {} }), 'Throws on empty cpmByCountry');
assertThrows(() => compareByCountry({ sam: 15, efficiency: 0.5, cpmByCountry: { nepal: 0 } }), 'Throws on a CPM of 0');
try {
  compareByCountry({ sam: 15, efficiency: 0.5, countries: ['bangladesh'] });
  assertEqual('no error', 'error', '1.x call explains what changed');
} catch (e) {
  assertEqual(/removed in 2\.0\.0/.test(e.message), true, '1.x call explains what changed');
}
assertThrows(() => addMargin(-1, 10), 'Throws on negative cost');
assertThrows(() => addMargin(10, -5), 'Throws on negative margin');

console.log(`\n${passed}/${passed + failed} tests passed.${failed > 0 ? ' ' + failed + ' FAILED.' : ''}`);
process.exit(failed > 0 ? 1 : 0);
