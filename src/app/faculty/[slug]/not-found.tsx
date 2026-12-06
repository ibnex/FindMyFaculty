import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function FacultyNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C84B31]">
        404
      </p>
      <h1 className="font-editorial mt-2 text-3xl font-bold text-[#1C1917]">
        Faculty profile not found
      </h1>
      <p className="mt-2 text-sm text-[#57534E]">
        The profile link may be outdated or the faculty details may have moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C84B31] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A6361F] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search
      </Link>
    </div>
  );
}
