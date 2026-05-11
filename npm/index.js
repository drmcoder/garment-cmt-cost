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
 *   CPM        = Cost Per Minute of factory (in chosen currency)
 *   Efficiency = line efficiency as decimal (0–1) — e.g. 0.50 for 50%
 *   Trims      = thread + labels + buttons + zip etc. per garment
 *   Packaging  = polybag + hangtag + carton allocation per garment
 *
 * Reference: https://scanerp.pro/blog/cmt-cost-calculation-garment-factory.html
 *
 * @example
 *   // SAM 15, CPM $0.10 (Bangladesh), 50% efficiency, $0.30 trims, $0.20 pack
 *   calculateCMTCost({ sam: 15, cpm: 0.10, efficiency: 0.5, trims: 0.30, packaging: 0.20 });
 *   // → { makingCost: 3.0, cmtCost: 3.50, ... }
 */

/**
 * Approximate CPM (Cost Per Minute, USD) defaults by country.
 * These are industry averages — actual values vary by factory. Use
 * `calculateCPM` with your own salary + overhead data for accurate costing.
 */
const COUNTRY_CPM_DEFAULTS = {
  bangladesh: 0.10,
  ethiopia: 0.07,
  india: 0.18,
  pakistan: 0.11,
  cambodia: 0.12,
  vietnam: 0.16,
  srilanka: 0.20,
  china: 0.25,
  turkey: 0.30,
  mexico: 0.40,
  usa: 1.00,
  nepal: 0.09,
  myanmar: 0.08,
};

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
 *   // $50,000 monthly cost, 200 workers, 8 hr/day, 26 days
 *   calculateCPM({ monthlyCost: 50000, workers: 200, hoursPerDay: 8, workingDays: 26 });
 *   // → 0.2003... ($/min)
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
 *   calculateMakingCost({ sam: 15, cpm: 0.10, efficiency: 0.5 });
 *   // → 3.0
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
 * Estimate CMT cost using a country's default CPM.
 *
 * @example
 *   estimateCMTByCountry({ sam: 15, country: 'bangladesh', efficiency: 0.5, trims: 0.3, packaging: 0.2 });
 *   // → { cmtCost: 3.50, country: 'bangladesh', cpm: 0.10, ... }
 */
function estimateCMTByCountry({ sam, country, efficiency, trims = 0, packaging = 0 }) {
  if (typeof country !== 'string' || !COUNTRY_CPM_DEFAULTS[country.toLowerCase()]) {
    throw new Error(
      `Unknown country "${country}". Known: ${Object.keys(COUNTRY_CPM_DEFAULTS).join(', ')}`,
    );
  }
  const cpm = COUNTRY_CPM_DEFAULTS[country.toLowerCase()];
  const result = calculateCMTCost({ sam, cpm, efficiency, trims, packaging });
  return { country: country.toLowerCase(), cpm, ...result };
}

/**
 * Compare CMT cost of a garment across multiple countries.
 *
 * @example
 *   compareByCountry({
 *     sam: 15, efficiency: 0.5, trims: 0.3, packaging: 0.2,
 *     countries: ['bangladesh', 'india', 'usa']
 *   });
 *   // → [ { country: 'bangladesh', cmtCost: 3.5, ... }, ... ]
 */
function compareByCountry({ sam, efficiency, trims = 0, packaging = 0, countries }) {
  if (!Array.isArray(countries) || countries.length === 0) {
    throw new Error('countries must be a non-empty array');
  }
  return countries.map((country) =>
    estimateCMTByCountry({ sam, country, efficiency, trims, packaging }),
  );
}

/**
 * Add a factory margin/profit on top of CMT cost.
 *
 * @example
 *   addMargin(3.50, 15); // → { cost: 3.5, margin: 0.525, finalPrice: 4.025 }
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
  estimateCMTByCountry,
  compareByCountry,
  addMargin,
  COUNTRY_CPM_DEFAULTS,
};
