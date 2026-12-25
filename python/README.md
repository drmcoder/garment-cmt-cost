# garment-cmt-cost

**CMT (Cut, Make, Trim) cost calculator for garment factories.**

Works out making cost per garment from SAM, your cost per minute (CPM) and line efficiency, adds trims and packaging, and compares countries or factories using the costs you enter. Made by [Scan ERP](https://scanerp.pro/), garment manufacturing ERP for CMT factories.

## Install

Not on PyPI yet. Install it from GitHub:

```bash
pip install "git+https://github.com/drmcoder/garment-cmt-cost.git#subdirectory=python"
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

```python
from garment_cmt_cost import (
    calculate_cmt_cost,
    calculate_cpm,
    calculate_making_cost,
    compare_by_country,
    add_margin,
)

calculate_cmt_cost(sam=15, cpm=0.03, efficiency=0.5, trims=0.30, packaging=0.20)
# → {"making_cost": 0.9, "trims": 0.3, "packaging": 0.2, "cmt_cost": 1.4, "per_dozen_cmt": 16.8, "per_hundred_cmt": 140}

# Compute CPM from your factory's monthly cost
calculate_cpm(monthly_cost=75000, workers=200, hours_per_day=8, working_days=26)
# → 0.03 ($/min)

# Compare countries or factories, with your own cost per minute for each
compare_by_country(
    sam=15, efficiency=0.5, trims=0.3, packaging=0.2,
    cpm_by_country={"nepal": 0.03, "vietnam": 0.05},  # made-up numbers: enter yours
)
# → nepal $1.40 | vietnam $2.00

# Add a factory margin
add_margin(1.40, 15)  # → {"cost": 1.4, "margin": 0.21, "final_price": 1.61}
```

## Changed in 2.0.0

- **The built-in cost per minute by country is gone.** Versions 1.x shipped values such as $0.10 for Bangladesh and $0.18 for India. They were our own estimates, had no published source and were far too high (about three times for Bangladesh). If you quoted with them, please check those quotes.
- `compare_by_country` now takes your own figures in `cpm_by_country`.
- `estimate_cmt_by_country` and `COUNTRY_CPM_DEFAULTS` were removed. Use `calculate_cmt_cost` with your own CPM.

For published labour-cost figures by country, with their source, see [CMT cost by country](https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html).

## Related

- [garment-fabric-consumption](https://github.com/drmcoder/garment-fabric-consumption) — fabric usage
- [garment-line-efficiency](https://github.com/drmcoder/garment-line-efficiency) — efficiency calculation
- [garment-smv-calculator](https://pypi.org/project/garment-smv-calculator/) — SMV / SAM
- [garment-piece-rate](https://pypi.org/project/garment-piece-rate/) — piece-rate payment

## License

MIT © Santosh Rijal / [Scan ERP](https://scanerp.pro)
