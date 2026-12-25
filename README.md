# garment-cmt-cost

[![Powered by Scan ERP](https://img.shields.io/badge/Powered%20by-Scan%20ERP-047857)](https://scanerp.pro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**CMT (Cut, Make, Trim) cost calculator for garment factories.**

Works out making cost per garment from SAM, your cost per minute (CPM) and line efficiency, adds trims and packaging, and compares countries or factories using the costs you enter. Made by [Scan ERP](https://scanerp.pro/), garment manufacturing ERP for CMT factories.

## Two languages, same logic

| Language | Install | Source |
|----------|---------|--------|
| Node.js / TypeScript | `npm install garment-cmt-cost` | [npm/](./npm/) |
| Python 3.7+         | `pip install "git+https://github.com/drmcoder/garment-cmt-cost.git#subdirectory=python"` (not on PyPI yet) | [python/](./python/) |

## Formula

```
Making cost = (SAM × CPM) / Efficiency
CMT cost    = Making cost + Trims + Packaging
```

Example (made-up numbers): SAM 15, CPM $0.03, 50% efficiency, $0.30 trims, $0.20 packaging
→ Making = (15 × 0.03) / 0.5 = **$0.90**; CMT = **$1.40**

CPM here is the cost per **paid** minute. If your CPM is already per produced minute, use an efficiency of 1, or you count efficiency twice.

## API

- `calculateCMTCost` / `calculate_cmt_cost`
- `calculateCPM` / `calculate_cpm` — derive CPM from monthly factory cost
- `calculateMakingCost` / `calculate_making_cost`
- `compareByCountry` / `compare_by_country` — compare countries or factories using your own CPMs
- `addMargin` / `add_margin`

## Changed in 2.0.0

- **The built-in cost per minute by country is gone.** Versions 1.x shipped values such as $0.10 for Bangladesh and $0.18 for India. They were our own estimates, had no published source and were far too high (about three times for Bangladesh). If you quoted with them, please check those quotes.
- `compareByCountry` now takes your own figures in `cpmByCountry`.
- `estimateCMTByCountry` and `COUNTRY_CPM_DEFAULTS` were removed. Use `calculateCMTCost` with your own CPM.

For published labour-cost figures by country, with their source, see [CMT cost by country](https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html).

## Try Scan ERP

This calculator is free. The full ERP, with QR bundle tracking and piece-rate payroll, is at **[scanerp.pro](https://scanerp.pro/)**.

- [Live demo](https://scanerp.pro/)
- [CMT cost country comparison 2026](https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html)
- [SMV costing for CMT pricing](https://scanerp.pro/blog/smv-costing-cmt-pricing-garment-factory.html)
- [Free 30-day trial](https://scanerp.pro/#contact)

## License

MIT © Santosh Rijal / [Scan ERP](https://scanerp.pro/)

## Related

- [garment-fabric-consumption](https://github.com/drmcoder/garment-fabric-consumption)
- [garment-line-efficiency](https://github.com/drmcoder/garment-line-efficiency)
- [garment-smv-calculator](https://www.npmjs.com/package/garment-smv-calculator)
- [garment-piece-rate](https://www.npmjs.com/package/garment-piece-rate)


## Related Packages — Scan ERP Garment Toolkit

Part of the [Scan ERP open-source garment toolkit](https://scanerp.pro) — utilities for CMT factory operations, all MIT licensed:

- [aql-sample-size](https://github.com/drmcoder/aql-sample-size) — ISO 2859-1 sample-size lookup (zero-dependency data library)
- [garment-aql-calculator](https://www.npmjs.com/package/garment-aql-calculator) — Full AQL inspection decision engine with pass/fail logic
- [garment-bundle-id](https://www.npmjs.com/package/garment-bundle-id) — Bundle QR code generator + parser (STYLE-LOT-COLOR-SIZE-BUNDLE# format)
- [garment-cmt-cost](https://www.npmjs.com/package/garment-cmt-cost) — CMT cost calculator using your own cost per minute
- [garment-dhu-calculator](https://www.npmjs.com/package/garment-dhu-calculator) — Defects Per Hundred Units with defect-type breakdown + multi-checker aggregation
- [garment-fabric-consumption](https://www.npmjs.com/package/garment-fabric-consumption) — Fabric consumption (knit GSM × area, woven marker length)
- [garment-line-efficiency](https://www.npmjs.com/package/garment-line-efficiency) — Line efficiency, target output, line balance / bottleneck detection
- [garment-piece-rate](https://www.npmjs.com/package/garment-piece-rate) — Piece-rate earnings calculator with bonuses and overtime
- [garment-smv-calculator](https://www.npmjs.com/package/garment-smv-calculator) — Stopwatch SMV/SAM with Westinghouse performance rating

See the curated [awesome-garment-erp](https://github.com/drmcoder/awesome-garment-erp) list for the full Scan ERP ecosystem, or visit [scanerp.pro](https://scanerp.pro) for the production garment manufacturing ERP this toolkit powers.
