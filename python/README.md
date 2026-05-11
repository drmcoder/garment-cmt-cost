# garment-cmt-cost

**CMT (Cut, Make, Trim) cost calculator for garment factories.**

Calculates per-garment making cost from SAM × CPM × efficiency, supports trims and packaging, and compares CMT cost across major sourcing countries. Built and used in production by [Scan ERP](https://scanerp.pro).

## Install

```bash
pip install garment-cmt-cost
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

Example: SAM 15, CPM $0.10 (Bangladesh), 50% efficiency, $0.30 trims, $0.20 packaging
→ Making = (15 × 0.10) / 0.5 = **$3.00**; CMT = **$3.50**

## Usage

```python
from garment_cmt_cost import (
    calculate_cmt_cost,
    calculate_cpm,
    calculate_making_cost,
    estimate_cmt_by_country,
    compare_by_country,
    add_margin,
    COUNTRY_CPM_DEFAULTS,
)

calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0.5, trims=0.30, packaging=0.20)
# → {"making_cost": 3.0, "cmt_cost": 3.5, "per_dozen_cmt": 42, "per_hundred_cmt": 350}

# Compute CPM from your factory's monthly cost
calculate_cpm(monthly_cost=250000, workers=200, hours_per_day=8, working_days=26)
# → 0.1002 ($/min)

# Compare cost across countries
compare_by_country(
    sam=15, efficiency=0.5, trims=0.3, packaging=0.2,
    countries=["bangladesh", "india", "vietnam", "usa"],
)
# → Bangladesh $3.50 | India $5.90 | Vietnam $5.30 | USA $30.50

# Add a factory margin
add_margin(3.50, 15)  # → {"final_price": 4.025, "margin": 0.525}
```

## Country CPM defaults (approx. USD/min)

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

These are industry averages — use `calculate_cpm` with your own salary + overhead data for accurate costing.

## Related

- [garment-fabric-consumption](https://pypi.org/project/garment-fabric-consumption/) — fabric usage
- [garment-line-efficiency](https://pypi.org/project/garment-line-efficiency/) — efficiency calculation
- [garment-smv-calculator](https://pypi.org/project/garment-smv-calculator/) — SMV / SAM
- [garment-piece-rate](https://pypi.org/project/garment-piece-rate/) — piece-rate payment

## License

MIT © Santosh Rijal / [Scan ERP](https://scanerp.pro)
