"use client";

import { useState } from "react";
import { Award, BookOpen, ChevronDown } from "lucide-react";
import type { Publication } from "@/types/faculty";

interface ProfileAccordionProps {
  publications: Publication[];
  achievements: string[];
}

export function ProfileAccordion({
  publications,
  achievements,
}: ProfileAccordionProps) {
  const [openPub, setOpenPub] = useState(false);
  const [openAch, setOpenAch] = useState(false);

  return (
    <div className="space-y-4">
      {/* Publications Dropdown */}
      {publications.length > 0 && (
        <div className="paper-card overflow-hidden rounded-2xl">
          <button
            type="button"
            onClick={() => setOpenPub((prev) => !prev)}
            aria-expanded={openPub}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#FCF9F5] sm:px-6 sm:py-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCECE8] text-[#A6361F]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#1C1917]">
                  Publications
                </div>
                <div className="text-xs text-[#78716C]">
                  Research papers &amp; academic articles
                </div>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[#78716C] transition-transform duration-200 ${
                openPub ? "rotate-180" : ""
              }`}
            />
          </button>

          {openPub && (
            <div className="divide-y divide-[#EFE8DE] border-t border-[#EFE8DE] px-4 pb-4 pt-1 sm:px-6 sm:pb-5">
              {publications.map((pub, idx) => (
                <div
                  key={`${pub.title}-${idx}`}
                  className="flex items-start gap-3 py-3 first:pt-3 last:pb-0"
                >
                  <span className="font-editorial mt-0.5 shrink-0 rounded-md bg-[#FCECE8] px-1.5 py-0.5 text-xs font-bold text-[#C84B31]">
                    {pub.year}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold leading-snug text-[#1C1917]">
                      {pub.title}
                    </div>
                    <div className="mt-0.5 text-xs italic text-[#78716C]">
                      {pub.venue}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Achievements & Honours Dropdown */}
      {achievements.length > 0 && (
        <div className="paper-card overflow-hidden rounded-2xl">
          <button
            type="button"
            onClick={() => setOpenAch((prev) => !prev)}
            aria-expanded={openAch}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#FCF9F5] sm:px-6 sm:py-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCECE8] text-[#A6361F]">
                <Award className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#1C1917]">
                  Achievements &amp; Honours
                </div>
                <div className="text-xs text-[#78716C]">
                  Awards, grants &amp; leadership roles
                </div>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[#78716C] transition-transform duration-200 ${
                openAch ? "rotate-180" : ""
              }`}
            />
          </button>

          {openAch && (
            <div className="border-t border-[#EFE8DE] px-4 pb-4 pt-3 sm:px-6 sm:pb-5">
              <ul className="space-y-2.5">
                {achievements.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[#44403C]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C84B31]" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
