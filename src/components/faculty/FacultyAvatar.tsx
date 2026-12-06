"use client";

import { useEffect, useRef, useState } from "react";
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
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Immediately mark loaded if already in browser cache (prevents shimmer flash)
  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed || !src) {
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
      {!loaded && (
        <div
          aria-hidden="true"
          className={`skeleton-warm absolute inset-0 ${roundedClass}`}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={name}
        width={160}
        height={160}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover object-top transition-opacity duration-150 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
