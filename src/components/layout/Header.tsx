import Link from "next/link";
import { MapPin } from "lucide-react";

export function Header() {
  return (
    <header className="w-full border-b border-[#E7DFD5] bg-[#FAF6F0]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C84B31] text-white shadow-sm transition-transform group-hover:scale-105">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="font-editorial text-lg font-bold tracking-tight text-[#1C1917] sm:text-xl">
            FindMy<span className="italic text-[#C84B31]">Faculty</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-xs text-[#57534E] sm:gap-6 sm:text-sm">
          <Link href="/" className="hidden hover:text-[#1C1917] sm:inline transition-colors">
            Directory
          </Link>
          <Link
            href="/terms"
            className="hover:text-[#1C1917] underline-offset-4 hover:underline transition-colors"
          >
            Terms
          </Link>
          <span className="hidden rounded-full bg-[#EFE8DE] px-3 py-1 text-xs font-medium text-[#57534E] sm:inline-block">
            Student Edition
          </span>
        </nav>
      </div>
    </header>
  );
}
