# garment-cmt-cost

[![Powered by Scan ERP](https://img.shields.io/badge/Powered%20by-Scan%20ERP-047857)](https://scanerp.pro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**CMT (Cut, Make, Trim) cost calculator for garment factories.**

Calculates per-garment making cost from SAM × CPM × efficiency, supports trims and packaging, and compares CMT cost across major sourcing countries. Built and used in production by **[Scan ERP](https://scanerp.pro/)** — the garment manufacturing ERP for CMT factories worldwide.

## Two languages, same logic

| Language | Install | Source |
|----------|---------|--------|
| Node.js / TypeScript | `npm install garment-cmt-cost` | [npm/](./npm/) |
| Python 3.7+         | `pip install garment-cmt-cost` | [python/](./python/) |

## Formula

```
Making cost = (SAM × CPM) / Efficiency
CMT cost    = Making cost + Trims + Packaging
```

Example: SAM 15, CPM $0.10 (Bangladesh), 50% efficiency, $0.30 trims, $0.20 packaging
→ Making = (15 × 0.10) / 0.5 = **$3.00**; CMT = **$3.50**

## API

- `calculateCMTCost` / `calculate_cmt_cost`
- `calculateCPM` / `calculate_cpm` — derive CPM from monthly factory cost
- `calculateMakingCost` / `calculate_making_cost`
- `estimateCMTByCountry` / `estimate_cmt_by_country` — use country CPM default
- `compareByCountry` / `compare_by_country` — cross-country comparison
- `addMargin` / `add_margin`

## Country CPM defaults (USD/min)

| Country     | CPM     | Country     | CPM     |
|-------------|---------|-------------|---------|
| Ethiopia    | $0.07   | Sri Lanka   | $0.20   |
| Myanmar     | $0.08   | China       | $0.25   |
| Nepal       | $0.09   | Turkey      | $0.30   |
| Bangladesh  | $0.10   | Mexico      | $0.40   |
| Pakistan    | $0.11   | USA         | $1.00   |
| Cambodia    | $0.12   |             |         |
| Vietnam     | $0.16   |             |         |
| India       | $0.18   |             |         |

Industry averages — use `calculateCPM` with your own salary + overhead data for accurate costing.

## Try Scan ERP

This calculator is free. The full ERP that uses it daily for CMT quote generation — with live SMV data from your own factory floor — is at **[scanerp.pro](https://scanerp.pro/)**.

- [Live demo](https://scanerp.pro/) · 1.4M+ pieces tracked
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
