import type { Faculty } from "@/types/faculty";

export function formatOrdinalFloor(floor: number | null | undefined): string {
  if (floor === null || floor === undefined) return "—";
  if (floor === 0) return "Ground";
  const mod100 = floor % 100;
  if (mod100 > 10 && mod100 < 14) return `${floor}th`;
  const mod10 = floor % 10;
  if (mod10 === 1) return `${floor}st`;
  if (mod10 === 2) return `${floor}nd`;
  if (mod10 === 3) return `${floor}rd`;
  return `${floor}th`;
}

export function stripHonorific(name: string): string {
  return name.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").trim();
}

export function getInitials(name: string): string {
  return stripHonorific(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatLocationShareText(
  faculty: Pick<Faculty, "name" | "floor" | "cabin" | "table">,
  profileUrl?: string
): string {
  const parts: string[] = [];
  if (faculty.floor !== null && faculty.floor !== undefined) {
    parts.push(`${formatOrdinalFloor(faculty.floor)} Floor`);
  }
  if (faculty.cabin) parts.push(`Cabin ${faculty.cabin}`);
  if (faculty.table) parts.push(`Table ${faculty.table}`);
  const loc = parts.length > 0 ? parts.join(", ") : "Cabin details updating soon";
  const base = `${faculty.name} — ${loc}`;
  return profileUrl ? `${base}\n${profileUrl}` : base;
}

export function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
