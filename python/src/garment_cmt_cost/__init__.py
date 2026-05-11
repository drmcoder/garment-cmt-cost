"""
CMT (Cut, Make, Trim) Cost Calculator for Garment Manufacturing.

The CMT cost is what a CMT factory charges a brand — it covers labour and
direct overhead but NOT fabric (which the brand supplies).

Standard formula:
    Making cost  = (SAM × CPM) / Efficiency
    CMT cost     = Making cost + Trims + Packaging

Where:
    SAM        = Standard Allowed Minutes per garment
    CPM        = Cost Per Minute of factory (in chosen currency)
    Efficiency = line efficiency as decimal (0–1) — e.g. 0.50 for 50%
    Trims      = thread + labels + buttons + zip etc. per garment
    Packaging  = polybag + hangtag + carton allocation per garment

Reference: https://scanerp.pro/blog/cmt-cost-calculation-garment-factory.html
"""

from typing import List

__version__ = "1.0.0"

# Approximate CPM (Cost Per Minute, USD) defaults by country.
# Industry averages — actual values vary by factory. Use `calculate_cpm`
# with your own salary + overhead data for accurate costing.
COUNTRY_CPM_DEFAULTS = {
    "bangladesh": 0.10,
    "ethiopia": 0.07,
    "india": 0.18,
    "pakistan": 0.11,
    "cambodia": 0.12,
    "vietnam": 0.16,
    "srilanka": 0.20,
    "china": 0.25,
    "turkey": 0.30,
    "mexico": 0.40,
    "usa": 1.00,
    "nepal": 0.09,
    "myanmar": 0.08,
}


def calculate_cmt_cost(
    sam: float,
    cpm: float,
    efficiency: float,
    trims: float = 0,
    packaging: float = 0,
) -> dict:
    """
    Calculate CMT cost per garment.

    Example:
        >>> r = calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0.5, trims=0.30, packaging=0.20)
        >>> r["making_cost"]
        3.0
        >>> r["cmt_cost"]
        3.5
    """
    if not isinstance(sam, (int, float)) or sam <= 0:
        raise ValueError("sam must be a positive number")
    if not isinstance(cpm, (int, float)) or cpm <= 0:
        raise ValueError("cpm must be a positive number")
    if not isinstance(efficiency, (int, float)) or efficiency <= 0 or efficiency > 1:
        raise ValueError("efficiency must be a decimal between 0 and 1 (e.g. 0.50 for 50%)")
    if not isinstance(trims, (int, float)) or trims < 0:
        raise ValueError("trims must be a non-negative number")
    if not isinstance(packaging, (int, float)) or packaging < 0:
        raise ValueError("packaging must be a non-negative number")

    making_cost = (sam * cpm) / efficiency
    cmt_cost = making_cost + trims + packaging
    return {
        "making_cost": making_cost,
        "trims": trims,
        "packaging": packaging,
        "cmt_cost": cmt_cost,
        "per_dozen_cmt": cmt_cost * 12,
        "per_hundred_cmt": cmt_cost * 100,
    }


def calculate_cpm(
    monthly_cost: float,
    workers: float,
    hours_per_day: float,
    working_days: float,
) -> float:
    """
    Calculate CPM (Cost Per Minute) from a factory's monthly operating cost.

    CPM = Monthly cost / (Workers × Hours/day × Days × 60)

    Example:
        >>> round(calculate_cpm(monthly_cost=250000, workers=200, hours_per_day=8, working_days=26), 5)
        0.10016
    """
    if not isinstance(monthly_cost, (int, float)) or monthly_cost <= 0:
        raise ValueError("monthly_cost must be a positive number")
    if not isinstance(workers, (int, float)) or workers <= 0:
        raise ValueError("workers must be a positive number")
    if not isinstance(hours_per_day, (int, float)) or hours_per_day <= 0:
        raise ValueError("hours_per_day must be a positive number")
    if not isinstance(working_days, (int, float)) or working_days <= 0:
        raise ValueError("working_days must be a positive number")
    total_minutes = workers * hours_per_day * working_days * 60
    return monthly_cost / total_minutes


def calculate_making_cost(sam: float, cpm: float, efficiency: float) -> float:
    """
    Just the making-cost portion (SAM × CPM / efficiency), without trims/packaging.

    Example:
        >>> calculate_making_cost(sam=15, cpm=0.10, efficiency=0.5)
        3.0
    """
    if not isinstance(sam, (int, float)) or sam <= 0:
        raise ValueError("sam must be a positive number")
    if not isinstance(cpm, (int, float)) or cpm <= 0:
        raise ValueError("cpm must be a positive number")
    if not isinstance(efficiency, (int, float)) or efficiency <= 0 or efficiency > 1:
        raise ValueError("efficiency must be a decimal between 0 and 1")
    return (sam * cpm) / efficiency


def estimate_cmt_by_country(
    sam: float,
    country: str,
    efficiency: float,
    trims: float = 0,
    packaging: float = 0,
) -> dict:
    """
    Estimate CMT cost using a country's default CPM.

    Example:
        >>> r = estimate_cmt_by_country(sam=15, country="bangladesh", efficiency=0.5,
        ...                             trims=0.3, packaging=0.2)
        >>> r["cmt_cost"]
        3.5
    """
    if not isinstance(country, str) or country.lower() not in COUNTRY_CPM_DEFAULTS:
        known = ", ".join(COUNTRY_CPM_DEFAULTS.keys())
        raise ValueError(f'Unknown country "{country}". Known: {known}')
    cpm = COUNTRY_CPM_DEFAULTS[country.lower()]
    result = calculate_cmt_cost(sam, cpm, efficiency, trims, packaging)
    return {"country": country.lower(), "cpm": cpm, **result}


def compare_by_country(
    sam: float,
    efficiency: float,
    countries: List[str],
    trims: float = 0,
    packaging: float = 0,
) -> List[dict]:
    """
    Compare CMT cost of a garment across multiple countries.

    Example:
        >>> r = compare_by_country(sam=15, efficiency=0.5, trims=0.3, packaging=0.2,
        ...                         countries=["bangladesh", "usa"])
        >>> r[0]["cmt_cost"]
        3.5
        >>> r[1]["cmt_cost"]
        30.5
    """
    if not isinstance(countries, list) or len(countries) == 0:
        raise ValueError("countries must be a non-empty list")
    return [
        estimate_cmt_by_country(sam, c, efficiency, trims, packaging)
        for c in countries
    ]


def add_margin(cost: float, margin_percent: float) -> dict:
    """
    Add a factory margin/profit on top of CMT cost.

    Example:
        >>> r = add_margin(3.50, 15)
        >>> r["margin"]
        0.525
        >>> r["final_price"]
        4.025
    """
    if not isinstance(cost, (int, float)) or cost < 0:
        raise ValueError("cost must be a non-negative number")
    if not isinstance(margin_percent, (int, float)) or margin_percent < 0:
        raise ValueError("margin_percent must be a non-negative number")
    margin = cost * (margin_percent / 100)
    return {
        "cost": cost,
        "margin": margin,
        "final_price": cost + margin,
    }


__all__ = [
    "calculate_cmt_cost",
    "calculate_cpm",
    "calculate_making_cost",
    "estimate_cmt_by_country",
    "compare_by_country",
    "add_margin",
    "COUNTRY_CPM_DEFAULTS",
]
