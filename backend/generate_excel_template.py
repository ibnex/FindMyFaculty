"""
Generates backend/data/cabins_template.xlsx pre-filled with all scraped faculty
from SQLite so the admin can simply fill in Email, Floor, Cabin, and Table
and run sync_excel.py.
"""

from __future__ import annotations

from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

from db import DATA_DIR, fetch_all_faculty, init_db

TEMPLATE_PATH = DATA_DIR / "cabins_template.xlsx"


def generate_template() -> Path:
    init_db()
    rows = fetch_all_faculty()

    wb = Workbook()
    ws = wb.active
    ws.title = "Faculty Cabins"

    headers = ["Slug", "Name", "Email", "Designation", "Department", "Floor", "Cabin", "Table"]
    ws.append(headers)

    header_fill = PatternFill(start_color="C84B31", end_color="C84B31", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="left", vertical="center")

    for r in rows:
        ws.append(
            [
                r["slug"],
                r["name"],
                r["email"] or "",
                r["designation"] or "",
                r["department"] or r["degree"] or "",
                r["floor"] if r["floor"] is not None else "",
                r["cabin"] or "",
                r["table_no"] or "",
            ]
        )

    widths = [34, 32, 32, 24, 30, 10, 14, 10]
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[ws.cell(row=1, column=idx).column_letter].width = w

    ws.freeze_panes = "A2"
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    wb.save(TEMPLATE_PATH)
    print(f"Generated Excel template with {len(rows)} faculty -> {TEMPLATE_PATH}")
    return TEMPLATE_PATH


if __name__ == "__main__":
    generate_template()
