"""
Populates backend/data/cabins_template.xlsx with realistic dummy cabin locations
(Email, Floor 1-4, Cabin 101-440, Table 1-6) for all 420 scraped faculty,
then runs sync_excel.py to update SQLite + fast JSON indexes.

Replace these values in cabins_template.xlsx with real campus cabin data
whenever ready and re-run:
  python backend/sync_excel.py backend/data/cabins_template.xlsx
"""

from __future__ import annotations

import re
from pathlib import Path
from openpyxl import load_workbook

from db import DATA_DIR
from sync_excel import sync_excel

XLSX_PATH = DATA_DIR / "cabins_template.xlsx"


def make_email(name: str) -> str:
    clean = re.sub(r"^(dr|prof|mr|mrs|ms)\.?\s+", "", name, flags=re.I)
    parts = [p for p in re.sub(r"[^a-z\s]", "", clean.lower()).split() if p]
    if not parts:
        return ""
    if len(parts) == 1:
        return f"{parts[0]}@alliance.edu.in"
    return f"{parts[0]}.{parts[-1]}@alliance.edu.in"


def main() -> None:
    if not XLSX_PATH.exists():
        raise FileNotFoundError(f"Run generate_excel_template.py first: {XLSX_PATH}")

    wb = load_workbook(XLSX_PATH)
    ws = wb.active

    # Columns: 1=Slug, 2=Name, 3=Email, 4=Designation, 5=Department, 6=Floor, 7=Cabin, 8=Table
    count = 0
    for idx, row in enumerate(ws.iter_rows(min_row=2), start=0):
        name = str(row[1].value or "").strip()
        if not name:
            continue

        # Realistic distribution: Floors 1-4, ~25 cabins per floor, 4 tables per cabin
        floor = (idx % 4) + 1
        cabin_slot = ((idx // 4) % 28) + 1
        cabin = str(floor * 100 + cabin_slot)
        table = str((idx % 6) + 1)
        email = str(row[2].value or "").strip() or make_email(name)

        row[2].value = email
        row[5].value = floor
        row[6].value = cabin
        row[7].value = table
        count += 1

    wb.save(XLSX_PATH)
    print(f"Filled dummy locations for {count} faculty in {XLSX_PATH.name}")
    sync_excel(XLSX_PATH)


if __name__ == "__main__":
    main()
