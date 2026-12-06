"use client";

import { useState } from "react";
import { Check, Copy, MapPin, Share2 } from "lucide-react";
import {
  buildWhatsAppUrl,
  formatLocationShareText,
  formatOrdinalFloor,
} from "@/lib/format";

interface CabinLocationBoxProps {
  name: string;
  floor: number | null;
  cabin: string;
  table: string;
}

export function CabinLocationBox({
  name,
  floor,
  cabin,
  table,
}: CabinLocationBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = typeof window !== "undefined" ? window.location.href : undefined;
    const text = formatLocationShareText({ name, floor, cabin, table }, url);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : undefined;
    const text = formatLocationShareText({ name, floor, cabin, table }, url);
    window.open(buildWhatsAppUrl(text), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7DFD5] bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-[#EFE8DE] bg-[#FAF6F0] px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#57534E]">
          <MapPin className="h-3.5 w-3.5 text-[#C84B31]" />
          Location
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#57534E] hover:bg-[#EFE8DE] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-700" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1 rounded-lg bg-[#FCECE8] px-2.5 py-1 text-[11px] font-semibold text-[#C84B31] hover:bg-[#F9DDD5] transition-colors cursor-pointer"
          >
            <Share2 className="h-3 w-3" />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-[#EFE8DE] py-4 text-center">
        <div className="px-2">
          <div className="font-editorial text-2xl font-bold text-[#1C1917] sm:text-3xl">
            {formatOrdinalFloor(floor)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#78716C]">Floor</div>
        </div>
        <div className="px-2">
          <div className="font-editorial text-2xl font-bold text-[#C84B31] sm:text-3xl">
            {cabin || "—"}
          </div>
          <div className="mt-0.5 text-[11px] text-[#78716C]">Cabin</div>
        </div>
        <div className="px-2">
          <div className="font-editorial text-2xl font-bold text-[#1C1917] sm:text-3xl">
            {table || "—"}
          </div>
          <div className="mt-0.5 text-[11px] text-[#78716C]">Table</div>
        </div>
      </div>
    </div>
  );
}
