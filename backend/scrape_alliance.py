"""
Alliance University Official Faculty Scraper (FindMyFaculty Backend)
- Discovers all faculty via Alliance's WordPress AJAX listing endpoint
- Concurrently fetches each faculty's detail page (bio, publications, achievements)
- Downloads & optimizes portrait thumbnails to public/portraits/faculty/<slug>.webp
- Stores structured records in SQLite (backend/data/faculty.db)
- Exports ultra-fast pre-indexed JSON files for Next.js
"""

from __future__ import annotations

import argparse
import io
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup
from PIL import Image

from db import init_db, upsert_scraped_faculty
from export_fast_index import export_all

ROOT_DIR = Path(__file__).resolve().parent.parent
PORTRAITS_DIR = ROOT_DIR / "public" / "portraits" / "faculty"

AJAX_URL = "https://www.alliance.edu.in/wp-admin/admin-ajax.php"
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

FACULTY_TYPES = {
    1: "Core Faculty",
    2: "Oxford-Alliance Faculty",
    3: "International Faculty",
    4: "Visiting or Adjunct Faculty",
    5: "Professor of Practice",
    6: "Corporate Mentors",
}


def make_session() -> requests.Session:
    s = requests.Session()
    s.headers.update(HEADERS)
    adapter = requests.adapters.HTTPAdapter(pool_connections=16, pool_maxsize=16, max_retries=2)
    s.mount("https://", adapter)
    s.mount("http://", adapter)
    return s


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def slug_from_url(url: str, fallback_name: str) -> str:
    path = urlparse(url).path.strip("/")
    parts = [p for p in path.split("/") if p]
    if parts:
        return parts[-1].lower()
    return re.sub(r"[^a-z0-9]+", "-", fallback_name.lower()).strip("-")


def fetch_listing_page(session: requests.Session, type_id: int, page: int) -> dict[str, Any]:
    resp = session.post(
        AJAX_URL,
        data={
            "action": "faculty_listing_load_v2",
            "type_id": str(type_id),
            "page": str(page),
            "search": "",
            "school_filter": "",
            "teach_filter": "",
            "phd_filter": "",
        },
        timeout=25,
    )
    resp.raise_for_status()
    return resp.json()


def parse_listing_cards(html: str, faculty_type: str) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html, "html.parser")
    cards: list[dict[str, Any]] = []
    for card in soup.select(".faculty-card"):
        a = card.select_one("a[href]")
        if not a:
            continue
        url = a["href"].strip()
        name_el = card.select_one("h4")
        name = clean_text(name_el.get_text()) if name_el else ""
        if not name:
            continue
        img = card.select_one(".faculty-image img")
        img_url = ""
        if img:
            img_url = (img.get("data-lazy-src") or img.get("src") or "").strip()
            if img_url.startswith("data:"):
                img_url = ""
        degree = clean_text(card.select_one(".degree").get_text()) if card.select_one(".degree") else ""
        institution = clean_text(card.select_one(".institution").get_text()) if card.select_one(".institution") else ""
        designation = clean_text(card.select_one(".designation").get_text()) if card.select_one(".designation") else ""
        cards.append(
            {
                "slug": slug_from_url(url, name),
                "name": name,
                "faculty_type": faculty_type,
                "designation": designation,
                "degree": degree,
                "institution": institution,
                "remote_photo_url": img_url,
                "official_profile_url": url,
            }
        )
    return cards


def extract_max_page(pagination_html: str) -> int:
    nums = [int(n) for n in re.findall(r'data-page=["\'](\d+)["\']', pagination_html or "")]
    return max(nums) if nums else 1


def discover_all_faculty(session: requests.Session, type_ids: list[int]) -> list[dict[str, Any]]:
    discovered: dict[str, dict[str, Any]] = {}
    for type_id in type_ids:
        label = FACULTY_TYPES.get(type_id, f"Type {type_id}")
        first = fetch_listing_page(session, type_id, 1)
        if not first.get("success"):
            print(f"[warn] Failed listing for type {type_id}")
            continue
        data = first.get("data", {})
        max_page = extract_max_page(data.get("pagination", ""))
        for card in parse_listing_cards(data.get("html", ""), label):
            discovered.setdefault(card["slug"], card)
        print(f"Listing '{label}': {max_page} page(s)...")

        if max_page > 1:
            with ThreadPoolExecutor(max_workers=8) as pool:
                futs = {
                    pool.submit(fetch_listing_page, session, type_id, p): p
                    for p in range(2, max_page + 1)
                }
                for fut in as_completed(futs):
                    try:
                        res = fut.result()
                        if res.get("success"):
                            for card in parse_listing_cards(res["data"].get("html", ""), label):
                                discovered.setdefault(card["slug"], card)
                    except Exception as exc:
                        print(f"  [warn] page {futs[fut]} failed: {exc}")

    print(f"Discovered {len(discovered)} unique faculty profiles.")
    return list(discovered.values())


def parse_publication_item(raw_text: str) -> dict[str, str]:
    text = clean_text(raw_text)
    # Extract 4-digit year if present
    year_match = re.search(r"\b(19\d{2}|20\d{2})\b", text)
    year = year_match.group(1) if year_match else ""
    # Try to split quoted title vs venue
    quote_match = re.search(r'[“"]([^”"]{10,})[”"]', text)
    if quote_match:
        title = clean_text(quote_match.group(1))
        rest = clean_text(text[quote_match.end() :]).lstrip(",.;:- ")
        venue = rest[:160] if rest else "Published Research"
    else:
        title = text[:220]
        venue = "Academic Publication"
    return {"title": title, "venue": venue, "year": year or "—"}


def download_and_optimize_photo(session: requests.Session, url: str, slug: str) -> str:
    if not url or url.startswith("data:"):
        return ""
    PORTRAITS_DIR.mkdir(parents=True, exist_ok=True)
    out_file = PORTRAITS_DIR / f"{slug}.webp"
    public_path = f"/portraits/faculty/{slug}.webp"
    if out_file.exists() and out_file.stat().st_size > 500:
        return public_path
    try:
        resp = session.get(url, timeout=15)
        resp.raise_for_status()
        img = Image.open(io.BytesIO(resp.content)).convert("RGB")
        # Crop/resize cleanly to 220x220 square centered slightly toward top (faces)
        w, h = img.size
        side = min(w, h)
        left = (w - side) // 2
        top = max(0, int((h - side) * 0.2))
        img = img.crop((left, top, left + side, top + side))
        img = img.resize((220, 220), Image.Resampling.LANCZOS)
        img.save(out_file, format="WEBP", quality=78, method=4)
        return public_path
    except Exception:
        return ""


def scrape_profile_detail(session: requests.Session, base_record: dict[str, Any], download_photos: bool) -> dict[str, Any]:
    record = dict(base_record)
    url = record["official_profile_url"]
    try:
        resp = session.get(url, timeout=20)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")

        section = soup.select_one("section.about-section") or soup
        title_el = section.select_one(".about-title")
        if title_el:
            parsed_name = clean_text(title_el.get_text())
            if parsed_name:
                record["name"] = parsed_name

        sub_p = section.select_one("p.about-subtitle")
        if sub_p and clean_text(sub_p.get_text()):
            record["designation"] = clean_text(sub_p.get_text())

        sub_small = section.select_one("small.about-subtitle")
        if sub_small and clean_text(sub_small.get_text()):
            record["department"] = clean_text(sub_small.get_text())

        # Photo fallback from detail page if listing didn't have one
        if not record.get("remote_photo_url"):
            img = section.select_one(".about-image img")
            if img:
                src = (img.get("data-lazy-src") or img.get("src") or "").strip()
                if src and not src.startswith("data:"):
                    record["remote_photo_url"] = src

        # Extract email if present anywhere in about-section
        email_match = re.search(r"[a-zA-Z0-9._%+-]+@alliance\.edu\.in", section.get_text(" "))
        if email_match:
            record["email"] = email_match.group(0).lower()

        # Extract About bio: content inside .about-content excluding label, title, subtitles, and accordion
        about_content = section.select_one(".about-content")
        if about_content:
            clone = BeautifulSoup(str(about_content), "html.parser")
            for sel in [".about-label", ".about-title", ".about-subtitle", ".program-accordion"]:
                for el in clone.select(sel):
                    el.decompose()
            bio = clean_text(clone.get_text(" "))
            if bio:
                record["about"] = bio

        # Extract accordions (Publications, Awards/Achievements, Patents, etc.)
        publications: list[dict[str, str]] = []
        achievements: list[str] = []

        for item in section.select(".program-item"):
            header_el = item.select_one(".program-title")
            content_el = item.select_one(".program-content")
            if not header_el or not content_el:
                continue
            heading = clean_text(header_el.get_text()).lower()
            lis = [clean_text(li.get_text(" ")) for li in content_el.select("li")]
            lis = [x for x in lis if len(x) > 8]
            if not lis:
                paras = [clean_text(p.get_text(" ")) for p in content_el.select("p")]
                lis = [x for x in paras if len(x) > 12]

            if any(k in heading for k in ["publication", "journal", "paper", "book", "article"]):
                for raw in lis[:25]:
                    publications.append(parse_publication_item(raw))
            elif any(
                k in heading
                for k in ["award", "honour", "honor", "achiev", "patent", "grant", "fellow", "recognition", "project", "membership", "research"]
            ):
                for raw in lis[:20]:
                    achievements.append(raw)

        record["publications"] = publications
        record["achievements"] = achievements

        # Infer school if department has school keywords
        dept_text = f"{record.get('department', '')} {record.get('degree', '')}".lower()
        if not record.get("school"):
            if any(k in dept_text for k in ["law", "llm", "llb", "legal"]):
                record["school"] = "Alliance School of Law"
            elif any(k in dept_text for k in ["mba", "business", "finance", "marketing", "management", "commerce"]):
                record["school"] = "Alliance School of Business"
            elif any(k in dept_text for k in ["engineering", "computer", "mechanical", "electronics", "civil", "aerospace", "data science", "technology"]):
                record["school"] = "Alliance College of Engineering and Design"
            elif any(k in dept_text for k in ["english", "economics", "psychology", "liberal", "sociology", "history", "political"]):
                record["school"] = "Alliance School of Liberal Arts"
            else:
                record["school"] = "Alliance University"

        if download_photos and record.get("remote_photo_url"):
            local_photo = download_and_optimize_photo(session, record["remote_photo_url"], record["slug"])
            if local_photo:
                record["photo_url"] = local_photo

    except Exception as exc:
        print(f"  [warn] detail failed for {record['slug']}: {exc}")

    return record


def main() -> None:
    parser = argparse.ArgumentParser(description="Scrape Alliance University faculty into SQLite + fast JSON.")
    parser.add_argument("--types", default="1", help="Comma-separated faculty type IDs (default: 1 = Core Faculty)")
    parser.add_argument("--limit", type=int, default=0, help="Optional max profiles to scrape (0 = all)")
    parser.add_argument("--workers", type=int, default=10, help="Concurrent worker threads (default: 10)")
    parser.add_argument("--no-photos", action="store_true", help="Skip downloading local WebP thumbnails")
    args = parser.parse_args()

    type_ids = [int(x.strip()) for x in args.types.split(",") if x.strip().isdigit()]
    init_db()
    session = make_session()

    t0 = time.time()
    cards = discover_all_faculty(session, type_ids)
    if args.limit > 0:
        cards = cards[: args.limit]

    total = len(cards)
    print(f"Scraping {total} faculty profiles with {args.workers} workers...")
    done = 0

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = [
            pool.submit(scrape_profile_detail, session, card, not args.no_photos)
            for card in cards
        ]
        for fut in as_completed(futs):
            rec = fut.result()
            upsert_scraped_faculty(rec)
            done += 1
            if done % 25 == 0 or done == total:
                elapsed = time.time() - t0
                print(f"  Progress: {done}/{total} ({elapsed:.1f}s)")

    count, _, _ = export_all()
    print(f"Finished! {count} faculty stored in SQLite & exported in {time.time() - t0:.1f}s.")


if __name__ == "__main__":
    main()
