import type { FacultySummary, SearchResult } from "@/types/faculty";
import { formatOrdinalFloor, stripHonorific } from "./format";

const TITLE_WORDS = new Set(["dr", "prof", "mr", "mrs", "ms"]);

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeQuery(query: string): string[] {
  return normalizeText(query)
    .split(" ")
    .filter((token) => token.length > 0 && !TITLE_WORDS.has(token));
}

/**
 * Phonetic key tailored for Indian & English names:
 * handles vowel swaps (ee/i/y/u/o/a), repeated letters (ibneeeahud),
 * silent/aspirated 'h' (ibnead / ibneahad), and common consonant equivalents.
 */
export function toPhonetic(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/ph/g, "f")
    .replace(/ck/g, "k")
    .replace(/[cq]/g, "k")
    .replace(/w/g, "v")
    .replace(/z/g, "s")
    .replace(/y/g, "i")
    .replace(/h/g, "")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/[aeiou]+/g, "a");
}

/**
 * Pure consonant skeleton (strips all vowels & 'h') for extreme vowel typos.
 */
function consonantSkeleton(value: string): string {
  return toPhonetic(value).replace(/a/g, "");
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let curr = new Array<number>(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

function phoneticScore(queryRaw: string, targetWords: string[]): number {
  const qJoined = queryRaw.replace(/\s+/g, "");
  if (qJoined.length < 3) return 0;

  const qPhon = toPhonetic(qJoined);
  const qCons = consonantSkeleton(qJoined);
  if (qPhon.length < 2) return 0;

  // Build candidate strings: each word, first+second word joined, and full name joined
  const candidates = [...targetWords];
  if (targetWords.length >= 2) {
    candidates.push(targetWords[0] + targetWords[1]);
    candidates.push(targetWords.join(""));
  }

  let best = 0;

  for (const cand of candidates) {
    if (!cand) continue;
    const cPhon = toPhonetic(cand);
    const cCons = consonantSkeleton(cand);

    // 1. Exact phonetic match (e.g. "eebniahaad", "ibneyahood", "ibneahd" -> "ibnehad")
    if (cPhon === qPhon) {
      best = Math.max(best, 95);
      continue;
    }

    // 2. Phonetic prefix match (e.g. "ibnea" -> "ibnehad")
    if (qPhon.length >= 3 && cPhon.startsWith(qPhon)) {
      best = Math.max(best, 85);
      continue;
    }

    // 3. Phonetic edit distance (handles dropped consonants like "ineahd" -> "ibnehad")
    const maxPhonDist = qPhon.length >= 5 ? 2 : 1;
    const phonDist = levenshtein(qPhon, cPhon);
    const phonPrefixDist =
      cPhon.length >= qPhon.length
        ? levenshtein(qPhon, cPhon.slice(0, qPhon.length))
        : phonDist;
    const minPhonDist = Math.min(phonDist, phonPrefixDist);

    if (minPhonDist <= maxPhonDist && qPhon.length >= 3) {
      best = Math.max(best, 75 - minPhonDist * 15);
    }

    // 4. Consonant skeleton match (handles extreme vowel mutations)
    if (qCons.length >= 2 && cCons.length >= 2) {
      if (cCons === qCons) {
        best = Math.max(best, 80);
      } else if (qCons.length >= 3 && levenshtein(qCons, cCons) <= 1) {
        best = Math.max(best, 60);
      }
    }

    // 5. Raw Levenshtein fallback on raw characters
    const rawTol = qJoined.length >= 5 ? 2 : 1;
    const rawDist = Math.min(
      levenshtein(qJoined, cand),
      cand.length >= qJoined.length
        ? levenshtein(qJoined, cand.slice(0, qJoined.length))
        : 99
    );
    if (rawDist <= rawTol) {
      best = Math.max(best, 65 - rawDist * 15);
    }

    // Tie-breaker bonus when first or last letter matches (e.g. "ineahd" -> "ibnehad")
    if (best > 0) {
      if (cand[0] === qJoined[0]) best += 6;
      if (cand[cand.length - 1] === qJoined[qJoined.length - 1]) best += 6;
    }
  }

  return best;
}

export function searchFaculty(
  list: FacultySummary[],
  query: string
): SearchResult {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return { exact: list, fuzzy: [] };
  }

  const scoredExact: { faculty: FacultySummary; score: number }[] = [];
  const exactIds = new Set<string>();

  for (const faculty of list) {
    const cleanName = normalizeText(stripHonorific(faculty.name));
    const nameWords = cleanName.split(" ");
    const joinedName = nameWords.join("");
    const floorTokens =
      faculty.floor !== null && faculty.floor !== undefined
        ? `floor ${faculty.floor} ${formatOrdinalFloor(faculty.floor)}`
        : "";
    const cabinTokens = faculty.cabin ? `cabin ${faculty.cabin}` : "";
    const otherWords = normalizeText(
      `${faculty.department} ${faculty.school} ${cabinTokens} ${floorTokens}`
    ).split(" ");

    let score = 0;
    let matchedAll = true;

    for (const token of tokens) {
      const nameIdx = nameWords.findIndex((w) => w.startsWith(token));
      if (nameIdx === 0) {
        score += 100;
      } else if (nameIdx > 0) {
        score += 60;
      } else if (joinedName.startsWith(token)) {
        score += 80;
      } else if (otherWords.some((w) => w.startsWith(token))) {
        score += 20;
      } else {
        matchedAll = false;
        break;
      }
    }

    if (matchedAll) {
      scoredExact.push({ faculty, score });
      exactIds.add(faculty.id);
    }
  }

  scoredExact.sort(
    (a, b) =>
      b.score - a.score ||
      stripHonorific(a.faculty.name).localeCompare(stripHonorific(b.faculty.name))
  );

  const exact = scoredExact.map((item) => item.faculty);

  // Phonetic + typo-tolerant recommendations when exact matches are empty
  const joinedQuery = tokens.join(" ");
  const scoredFuzzy: { faculty: FacultySummary; score: number }[] = [];

  if (exact.length === 0 && joinedQuery.replace(/\s+/g, "").length >= 3) {
    for (const faculty of list) {
      if (exactIds.has(faculty.id)) continue;
      const nameWords = normalizeText(stripHonorific(faculty.name)).split(" ");

      // Score whole joined query against name (handles "ibne ahad" -> "ibnehad" and "ibneyahood" -> "ibnehad")
      let score = phoneticScore(joinedQuery, nameWords);

      // Also check per-token phonetic match for multi-word queries like "ibnahd khan"
      if (tokens.length > 1) {
        const tokenScores = tokens.map((t) => phoneticScore(t, nameWords));
        if (tokenScores.every((s) => s > 0)) {
          const avg =
            tokenScores.reduce((sum, s) => sum + s, 0) / tokenScores.length;
          score = Math.max(score, avg + 10);
        }
      }

      if (score >= 45) {
        scoredFuzzy.push({ faculty, score });
      }
    }

    scoredFuzzy.sort(
      (a, b) =>
        b.score - a.score ||
        stripHonorific(a.faculty.name).localeCompare(
          stripHonorific(b.faculty.name)
        )
    );
  }

  return {
    exact,
    fuzzy: scoredFuzzy.slice(0, 8).map((item) => item.faculty),
  };
}

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export function getHighlightSegments(
  name: string,
  query: string
): HighlightSegment[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return [{ text: name, highlighted: false }];
  }

  const words = name.split(" ");
  const segments: HighlightSegment[] = [];

  words.forEach((word, index) => {
    if (index > 0) {
      segments.push({ text: " ", highlighted: false });
    }
    const clean = normalizeText(word);
    if (TITLE_WORDS.has(clean)) {
      segments.push({ text: word, highlighted: false });
      return;
    }
    const match = tokens
      .filter((t) => clean.startsWith(t))
      .sort((a, b) => b.length - a.length)[0];

    if (match) {
      segments.push({ text: word.slice(0, match.length), highlighted: true });
      if (word.length > match.length) {
        segments.push({ text: word.slice(match.length), highlighted: false });
      }
    } else {
      segments.push({ text: word, highlighted: false });
    }
  });

  return segments;
}
