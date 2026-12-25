# garment-cmt-cost

[![Powered by Scan ERP](https://img.shields.io/badge/Powered%20by-Scan%20ERP-047857)](https://scanerp.pro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**CMT (Cut, Make, Trim) cost calculator for garment factories.**

Works out making cost per garment from SAM, your cost per minute (CPM) and line efficiency, adds trims and packaging, and compares countries or factories using the costs you enter. Made by [Scan ERP](https://scanerp.pro/), garment manufacturing ERP for CMT factories.

## Install

```bash
npm install garment-cmt-cost
```

## Formula

```
Making cost = (SAM × CPM) / Efficiency
CMT cost    = Making cost + Trims + Packaging
```

Where:
- **SAM** = Standard Allowed Minutes per garment
- **CPM** = Cost Per Minute of the factory (USD)
- **Efficiency** = decimal (0–1), e.g. 0.50 for 50%
- **Trims** = thread + labels + buttons + zip per garment
- **Packaging** = polybag + hangtag + carton allocation per garment

Example (made-up numbers): SAM 15, CPM $0.03, 50% efficiency, $0.30 trims, $0.20 packaging
→ Making = (15 × 0.03) / 0.5 = **$0.90**; CMT = **$1.40**

CPM here is the cost per **paid** minute. If your CPM is already per produced minute, use an efficiency of 1, or you count efficiency twice.

## Usage

```js
const {
  calculateCMTCost,
  calculateCPM,
  calculateMakingCost,
  compareByCountry,
  addMargin,
} = require('garment-cmt-cost');

calculateCMTCost({ sam: 15, cpm: 0.03, efficiency: 0.5, trims: 0.30, packaging: 0.20 });
// → { makingCost: 0.9, trims: 0.3, packaging: 0.2, cmtCost: 1.4, perDozenCmt: 16.8, perHundredCmt: 140 }

// Compute CPM from your factory's monthly cost
calculateCPM({ monthlyCost: 75000, workers: 200, hoursPerDay: 8, workingDays: 26 });
// → 0.03 ($/min)

// Compare countries or factories, with your own cost per minute for each
compareByCountry({
  sam: 15, efficiency: 0.5, trims: 0.3, packaging: 0.2,
  cpmByCountry: { nepal: 0.03, vietnam: 0.05 }, // made-up numbers: enter yours
});
// → nepal $1.40 | vietnam $2.00

// Add a factory margin
addMargin(1.40, 15); // → { cost: 1.4, margin: 0.21, finalPrice: 1.61 }
```

## Changed in 2.0.0

- **The built-in cost per minute by country is gone.** Versions 1.x shipped values such as $0.10 for Bangladesh and $0.18 for India. They were our own estimates, had no published source and were far too high (about three times for Bangladesh). If you quoted with them, please check those quotes.
- `compareByCountry` now takes your own figures in `cpmByCountry`.
- `estimateCMTByCountry` and `COUNTRY_CPM_DEFAULTS` were removed. Use `calculateCMTCost` with your own CPM.

For published labour-cost figures by country, with their source, see [CMT cost by country](https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html).

## Related

- [garment-fabric-consumption](https://www.npmjs.com/package/garment-fabric-consumption) — fabric usage
- [garment-line-efficiency](https://www.npmjs.com/package/garment-line-efficiency) — efficiency calculation
- [garment-smv-calculator](https://www.npmjs.com/package/garment-smv-calculator) — SMV / SAM
- [garment-piece-rate](https://www.npmjs.com/package/garment-piece-rate) — piece-rate payment

## Try Scan ERP

This calculator is free. The full ERP, with QR bundle tracking and piece-rate payroll, is at **[scanerp.pro](https://scanerp.pro/)**.

- [Live demo](https://scanerp.pro/)
- [CMT cost country comparison 2026](https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html)
- [SMV costing for CMT pricing](https://scanerp.pro/blog/smv-costing-cmt-pricing-garment-factory.html)
- [Free 30-day trial](https://scanerp.pro/#contact)

## License

MIT © Santosh Rijal / [Scan ERP](https://scanerp.pro/)
