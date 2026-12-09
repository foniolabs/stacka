"""Build a weekly dataset of Nigerian money market funds from the SEC weekly NAV spreadsheets.

Input : ./raw/*.xlsx   (downloaded by download_sec_nav.py)
Output: mmf_weekly_2026.csv          one row per fund per week
        mmf_sector_weekly_2026.csv   one row per week
        qa_report.txt                checks and every anomaly found
Standard library only. Values are taken as published: nothing is corrected or filled in.
Run:  python build_mmf_dataset.py
"""
import csv, datetime as dt, re, statistics, sys
from pathlib import Path
from xlsx_reader import read_first_sheet, col_index

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
MONTHS = {m: i for i, m in enumerate("january february march april may june july august september october november december".split(), 1)}


def parse_date(text):
    m = re.search(r"([A-Za-z]+)\s*(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(\d{4})", text or "")
    if m and m.group(1).lower() in MONTHS:
        return dt.date(int(m.group(3)), MONTHS[m.group(1).lower()], int(m.group(2)))
    m = re.search(r"(\d{1,2})(?:st|nd|rd|th)?[ _]+([A-Za-z]+)[ ,_]+(\d{4})", text or "")
    if m and m.group(2).lower() in MONTHS:
        return dt.date(int(m.group(3)), MONTHS[m.group(2).lower()], int(m.group(1)))
    return None


def norm(h):
    return re.sub(r"\s+", " ", str(h)).strip().lower()


def number(v):
    if isinstance(v, float):
        return v
    try:
        return float(str(v).replace(",", ""))
    except (TypeError, ValueError):
        return None


# Renames, each confirmed because the new name's "previous week" NAV equals the old name's NAV.
ALIASES = {
    "fbn money market fund": "first asset money market fund",                 # week ending 2026-04-30
    "legacy money market fund": "fcmbam money market fund",                   # week ending 2026-04-30
    "myrtle mynest money market fund": "myrtle nest money market fund",       # week ending 2026-05-08
    "samtl money market income fund": "samtl money market fund",              # week ending 2026-10-09
}


def fund_key(name):
    s = re.sub(r"[^a-z0-9 ]", " ", name.lower())
    s = " ".join(s.split())
    return ALIASES.get(s, s)


def parse_file(path):
    _, rows = read_first_sheet(path)
    order = sorted(rows)
    hdr = next(r for r in order if any(norm(v) == "fund" for v in rows[r].values()))
    cols = sorted(rows[hdr], key=col_index)
    labels = {c: norm(rows[hdr][c]) for c in cols}
    navs = [c for c in cols if labels[c] == "nav (n)"]
    if len(navs) != 2:
        raise ValueError(f"expected 2 'NAV (N)' columns, found {len(navs)}")
    pct = [c for c in cols if labels[c] == "nav (%)"]
    end = col_index(pct[0]) if pct else 10 ** 6

    def block(start, stop):
        out = {}
        for c in cols:
            if start <= col_index(c) < stop and labels[c] not in out:
                out[labels[c]] = c
        return out

    prev = block(col_index(navs[0]), col_index(navs[1]) - 1)
    cur = block(col_index(navs[1]), end)
    name_col = next(c for c in cols if labels[c] == "fund")
    mgr_col = next(c for c in cols if labels[c] == "fund manager")

    # Split fund rows into sections. A section ends at a Sub-Total row.
    sections, current = [], []
    for r in order:
        if r <= hdr:
            continue
        cells = rows[r]
        if any(norm(v).replace(" ", "") in ("sub-total", "subtotal") for v in cells.values()):
            sections.append((current, cells))
            current = []
        elif number(cells.get("A")) is not None and isinstance(cells.get(name_col), str):
            current.append(cells)
    if current:
        sections.append((current, {}))
    funds, subtotal = max(sections, key=lambda s: sum("money market" in str(f.get(name_col, "")).lower() for f in s[0]))

    heading = {c: str(v) for r in order if r < hdr for c, v in rows[r].items()}
    dated = [(col_index(c), parse_date(v)) for c, v in heading.items() if parse_date(v)]
    right = [d for i, d in sorted(dated) if i >= col_index(navs[1]) - 3]
    file_date = parse_date(path.stem.replace("_", " "))
    week = file_date or (right[-1] if right else None)
    heading_week = right[0] if right else None

    records = []
    for f in funds:
        rec = {"week_ending": week, "source_file": path.name,
               "fund_name": " ".join(str(f[name_col]).split()),
               "fund_manager": " ".join(str(f.get(mgr_col, "")).split())}
        for key, label in (("nav_ngn", "nav (n)"), ("bid_price_ngn", "bid price (n)"), ("offer_price_ngn", "offer price (n)"),
                           ("unitholders", "unitholders"), ("yield_wtd", "yield (wtd)"), ("yield_ytd", "yield (ytd)")):
            rec[key] = number(f.get(cur.get(label, "")))
        rec["_prev_nav"] = number(f.get(prev.get("nav (n)", "")))
        records.append(rec)
    return {"week": week, "heading_week": heading_week, "file": path.name, "records": records,
            "subtotal_nav": number(subtotal.get(cur.get("nav (n)", ""))), "sections": len(sections)}


def main():
    weeks, problems = [], []
    for path in sorted(RAW.iterdir()):
        try:
            weeks.append(parse_file(path))
        except Exception as e:
            problems.append(f"PARSE FAILED {path.name}: {e}")
    weeks.sort(key=lambda w: w["week"])
    q = ["SEC Nigeria money market fund dataset: quality report",
         f"Files parsed: {len(weeks)} of {len(list(RAW.iterdir()))}"] + problems

    dates = [w["week"] for w in weeks]
    gaps = [(a, b, (b - a).days) for a, b in zip(dates, dates[1:]) if not 6 <= (b - a).days <= 8]
    q.append(f"Weeks: {dates[0]} to {dates[-1]}; duplicate dates: {len(dates) - len(set(dates))}; irregular spacing: "
             + (", ".join(f"{a}->{b} ({n}d)" for a, b, n in gaps) or "none"))
    mism = [f"{w['file']}: filename {w['week']} vs heading {w['heading_week']}" for w in weeks if w["heading_week"] and w["heading_week"] != w["week"]]
    q.append(f"Filename date differs from sheet heading date in {len(mism)} file(s):")
    q += ["  " + m for m in mism]

    # 1. fund NAVs add up to the published subtotal
    q.append("\n[1] Sum of fund NAV against the SEC sub-total")
    bad = 0
    for w in weeks:
        s = sum(r["nav_ngn"] or 0 for r in w["records"])
        if w["subtotal_nav"] is None:
            q.append(f"  {w['week']}: no sub-total found"); bad += 1
        elif abs(s - w["subtotal_nav"]) > max(1e6, 1e-4 * w["subtotal_nav"]):
            q.append(f"  {w['week']}: funds {s:,.0f} vs sub-total {w['subtotal_nav']:,.0f} (diff {s - w['subtotal_nav']:+,.0f})"); bad += 1
    q.append(f"  weeks that reconcile: {len(weeks) - bad} of {len(weeks)}")

    # 2. 'previous week' column agrees with the previous file
    q.append("\n[2] Each file's previous-week NAV against the earlier file")
    checked = differ = 0
    examples = []
    for a, b in zip(weeks, weeks[1:]):
        earlier = {fund_key(r["fund_name"]): r["nav_ngn"] for r in a["records"]}
        for r in b["records"]:
            k = fund_key(r["fund_name"])
            if k in earlier and earlier[k] and r["_prev_nav"]:
                checked += 1
                if abs(r["_prev_nav"] / earlier[k] - 1) > 0.001:
                    differ += 1
                    examples.append((abs(r["_prev_nav"] / earlier[k] - 1), f"  {b['week']} {r['fund_name']}: restated {earlier[k]:,.0f} -> {r['_prev_nav']:,.0f}"))
    q.append(f"  compared {checked} fund-weeks; differ by more than 0.1%: {differ}")
    q += [e for _, e in sorted(examples, reverse=True)[:12]]

    rows = [r for w in weeks for r in w["records"]]

    # flags: values kept as published, but marked
    by_fund = {}
    for r in rows:
        r["fund_id"] = fund_key(r["fund_name"]).replace(" ", "-")
        flags = []
        if r["yield_wtd"] is None or not 0.03 <= r["yield_wtd"] <= 0.40:
            flags.append("yield_missing_or_outside_3_to_40pct")
        r["flag"] = ";".join(flags)
        by_fund.setdefault(r["fund_id"], []).append(r)
    spikes = []
    for series in by_fund.values():
        for a, b, c in zip(series, series[1:], series[2:]):
            if a["nav_ngn"] and b["nav_ngn"] and c["nav_ngn"]:
                up, down = b["nav_ngn"] / a["nav_ngn"] - 1, c["nav_ngn"] / b["nav_ngn"] - 1
                if (up >= 1.0 and down <= -0.5) or (up <= -0.5 and down >= 1.0):
                    b["flag"] = ";".join(filter(None, [b["flag"], "nav_spike_reversed_next_week"]))
                    spikes.append(f"  {b['week_ending']} {b['fund_name']}: {a['nav_ngn']/1e9:,.2f}bn -> {b['nav_ngn']/1e9:,.2f}bn -> {c['nav_ngn']/1e9:,.2f}bn")
    q.append("")
    q.append(f"[4b] One-week NAV spikes that reverse (possible reporting error; verify): {len(spikes)}")
    q += spikes

    # 3. names
    names = {}
    for r in rows:
        names.setdefault(fund_key(r["fund_name"]), set()).add(r["fund_name"])
    q.append(f"\n[3] Distinct fund names after normalising case and punctuation: {len(names)}")
    count = {k: sum(fund_key(r["fund_name"]) == k for r in rows) for k in names}
    q.append("  names present in fewer than all weeks (check for renames, launches, closures):")
    q += [f"  {sorted(names[k])[0]}: {n} weeks" for k, n in sorted(count.items(), key=lambda kv: kv[1]) if n < len(weeks)]

    # 4. values
    q.append("\n[4] Missing or implausible values")
    for field in ("nav_ngn", "unitholders", "yield_wtd", "yield_ytd", "bid_price_ngn"):
        q.append(f"  missing {field}: {sum(r[field] is None for r in rows)}")
    odd = [r for r in rows if r["yield_wtd"] is not None and not 0.03 <= r["yield_wtd"] <= 0.40]
    q.append(f"  weekly yield outside 3% to 40%: {len(odd)}")
    q += [f"    {r['week_ending']} {r['fund_name']}: {r['yield_wtd']}" for r in odd[:15]]
    zero = [r for r in rows if r["nav_ngn"] is not None and r["nav_ngn"] <= 0]
    q.append(f"  NAV zero or negative: {len(zero)}")

    # write fund-level data
    fields = ["week_ending", "fund_id", "fund_name", "fund_manager", "nav_ngn", "bid_price_ngn", "offer_price_ngn", "unitholders", "yield_wtd", "yield_ytd", "flag", "source_file"]
    with open(HERE / "mmf_weekly_2026.csv", "w", newline="", encoding="utf-8") as f:
        wr = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        wr.writeheader()
        wr.writerows(rows)

    # sector table
    sector = []
    for w in weeks:
        rs = w["records"]
        total = sum(r["nav_ngn"] or 0 for r in rs)
        ys = [r["yield_wtd"] for r in rs if r["yield_wtd"] and 0.03 <= r["yield_wtd"] <= 0.40]
        both = [r for r in rs if r["yield_wtd"] is not None and r["yield_ytd"] is not None]
        sizes = sorted((r["nav_ngn"] or 0 for r in rs), reverse=True)
        sector.append({"week_ending": w["week"], "funds": len(rs), "total_nav_ngn": round(total),
                       "unitholders": int(sum(r["unitholders"] or 0 for r in rs)),
                       "median_yield_wtd": round(statistics.median(ys), 6) if ys else None,
                       "min_yield_wtd": round(min(ys), 6) if ys else None, "max_yield_wtd": round(max(ys), 6) if ys else None,
                       "largest_fund_share": round(sizes[0] / total, 4), "top3_share": round(sum(sizes[:3]) / total, 4),
                       "share_wtd_equals_ytd": round(sum(abs(r["yield_wtd"] - r["yield_ytd"]) < 0.0002 for r in both) / len(both), 3) if both else None})
    with open(HERE / "mmf_sector_weekly_2026.csv", "w", newline="", encoding="utf-8") as f:
        wr = csv.DictWriter(f, fieldnames=list(sector[0]))
        wr.writeheader()
        wr.writerows(sector)

    # weekly NAV changes (descriptive only; NAV change is not the same as withdrawals)
    changes = []
    for a, b in zip(weeks, weeks[1:]):
        earlier = {fund_key(r["fund_name"]): r["nav_ngn"] for r in a["records"]}
        for r in b["records"]:
            k = fund_key(r["fund_name"])
            if earlier.get(k) and r["nav_ngn"]:
                changes.append((r["nav_ngn"] / earlier[k] - 1, b["week"], r["fund_name"], earlier[k]))
    vals = sorted(c[0] for c in changes)
    pick = lambda p: vals[min(len(vals) - 1, int(p * len(vals)))]
    q.append(f"\n[5] Week-on-week NAV change per fund ({len(vals)} fund-weeks)")
    q.append("  percentiles: " + "  ".join(f"p{int(p*100)}={pick(p)*100:+.2f}%" for p in (0.01, 0.05, 0.25, 0.5, 0.75, 0.95, 0.99)))
    for t in (-0.05, -0.10, -0.20):
        hit = [c for c in changes if c[0] <= t]
        big = [c for c in hit if c[3] >= 10e9]
        q.append(f"  falls of {abs(t)*100:.0f}% or more: {len(hit)} fund-weeks ({len(hit)/len(vals)*100:.1f}%); of these in funds above N10bn: {len(big)}")
    q.append("  ten largest falls:")
    q += [f"    {c[1]} {c[2]}: {c[0]*100:+.1f}% (from N{c[3]/1e9:,.2f}bn)" for c in sorted(changes)[:10]]
    sec = [(b["total_nav_ngn"] / a["total_nav_ngn"] - 1, b["week_ending"]) for a, b in zip(sector, sector[1:])]
    q.append(f"  whole sector: worst week {min(sec)[0]*100:+.2f}% ({min(sec)[1]}), best week {max(sec)[0]*100:+.2f}% ({max(sec)[1]}), falls in {sum(s[0] < 0 for s in sec)} of {len(sec)} weeks")

    (HERE / "qa_report.txt").write_text("\n".join(q) + "\n", encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    print("\n".join(q))
    print(f"\nrows written: {len(rows)}  weeks: {len(sector)}")
    for s in (sector[0], sector[len(sector) // 2], sector[-1]):
        print(s)


if __name__ == "__main__":
    main()
