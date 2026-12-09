"""Download the SEC Nigeria weekly NAV spreadsheets for 2026 and record their provenance.

Source page: SEC Nigeria, "2026 Weekly NAV for CIS". Files are saved to ./raw and listed in
manifest.csv with their URL, size, SHA-256 and download date. Existing files are not re-downloaded.
Standard library only. Run:  python download_sec_nav.py
"""
import csv, datetime, hashlib, html, re, time, urllib.parse, urllib.request, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
PAGE = ("https://sec.gov.ng/for-operators/keep-track-of-capital-market-data/net-asset-value-data/"
        "weekly-net-asset-value-for-cis/2026-weekly-nav-for-cis/")
UA = {"User-Agent": "Mozilla/5.0 (research data collection)"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
        return r.read()


def main():
    RAW.mkdir(exist_ok=True)
    page = get(PAGE).decode("utf-8", "replace")
    links = []
    for u in re.findall(r'href="([^"]+\.xlsx[^"]*)"', page, re.I):
        u = urllib.parse.urljoin(PAGE, html.unescape(u))
        if u not in links:
            links.append(u)
    print("links found:", len(links))
    today = datetime.date.today().isoformat()
    rows, failed = [], []
    for u in links:
        name = urllib.parse.unquote(u.split("?")[0].split("/")[-1])
        name = re.sub(r"[^A-Za-z0-9._-]+", "_", name)
        path = RAW / name
        try:
            if not path.exists():
                data = get(urllib.parse.quote(u, safe=":/?=&%"))
                path.write_bytes(data)
                time.sleep(0.5)  # be polite to the server
            data = path.read_bytes()
            zipfile.ZipFile(path).testzip()
            rows.append({"file": name, "url": u, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(), "retrieved": today})
        except Exception as e:  # record, do not hide
            failed.append((name, str(e)[:120]))
    with open(HERE / "manifest.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["file", "url", "bytes", "sha256", "retrieved"])
        w.writeheader()
        w.writerows(sorted(rows, key=lambda r: r["file"]))
    dup = len(rows) - len({r["sha256"] for r in rows})
    print(f"saved: {len(rows)}  failed: {len(failed)}  identical duplicates: {dup}  total MB: {sum(r['bytes'] for r in rows)/1e6:.1f}")
    for f_ in failed:
        print("  FAILED", f_)


if __name__ == "__main__":
    main()
