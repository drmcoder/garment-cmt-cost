"""
Verification tests for garment-cmt-cost (Python).

Standard verification example:
    SAM = 15, CPM = $0.10 (Bangladesh), efficiency = 0.5 (50%)
    Making cost = (15 × 0.10) / 0.5 = $3.00 per garment
    With $0.30 trims + $0.20 packaging → CMT = $3.50

Run: python test_cmt.py
"""

import math
import sys
sys.path.insert(0, "src")
from garment_cmt_cost import (
    calculate_cmt_cost,
    calculate_cpm,
    calculate_making_cost,
    estimate_cmt_by_country,
    compare_by_country,
    add_margin,
    COUNTRY_CPM_DEFAULTS,
)

passed = 0
failed = 0


def assert_close(actual, expected, label, tolerance=0.01):
    global passed, failed
    if math.isclose(actual, expected, abs_tol=tolerance):
        print(f"  ✓ {label}")
        passed += 1
    else:
        print(f"  ✗ {label}\n    expected: ~{expected}\n    actual:   {actual}")
        failed += 1


def assert_equal(actual, expected, label):
    global passed, failed
    if actual == expected:
        print(f"  ✓ {label}")
        passed += 1
    else:
        print(f"  ✗ {label}\n    expected: {expected}\n    actual:   {actual}")
        failed += 1


def assert_throws(fn, label):
    global passed, failed
    try:
        fn()
        print(f"  ✗ {label} (expected exception, did not throw)")
        failed += 1
    except Exception:
        print(f"  ✓ {label}")
        passed += 1


print("\n=== calculate_cmt_cost (standard verification) ===")
r1 = calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0.5, trims=0.30, packaging=0.20)
assert_close(r1["making_cost"], 3.0, "Making cost = (15 × 0.10) / 0.5 = $3.00")
assert_close(r1["cmt_cost"], 3.5, "CMT cost = 3.0 + 0.3 + 0.2 = $3.50")
assert_close(r1["per_dozen_cmt"], 42, "Per dozen = $42")
assert_close(r1["per_hundred_cmt"], 350, "Per 100 = $350")

print("\n=== calculate_cmt_cost (no trims, no packaging) ===")
r2 = calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0.5)
assert_close(r2["cmt_cost"], 3.0, "No trims/pack → CMT = making cost")
assert_close(r2["trims"], 0, "Trims default to 0")
assert_close(r2["packaging"], 0, "Packaging default to 0")

print("\n=== calculate_cmt_cost (high efficiency reduces cost) ===")
r3 = calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0.75, trims=0.30, packaging=0.20)
assert_close(r3["making_cost"], 2.0, "75% efficiency → making cost = 2.0")
assert_close(r3["cmt_cost"], 2.5, "75% efficiency → CMT = 2.5")

print("\n=== calculate_cpm ===")
cpm1 = calculate_cpm(monthly_cost=50000, workers=200, hours_per_day=8, working_days=26)
assert_close(cpm1, 0.02003, "$50k monthly / 2.496M min = $0.020/min")
cpm2 = calculate_cpm(monthly_cost=250000, workers=200, hours_per_day=8, working_days=26)
assert_close(cpm2, 0.10016, "$250k monthly = ~$0.10/min (Bangladesh-typical)")

print("\n=== calculate_making_cost ===")
assert_close(calculate_making_cost(sam=15, cpm=0.10, efficiency=0.5), 3.0, "Making cost direct")
assert_close(calculate_making_cost(sam=10, cpm=0.18, efficiency=0.6), 3.0, "India example: SAM 10, CPM .18, eff 60%")

print("\n=== estimate_cmt_by_country ===")
bd = estimate_cmt_by_country(sam=15, country="bangladesh", efficiency=0.5, trims=0.3, packaging=0.2)
assert_equal(bd["country"], "bangladesh", "Country = bangladesh")
assert_close(bd["cpm"], 0.10, "Bangladesh CPM = $0.10")
assert_close(bd["cmt_cost"], 3.5, "Bangladesh CMT = $3.50")

usa = estimate_cmt_by_country(sam=15, country="usa", efficiency=0.5, trims=0.3, packaging=0.2)
assert_close(usa["cmt_cost"], 30.5, "USA CMT = (15×1.0)/0.5 + 0.5 = $30.50")

bd2 = estimate_cmt_by_country(sam=15, country="BANGLADESH", efficiency=0.5)
assert_equal(bd2["country"], "bangladesh", "Country name case-insensitive")

print("\n=== compare_by_country ===")
cmp = compare_by_country(
    sam=15, efficiency=0.5, trims=0.3, packaging=0.2,
    countries=["bangladesh", "india", "vietnam", "usa"],
)
assert_equal(len(cmp), 4, "4 countries compared")
assert_close(cmp[0]["cmt_cost"], 3.5, "Bangladesh = $3.50")
assert_close(cmp[1]["cmt_cost"], (15 * 0.18) / 0.5 + 0.5, "India = $5.90")
assert_close(cmp[2]["cmt_cost"], (15 * 0.16) / 0.5 + 0.5, "Vietnam = $5.30")
assert_close(cmp[3]["cmt_cost"], 30.5, "USA = $30.50")

print("\n=== add_margin ===")
m1 = add_margin(3.50, 15)
assert_close(m1["margin"], 0.525, "15% margin on $3.50 = $0.525")
assert_close(m1["final_price"], 4.025, "Final price = $4.025")

m2 = add_margin(10, 0)
assert_close(m2["margin"], 0, "0% margin = 0")
assert_close(m2["final_price"], 10, "No margin → price unchanged")

print("\n=== COUNTRY_CPM_DEFAULTS ===")
assert_close(COUNTRY_CPM_DEFAULTS["ethiopia"], 0.07, "Ethiopia CPM = $0.07")
assert_close(COUNTRY_CPM_DEFAULTS["usa"], 1.00, "USA CPM = $1.00")
has_all = all(c in COUNTRY_CPM_DEFAULTS for c in ["bangladesh", "india", "vietnam", "cambodia", "usa", "ethiopia"])
assert_equal(has_all, True, "Has all major sourcing countries")

print("\n=== Input validation ===")
assert_throws(lambda: calculate_cmt_cost(sam=0, cpm=0.10, efficiency=0.5), "Throws on sam 0")
assert_throws(lambda: calculate_cmt_cost(sam=15, cpm=0, efficiency=0.5), "Throws on cpm 0")
assert_throws(lambda: calculate_cmt_cost(sam=15, cpm=0.10, efficiency=1.5), "Throws on efficiency > 1")
assert_throws(lambda: calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0), "Throws on efficiency 0")
assert_throws(lambda: calculate_cmt_cost(sam=15, cpm=0.10, efficiency=0.5, trims=-1), "Throws on negative trims")
assert_throws(lambda: calculate_cpm(monthly_cost=0, workers=200, hours_per_day=8, working_days=26), "Throws on monthly cost 0")
assert_throws(lambda: estimate_cmt_by_country(sam=15, country="mars", efficiency=0.5), "Throws on unknown country")
assert_throws(lambda: compare_by_country(sam=15, efficiency=0.5, countries=[]), "Throws on empty countries")
assert_throws(lambda: add_margin(-1, 10), "Throws on negative cost")
assert_throws(lambda: add_margin(10, -5), "Throws on negative margin")

print(f"\n{passed}/{passed + failed} tests passed." + (f" {failed} FAILED." if failed > 0 else ""))
sys.exit(1 if failed > 0 else 0)
