"""
CMT (Cut, Make, Trim) Cost Calculator for Garment Manufacturing.

The CMT cost is what a CMT factory charges a brand — it covers labour and
direct overhead but NOT fabric (which the brand supplies).

Standard formula:
    Making cost  = (SAM × CPM) / Efficiency
    CMT cost     = Making cost + Trims + Packaging

Where:
    SAM        = Standard Allowed Minutes per garment
    CPM        = Cost per PAID minute of the factory (in chosen currency). If your
                 CPM is already per produced minute, pass efficiency=1
    Efficiency = line efficiency as decimal (0–1) — e.g. 0.50 for 50%
    Trims      = thread + labels + buttons + zip etc. per garment
    Packaging  = polybag + hangtag + carton allocation per garment

Reference: https://scanerp.pro/blog/cmt-cost-country-comparison-2026.html
"""

from typing import Dict, List

__version__ = "2.0.0"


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
        >>> r = calculate_cmt_cost(sam=15, cpm=0.03, efficiency=0.5, trims=0.30, packaging=0.20)
        >>> round(r["making_cost"], 2)
        0.9
        >>> round(r["cmt_cost"], 2)
        1.4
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
        >>> round(calculate_cpm(monthly_cost=75000, workers=200, hours_per_day=8, working_days=26), 5)
        0.03005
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
        >>> round(calculate_making_cost(sam=15, cpm=0.03, efficiency=0.5), 2)
        0.9
    """
    if not isinstance(sam, (int, float)) or sam <= 0:
        raise ValueError("sam must be a positive number")
    if not isinstance(cpm, (int, float)) or cpm <= 0:
        raise ValueError("cpm must be a positive number")
    if not isinstance(efficiency, (int, float)) or efficiency <= 0 or efficiency > 1:
        raise ValueError("efficiency must be a decimal between 0 and 1")
    return (sam * cpm) / efficiency


def compare_by_country(
    sam: float,
    efficiency: float,
    cpm_by_country: Dict[str, float],
    trims: float = 0,
    packaging: float = 0,
) -> List[dict]:
    """
    Compare CMT cost of a garment across countries (or factories), using the cost
    per minute you enter for each one.

    Example:
        >>> r = compare_by_country(sam=15, efficiency=0.5, trims=0.3, packaging=0.2,
        ...                         cpm_by_country={"nepal": 0.03, "vietnam": 0.05})
        >>> [(x["country"], round(x["cmt_cost"], 2)) for x in r]
        [('nepal', 1.4), ('vietnam', 2.0)]
    """
    if not isinstance(cpm_by_country, dict) or len(cpm_by_country) == 0:
        raise ValueError(
            "cpm_by_country must be a dict of your own costs per minute, e.g. {'bangladesh': 0.03}. The built-in country values were removed in 2.0.0"
        )
    return [
        {"country": country, "cpm": cpm, **calculate_cmt_cost(sam, cpm, efficiency, trims, packaging)}
        for country, cpm in cpm_by_country.items()
    ]


def add_margin(cost: float, margin_percent: float) -> dict:
    """
    Add a factory margin/profit on top of CMT cost.

    Example:
        >>> r = add_margin(1.40, 15)
        >>> round(r["margin"], 2)
        0.21
        >>> round(r["final_price"], 2)
        1.61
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
    "compare_by_country",
    "add_margin",
]
