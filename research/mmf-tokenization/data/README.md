# Dataset: Nigerian money market funds, weekly, 2026

Built 2026-11-27 from official SEC Nigeria spreadsheets.

## Source and citation

Securities and Exchange Commission, Nigeria. *Weekly Net Asset Value and Unit Price* (collective investment schemes), 46 weekly files for week ended 2 January 2026 to 13 November 2026. [2026 Weekly NAV for CIS](https://sec.gov.ng/for-operators/keep-track-of-capital-market-data/net-asset-value-data/weekly-net-asset-value-for-cis/2026-weekly-nav-for-cis/), retrieved 27 November 2026.

`manifest.csv` lists each file's URL, size and SHA-256, so anyone can confirm they have the same input.

## Reproduce it

Python 3, standard library only. From this folder:

```bash
python download_sec_nav.py
```

```bash
python build_mmf_dataset.py
```

The raw spreadsheets go in `raw/` and are not committed to git. If the SEC replaces a file, its hash will differ from the manifest.

## Files

| File | Content |
|---|---|
| `mmf_weekly_2026.csv` | 2,160 rows: one per fund per week (51 funds) |
| `mmf_sector_weekly_2026.csv` | 46 rows: one per week, totals and concentration |
| `qa_report.txt` | Every check and anomaly |
| `download_sec_nav.py`, `build_mmf_dataset.py`, `xlsx_reader.py` | The code |

## Columns of `mmf_weekly_2026.csv`

| Column | Meaning |
|---|---|
| `week_ending` | Date in the source file name (matches the sheet heading in every file) |
| `fund_id` | Stable identifier, joining renamed funds |
| `fund_name`, `fund_manager` | As published that week |
| `nav_ngn` | Net asset value of the fund, naira |
| `bid_price_ngn`, `offer_price_ngn` | Unit prices as published |
| `unitholders` | Number of investors |
| `yield_wtd`, `yield_ytd` | The sheet's two yield columns, as fractions (0.17 = 17%) |
| `flag` | Marks suspect values. Nothing is deleted or corrected |
| `source_file` | The spreadsheet the row came from |

## Quality checks

| Check | Result |
|---|---|
| Files parsed | 46 of 46, despite three different column layouts |
| Fund values add up to the SEC's sub-total | **46 of 46 weeks** |
| Each file's "previous week" value matches the earlier file | no difference above 0.1% in any compared fund-week |
| Missing values | SCM Capital (13 Feb) lacks yields and investor count; Afrinvest Plutus (31 Jul) lacks a bid price |
| Weekly yield below 3% or above 40% | 15 rows, flagged |
| One-week spike that reverses | 1 (AVA GAM, below), flagged |
| Date spacing | One short and one long gap in March (a Wednesday file, 18 March) |

## Renamed funds

Joined only where the new name's "previous week" value equals the old name's value.

| Old name | New name | First week |
|---|---|---|
| FBN Money Market Fund | First Asset Money Market Fund | 30 April |
| Legacy Money Market Fund | FCMBAM Money Market Fund | 30 April |
| Myrtle Mynest Money Market Fund | Myrtle Nest Money Market Fund | 8 May |
| Samtl Money Market Income Fund | Samtl Money Market Fund | 9 October |

## First descriptive results

| Measure | 2 Jan 2026 | 13 Nov 2026 | Range over the year |
|---|---|---|---|
| Funds | 43 | 51 | 43 to 51 |
| Total value | ₦4.86 trillion | ₦7.02 trillion (+44.4%) | |
| Unitholders | 608,979 | 965,906 (+58.6%) | |
| Median weekly yield | 17.03% | 17.16% | 16.18% to 17.76% |
| Largest fund's share (Stanbic IBTC) | 48.7% | 47.4% | 46.7% to 49.1% |
| Top three funds' share | 70.5% | 68.8% | 68.4% to 70.5% |

**The two yield columns.** In 2,135 of 2,159 rows (98.9%) the "WTD" and "YTD" yields are the same. A one-week actual return of about 17% is impossible, so for these funds both columns behave as a current **annualised** rate, not a gain since January. The SEC files we used do not define the columns; get the definition in writing before the paper states it.

**Weekly changes in fund value** (2,109 fund-week pairs):

- Median +0.81%. One in twenty fund-weeks fell 3.38% or more.
- Falls of 5% or more: 72 (3.4%), of which 23 in funds above ₦10bn.
- Falls of 10% or more: 23 (1.1%), of which 5 in funds above ₦10bn.
- The whole sector fell in only 1 of 45 weeks, by 0.28%.

**Cases to verify before using them**

- **AVA GAM:** ₦2.26bn, then ₦13.02bn on 10 July, then ₦2.11bn on 17 July. Investor count was 597 on 10 July and 433 on 17 July. Possibly a reporting error or a one-off deposit and withdrawal. Do not treat the 84% "fall" as a run.
- **FSL:** ₦7.78bn to ₦5.40bn in the week to 9 October with investors falling from 1,270 to 1,166, then partly recovering to ₦6.62bn. A candidate real withdrawal.

## Limits

1. **A fall in value is not the same as withdrawals.** Value changes with new money, withdrawals, income earned and paid out, and valuation changes. Gross subscriptions and redemptions are not published here.
2. **Weekly only.** Runs can happen within days; this cannot see them.
3. **No holdings.** The files do not say what each fund owns or how liquid it is. Fund reports are needed.
4. **No stress year.** 2026 shows no sector-wide run, so this data alone cannot estimate behaviour in a crisis. Earlier years, if available, should be added.
5. **As published.** Yields' basis (before or after fees, day count) is not stated in the columns.
