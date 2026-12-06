# FindMyFaculty Backend

Fast data pipeline for collecting Alliance University faculty profiles, merging admin cabin Excel sheets, storing in SQLite, and exporting pre-indexed static JSON bundles for instant frontend access.

## Architecture (Built for Speed)
1. **`backend/data/faculty.db` (SQLite WAL)** — Structured source of truth with B-tree indexes on `slug`, `email`, `name`, and `floor`. Re-scraping never wipes admin-entered cabin numbers.
2. **`src/data/generated/faculty-index.json`** — Tiny minified search index (~60–80 KB) for `<1ms` client-side phonetic search + infinite scroll.
3. **`src/data/generated/faculty-by-slug.json`** — Keyed O(1) map used by Next.js SSG to pre-render every `/faculty/[slug]` page at build time (zero runtime DB latency).
4. **`public/portraits/faculty/<slug>.webp`** — Local `220×220` WebP thumbnails (~6 KB each) so faculty photos load instantaneously.

## Commands

```powershell
# 1. Install dependencies
pip install -r backend/requirements.txt

# 2. Scrape official Alliance University faculty (Core Faculty by default)
python backend/scrape_alliance.py

# 3. Generate a pre-filled Excel sheet for cabin/floor/table entry
python backend/generate_excel_template.py

# 4. After editing cabins_template.xlsx, sync changes into SQLite & rebuild JSON indexes
python backend/sync_excel.py backend/data/cabins_template.xlsx
```
