"""
Exports ultra-fast pre-indexed JSON files from SQLite directly into
src/data/generated/ so the Next.js frontend has:
  1. faculty-index.json   -> compact search index for instant <1ms client search
  2. faculty-by-slug.json -> O(1) lookup map for static profile generation
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from db import fetch_all_faculty, init_db

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "src" / "data" / "generated"


def strip_honorific(name: str) -> str:
    return re.sub(r"^(dr|prof|mr|mrs|ms)\.?\s+", "", name, flags=re.I).strip()


def export_all() -> tuple[int, Path, Path]:
    init_db()
    rows = fetch_all_faculty()

    # Sort alphabetically ignoring Dr./Prof.
    rows.sort(key=lambda r: strip_honorific(r["name"]).lower())

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    index_list = []
    by_slug = {}

    for i, r in enumerate(rows, start=1):
        floor = r["floor"] if r["floor"] is not None else None
        cabin = (r["cabin"] or "").strip()
        table = (r["table_no"] or "").strip()
        department = (r["department"] or r["degree"] or r["faculty_type"] or "").strip()
        school = (r["school"] or r["institution"] or "Alliance University").strip()
        designation = (r["designation"] or r["faculty_type"] or "Faculty").strip()

        summary = {
            "id": f"fac-{i}",
            "slug": r["slug"],
            "name": r["name"],
            "designation": designation,
            "department": department,
            "school": school,
            "photoUrl": r["photo_url"] or r["remote_photo_url"] or "",
            "floor": floor,
            "cabin": cabin,
        }
        index_list.append(summary)

        by_slug[r["slug"]] = {
            **summary,
            "fullPhotoUrl": r["remote_photo_url"] or r["photo_url"] or "",
            "email": r["email"] or "",
            "table": table,
            "about": r["about"] or "",
            "officialProfileUrl": r["official_profile_url"] or "",
            "publications": r["publications"],
            "achievements": r["achievements"],
        }

    index_path = OUT_DIR / "faculty-index.json"
    by_slug_path = OUT_DIR / "faculty-by-slug.json"

    # Compact minified JSON for smallest payload & fastest parse
    index_path.write_text(
        json.dumps(index_list, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    by_slug_path.write_text(
        json.dumps(by_slug, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    print(
        f"Exported {len(index_list)} faculty -> "
        f"{index_path.name} ({index_path.stat().st_size // 1024} KB), "
        f"{by_slug_path.name} ({by_slug_path.stat().st_size // 1024} KB)"
    )
    return len(index_list), index_path, by_slug_path


if __name__ == "__main__":
    export_all()
