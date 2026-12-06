import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E7DFD5] bg-[#FAF6F0] px-4 py-7 text-center text-xs text-[#78716C] sm:px-8">
      <div className="mx-auto max-w-5xl space-y-1.5">
        <p>Student-built project · Not affiliated with Alliance University</p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/terms"
            className="font-medium text-[#C84B31] underline underline-offset-2 hover:text-[#A6361F]"
          >
            Terms &amp; Conditions
          </Link>
          <span aria-hidden="true">·</span>
          <span>Phase 1 Directory</span>
        </div>
      </div>
    </footer>
  );
}
