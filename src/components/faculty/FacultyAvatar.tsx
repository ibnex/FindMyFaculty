"use client";

import { useCallback, useState } from "react";
import { getInitials } from "@/lib/format";

interface FacultyAvatarProps {
  src: string;
  name: string;
  sizeClass?: string;
  roundedClass?: string;
  priority?: boolean;
}

export function FacultyAvatar({
  src,
  name,
  sizeClass = "h-12 w-12",
  roundedClass = "rounded-full",
  priority = false,
}: FacultyAvatarProps) {
  const [state, setState] = useState<{
    src: string;
    status: "loading" | "loaded" | "error";
  }>({ src, status: "loading" });

  // Derive current status without setState inside an effect
  const status = state.src === src ? state.status : "loading";

  const handleImgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (node && node.complete && node.naturalWidth > 0) {
        setState((prev) =>
          prev.src === src && prev.status === "loaded"
            ? prev
            : { src, status: "loaded" }
        );
      }
    },
    [src]
  );

  if (status === "error" || !src) {
    return (
      <div
        className={`${sizeClass} ${roundedClass} flex shrink-0 items-center justify-center bg-[#FCECE8] font-editorial font-bold text-[#A6361F] ring-2 ring-[#EFE8DE]`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} ${roundedClass} relative shrink-0 overflow-hidden bg-[#EFE8DE] ring-2 ring-[#EFE8DE]`}
    >
      {status !== "loaded" && (
        <div
          aria-hidden="true"
          className={`skeleton-warm absolute inset-0 ${roundedClass}`}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={handleImgRef}
        src={src}
        alt={name}
        width={220}
        height={220}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => setState({ src, status: "loaded" })}
        onError={() => setState({ src, status: "error" })}
        className={`h-full w-full object-cover object-top transition-opacity duration-150 ${
          status === "loaded" ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
