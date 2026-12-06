"""
Syncs admin cabin Excel sheet (.xlsx) into SQLite (matched by Slug, Email, or Name),
then automatically regenerates the fast static JSON indexes for Next.js.

Usage:
  python backend/sync_excel.py backend/data/cabins_template.xlsx
"""

from __future__ import annotations

import sys
from pathlib import Path
from openpyxl import load_workbook

from db import get_connection, init_db
from export_fast_index import export_all


def sync_excel(xlsx_path: Path) -> None:
    if not xlsx_path.exists():
        raise FileNotFoundError(f"Excel file not found: {xlsx_path}")

    init_db()
    wb = load_workbook(xlsx_path, data_only=True)
    ws = wb.active

    raw_headers = [str(c.value or "").strip().lower() for c in next(ws.iter_rows(min_row=1, max_row=1))]
    col = {h: idx for idx, h in enumerate(raw_headers)}

    def cell(row: tuple, *keys: str) -> str:
        for k in keys:
            if k in col and col[k] < len(row):
                v = row[col[k]].value
                if v is not None:
                    return str(v).strip()
        return ""

    updated = 0
    unmatched: list[str] = []

    with get_connection() as conn:
        for row in ws.iter_rows(min_row=2):
            slug = cell(row, "slug")
            email = cell(row, "email", "official email").lower()
            name = cell(row, "name", "faculty name")
            floor_raw = cell(row, "floor", "floor no", "floor number")
            cabin = cell(row, "cabin", "cabin no", "cabin number")
            table_no = cell(row, "table", "table no", "table number")
            dept = cell(row, "department")

            if not (slug or email or name):
                continue

            floor_val = None
            if floor_raw:
                digits = "".join(ch for ch in floor_raw if ch.isdigit())
                if digits:
                    floor_val = int(digits)
                elif "ground" in floor_raw.lower():
                    floor_val = 0

            # Match priority: slug -> email -> exact name
            target = None
            if slug:
                target = conn.execute("SELECT id FROM faculty WHERE slug = ?", (slug,)).fetchone()
            if not target and email:
                target = conn.execute("SELECT id FROM faculty WHERE LOWER(email) = ?", (email,)).fetchone()
            if not target and name:
                target = conn.execute("SELECT id FROM faculty WHERE LOWER(name) = ?", (name.lower(),)).fetchone()

            if not target:
                unmatched.append(name or email or slug)
                continue

            conn.execute(
                """
                UPDATE faculty
                SET
                    email = CASE WHEN ? != '' THEN ? ELSE email END,
                    department = CASE WHEN ? != '' THEN ? ELSE department END,
                    floor = COALESCE(?, floor),
                    cabin = CASE WHEN ? != '' THEN ? ELSE cabin END,
                    table_no = CASE WHEN ? != '' THEN ? ELSE table_no END,
                    updated_at = datetime('now')
                WHERE id = ?
                """,
                (email, email, dept, dept, floor_val, cabin, cabin, table_no, table_no, target["id"]),
            )
            updated += 1

    print(f"Synced {updated} faculty row(s) from {xlsx_path.name}.")
    if unmatched:
        print(f"Unmatched ({len(unmatched)}): {', '.join(unmatched[:10])}")

    export_all()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python backend/sync_excel.py <path-to-cabins.xlsx>")
        sys.exit(1)
    sync_excel(Path(sys.argv[1]))
