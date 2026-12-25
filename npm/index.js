/**
 * CMT (Cut, Make, Trim) Cost Calculator for Garment Manufacturing.
 *
 * The CMT cost is what a CMT factory charges a brand — covers labour and
 * direct overhead but NOT fabric (which the brand supplies).
 *
 * Standard formula:
 *   Making cost  = (SAM × CPM) / Efficiency
 *   CMT cost     = Making cost + Trims + Packaging
 *
 * Where:
 *   SAM        = Standard Allowed Minutes per garment
 *   CPM        = Cost per PAID minute of the factory (in chosen currency). If your
 *                CPM is already per produced minute, pass efficiency: 1
 *   Efficiency = line efficiency as decimal (0–1) — e.g. 0.50 for 50%
 *   Trims      = thread + labels + buttons + zip etc. per garment
 *   Packaging  = polybag + hangtag + carton allocation per garment
 *
 * Reference: https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html
 *
 * @example
 *   // Example numbers: SAM 15, CPM $0.03, 50% efficiency, $0.30 trims, $0.20 pack
 *   calculateCMTCost({ sam: 15, cpm: 0.03, efficiency: 0.5, trims: 0.30, packaging: 0.20 });
 *   // → { makingCost: 0.90, cmtCost: 1.40, ... }
 */

function calculateCMTCost({
  sam,
  cpm,
  efficiency,
  trims = 0,
  packaging = 0,
}) {
  if (typeof sam !== 'number' || sam <= 0) {
    throw new Error('sam must be a positive number');
  }
  if (typeof cpm !== 'number' || cpm <= 0) {
    throw new Error('cpm must be a positive number');
  }
  if (typeof efficiency !== 'number' || efficiency <= 0 || efficiency > 1) {
    throw new Error('efficiency must be a decimal between 0 and 1 (e.g. 0.50 for 50%)');
  }
  if (typeof trims !== 'number' || trims < 0) {
    throw new Error('trims must be a non-negative number');
  }
  if (typeof packaging !== 'number' || packaging < 0) {
    throw new Error('packaging must be a non-negative number');
  }
  const makingCost = (sam * cpm) / efficiency;
  const cmtCost = makingCost + trims + packaging;
  return {
    makingCost,
    trims,
    packaging,
    cmtCost,
    perDozenCmt: cmtCost * 12,
    perHundredCmt: cmtCost * 100,
  };
}

/**
 * Calculate CPM (Cost Per Minute) from a factory's monthly operating cost.
 *
 * CPM = Monthly cost / (Workers × Hours/day × Days × 60)
 *
 * @example
 *   // $75,000 monthly cost, 200 workers, 8 hr/day, 26 days
 *   calculateCPM({ monthlyCost: 75000, workers: 200, hoursPerDay: 8, workingDays: 26 });
 *   // → 0.03004... ($/min)
 */
function calculateCPM({ monthlyCost, workers, hoursPerDay, workingDays }) {
  if (typeof monthlyCost !== 'number' || monthlyCost <= 0) {
    throw new Error('monthlyCost must be a positive number');
  }
  if (typeof workers !== 'number' || workers <= 0) {
    throw new Error('workers must be a positive number');
  }
  if (typeof hoursPerDay !== 'number' || hoursPerDay <= 0) {
    throw new Error('hoursPerDay must be a positive number');
  }
  if (typeof workingDays !== 'number' || workingDays <= 0) {
    throw new Error('workingDays must be a positive number');
  }
  const totalMinutes = workers * hoursPerDay * workingDays * 60;
  return monthlyCost / totalMinutes;
}

/**
 * Just the making-cost portion (SAM × CPM / efficiency), without trims/packaging.
 *
 * @example
 *   calculateMakingCost({ sam: 15, cpm: 0.03, efficiency: 0.5 });
 *   // → 0.9
 */
function calculateMakingCost({ sam, cpm, efficiency }) {
  if (typeof sam !== 'number' || sam <= 0) {
    throw new Error('sam must be a positive number');
  }
  if (typeof cpm !== 'number' || cpm <= 0) {
    throw new Error('cpm must be a positive number');
  }
  if (typeof efficiency !== 'number' || efficiency <= 0 || efficiency > 1) {
    throw new Error('efficiency must be a decimal between 0 and 1');
  }
  return (sam * cpm) / efficiency;
}

/**
 * Compare CMT cost of a garment across countries (or factories), using the cost
 * per minute you enter for each one.
 *
 * @example
 *   compareByCountry({
 *     sam: 15, efficiency: 0.5, trims: 0.3, packaging: 0.2,
 *     cpmByCountry: { nepal: 0.03, vietnam: 0.05 }, // your own figures
 *   });
 *   // → [ { country: 'nepal', cpm: 0.03, cmtCost: 1.4, ... }, ... ]
 */
function compareByCountry({ sam, efficiency, trims = 0, packaging = 0, cpmByCountry }) {
  if (
    !cpmByCountry ||
    typeof cpmByCountry !== 'object' ||
    Array.isArray(cpmByCountry) ||
    Object.keys(cpmByCountry).length === 0
  ) {
    throw new Error(
      'cpmByCountry must be an object of your own costs per minute, e.g. { bangladesh: 0.03 }. The built-in country values were removed in 2.0.0',
    );
  }
  return Object.entries(cpmByCountry).map(([country, cpm]) => ({
    country,
    cpm,
    ...calculateCMTCost({ sam, cpm, efficiency, trims, packaging }),
  }));
}

/**
 * Add a factory margin/profit on top of CMT cost.
 *
 * @example
 *   addMargin(1.40, 15); // → { cost: 1.4, margin: 0.21, finalPrice: 1.61 }
 */
function addMargin(cost, marginPercent) {
  if (typeof cost !== 'number' || cost < 0) {
    throw new Error('cost must be a non-negative number');
  }
  if (typeof marginPercent !== 'number' || marginPercent < 0) {
    throw new Error('marginPercent must be a non-negative number');
  }
  const margin = cost * (marginPercent / 100);
  return {
    cost,
    margin,
    finalPrice: cost + margin,
  };
}

module.exports = {
  calculateCMTCost,
  calculateCPM,
  calculateMakingCost,
  compareByCountry,
  addMargin,
};
