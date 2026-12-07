"use client";

import { useEffect, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { FacultyAvatar } from "./FacultyAvatar";

interface FacultyPhotoViewerProps {
  thumbSrc: string;
  fullSrc?: string;
  name: string;
  designation: string;
}

export function FacultyPhotoViewer({
  thumbSrc,
  fullSrc,
  name,
  designation,
}: FacultyPhotoViewerProps) {
  const [open, setOpen] = useState(false);
  const [hdFailed, setHdFailed] = useState(false);
  const [hdLoaded, setHdLoaded] = useState(false);

  const displaySrc = !hdFailed && fullSrc ? fullSrc : thumbSrc;
  const hasPhoto = Boolean(displaySrc);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!hasPhoto) {
    return (
      <FacultyAvatar
        src={thumbSrc}
        name={name}
        sizeClass="h-18 w-18 sm:h-28 sm:w-28"
        roundedClass="rounded-2xl"
        priority
      />
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View larger photo of ${name}`}
        className="group relative shrink-0 cursor-zoom-in rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B31] focus-visible:ring-offset-2"
      >
        <FacultyAvatar
          src={thumbSrc}
          name={name}
          sizeClass="h-18 w-18 sm:h-28 sm:w-28"
          roundedClass="rounded-2xl"
          priority
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#1C1917]/75 text-white shadow-sm backdrop-blur-sm transition-transform duration-150 group-hover:scale-110 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <Maximize2 className="h-3 w-3" />
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo of ${name}`}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/85 p-4 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close photo viewer"
            className="fixed right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] max-w-lg flex-col items-center overflow-hidden rounded-3xl border border-white/15 bg-[#FAF6F0] shadow-2xl"
          >
            <div className="relative flex min-h-[260px] min-w-[260px] items-center justify-center bg-[#EFE8DE] sm:min-h-[340px] sm:min-w-[340px]">
              {!hdLoaded && (
                <div
                  aria-hidden="true"
                  className="skeleton-warm absolute inset-0"
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displaySrc}
                alt={name}
                onLoad={() => setHdLoaded(true)}
                onError={() => {
                  if (!hdFailed && fullSrc && fullSrc !== thumbSrc) {
                    setHdFailed(true);
                  } else {
                    setHdLoaded(true);
                  }
                }}
                className={`max-h-[72vh] w-auto max-w-[88vw] object-contain transition-opacity duration-200 sm:max-w-[460px] ${
                  hdLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>

            <div className="w-full border-t border-[#E7DFD5] bg-[#FAF6F0] px-5 py-3.5 text-center">
              <div className="font-editorial text-lg font-bold text-[#1C1917]">
                {name}
              </div>
              <div className="text-xs text-[#78716C]">{designation}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
