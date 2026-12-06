import Link from "next/link";
import { MapPin } from "lucide-react";
import type { FacultySummary } from "@/types/faculty";
import { formatOrdinalFloor } from "@/lib/format";
import { getHighlightSegments } from "@/lib/search";
import { FacultyAvatar } from "./FacultyAvatar";

interface FacultyCardProps {
  faculty: FacultySummary;
  query: string;
  priority?: boolean;
}

export function FacultyCard({
  faculty,
  query,
  priority = false,
}: FacultyCardProps) {
  const nameSegments = getHighlightSegments(faculty.name, query);

  return (
    <Link
      href={`/faculty/${faculty.slug}`}
      className="paper-card paper-card-interactive group flex items-center gap-3.5 rounded-2xl p-3.5 text-left sm:flex-col sm:items-stretch sm:gap-3 sm:p-5"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <FacultyAvatar
          src={faculty.photoUrl}
          name={faculty.name}
          sizeClass="h-12 w-12 sm:h-14 sm:w-14"
          priority={priority}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-editorial truncate text-[15px] font-bold text-[#1C1917] group-hover:text-[#C84B31] sm:text-base transition-colors">
            {nameSegments.map((seg, i) =>
              seg.highlighted ? (
                <mark key={i} className="search-hl">
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#78716C]">
            {faculty.designation}
            <span className="sm:hidden"> · {faculty.department}</span>
          </p>
        </div>
      </div>

      {/* Mobile compact floor & cabin pill */}
      <span className="shrink-0 rounded-full bg-[#FCECE8] px-2.5 py-1 text-[11px] font-semibold text-[#A6361F] sm:hidden">
        {faculty.cabin
          ? faculty.floor !== null
            ? `Fl ${faculty.floor} · ${faculty.cabin}`
            : `Cabin ${faculty.cabin}`
          : "View profile"}
      </span>

      {/* Desktop department + location pill */}
      <p className="hidden truncate text-xs text-[#57534E] sm:block">
        {faculty.department}
      </p>
      <div className="mt-auto hidden w-fit items-center gap-1.5 rounded-full bg-[#FCECE8] px-3 py-1.5 text-xs font-semibold text-[#A6361F] sm:inline-flex">
        <MapPin className="h-3.5 w-3.5" />
        <span>
          {faculty.cabin
            ? faculty.floor !== null
              ? `${formatOrdinalFloor(faculty.floor)} floor · Cabin ${faculty.cabin}`
              : `Cabin ${faculty.cabin}`
            : "Cabin details updating"}
        </span>
      </div>
    </Link>
  );
}
