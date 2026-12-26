#!/usr/bin/env python3
"""Synchronize the estimated progress badge and README from one reviewed value."""
import argparse
import datetime
import decimal
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
def render(readme, svg, percent, date):
    value = decimal.Decimal(percent)
    if not value.is_finite() or not 0 <= value <= 100:
        raise ValueError("Progress must be between 0 and 100")
    day = datetime.date.fromisoformat(date).strftime("%d.%m.%Y")
    number = f"{value:.2f}".replace(".", ",")
    def replace(pattern, replacement, text):
        result, count = re.subn(pattern, replacement, text)
        if count != 1:
            raise ValueError(f"Expected exactly one match: {pattern}; got {count}")
        return result
    readme = replace(r'Geschätzter Entwicklungsstand: [0-9,]+ Prozent, [0-9.]+', f'Geschätzter Entwicklungsstand: {number} Prozent, {day}', readme)
    readme = replace(r'qualitative Gesamtschätzung vom [0-9.]+', f'qualitative Gesamtschätzung vom {day}', readme)
    svg = replace(r'Geschätzter Entwicklungsstand [0-9,]+ Prozent', f'Geschätzter Entwicklungsstand {number} Prozent', svg)
    svg = replace(r'>[0-9,]+ %</text>', f'>{number} %</text>', svg)
    svg = replace(r'>[0-9]{2}\.[0-9]{2}\.[0-9]{4}</text>', f'>{day}</text>', svg)
    return readme, svg

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--percent", required=True)
    parser.add_argument("--date", required=True, help="YYYY-MM-DD")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    paths = [ROOT / "README.md", ROOT / "docs/repository/development-burst.svg"]
    old = [p.read_text(encoding="utf-8") for p in paths]
    new = render(*old, args.percent, args.date)
    if args.check:
        if list(new) != old:
            raise SystemExit("Progress documentation is out of sync")
    else:
        for path, data in zip(paths, new):
            path.write_text(data, encoding="utf-8")

if __name__ == "__main__":
    main()
