"""
SQLite storage layer for FindMyFaculty backend.
Uses WAL mode + indexes for fast reads/writes and preserves admin cabin data
across re-scrapes of the Alliance University website.
"""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

BACKEND_DIR = Path(__file__).resolve().parent
DATA_DIR = BACKEND_DIR / "data"
DB_PATH = DATA_DIR / "faculty.db"


def get_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS faculty (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                faculty_type TEXT NOT NULL DEFAULT 'Core Faculty',
                designation TEXT NOT NULL DEFAULT '',
                degree TEXT NOT NULL DEFAULT '',
                institution TEXT NOT NULL DEFAULT '',
                department TEXT NOT NULL DEFAULT '',
                school TEXT NOT NULL DEFAULT '',
                email TEXT NOT NULL DEFAULT '',
                photo_url TEXT NOT NULL DEFAULT '',
                remote_photo_url TEXT NOT NULL DEFAULT '',
                about TEXT NOT NULL DEFAULT '',
                official_profile_url TEXT NOT NULL DEFAULT '',
                publications_json TEXT NOT NULL DEFAULT '[]',
                achievements_json TEXT NOT NULL DEFAULT '[]',
                floor INTEGER,
                cabin TEXT NOT NULL DEFAULT '',
                table_no TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE INDEX IF NOT EXISTS idx_faculty_slug ON faculty(slug);
            CREATE INDEX IF NOT EXISTS idx_faculty_email ON faculty(LOWER(email));
            CREATE INDEX IF NOT EXISTS idx_faculty_name ON faculty(LOWER(name));
            CREATE INDEX IF NOT EXISTS idx_faculty_floor ON faculty(floor);
            """
        )


def upsert_scraped_faculty(record: dict[str, Any]) -> None:
    """
    Insert or update scraped profile fields while preserving admin-managed
    cabin/floor/table fields if already populated.
    """
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO faculty (
                slug, name, faculty_type, designation, degree, institution,
                department, school, email, photo_url, remote_photo_url,
                about, official_profile_url, publications_json, achievements_json,
                updated_at
            )
            VALUES (
                :slug, :name, :faculty_type, :designation, :degree, :institution,
                :department, :school, :email, :photo_url, :remote_photo_url,
                :about, :official_profile_url, :publications_json, :achievements_json,
                datetime('now')
            )
            ON CONFLICT(slug) DO UPDATE SET
                name = excluded.name,
                faculty_type = excluded.faculty_type,
                designation = excluded.designation,
                degree = excluded.degree,
                institution = excluded.institution,
                department = CASE WHEN excluded.department != '' THEN excluded.department ELSE faculty.department END,
                school = CASE WHEN excluded.school != '' THEN excluded.school ELSE faculty.school END,
                email = CASE WHEN excluded.email != '' THEN excluded.email ELSE faculty.email END,
                photo_url = CASE WHEN excluded.photo_url != '' THEN excluded.photo_url ELSE faculty.photo_url END,
                remote_photo_url = excluded.remote_photo_url,
                about = CASE WHEN excluded.about != '' THEN excluded.about ELSE faculty.about END,
                official_profile_url = excluded.official_profile_url,
                publications_json = excluded.publications_json,
                achievements_json = excluded.achievements_json,
                updated_at = datetime('now');
            """,
            {
                "slug": record["slug"],
                "name": record["name"],
                "faculty_type": record.get("faculty_type", "Core Faculty"),
                "designation": record.get("designation", ""),
                "degree": record.get("degree", ""),
                "institution": record.get("institution", ""),
                "department": record.get("department", ""),
                "school": record.get("school", ""),
                "email": record.get("email", ""),
                "photo_url": record.get("photo_url", ""),
                "remote_photo_url": record.get("remote_photo_url", ""),
                "about": record.get("about", ""),
                "official_profile_url": record.get("official_profile_url", ""),
                "publications_json": json.dumps(record.get("publications", []), ensure_ascii=False),
                "achievements_json": json.dumps(record.get("achievements", []), ensure_ascii=False),
            },
        )


def fetch_all_faculty() -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM faculty ORDER BY LOWER(name) ASC").fetchall()
        results: list[dict[str, Any]] = []
        for row in rows:
            item = dict(row)
            item["publications"] = json.loads(item.pop("publications_json") or "[]")
            item["achievements"] = json.loads(item.pop("achievements_json") or "[]")
            results.append(item)
        return results
