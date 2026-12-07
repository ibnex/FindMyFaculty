"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Loader2, Search, Sparkles, X } from "lucide-react";
import type { FacultySummary } from "@/types/faculty";
import { stripHonorific } from "@/lib/format";
import { searchFaculty } from "@/lib/search";
import { FacultyCard } from "./FacultyCard";
import { FacultyCardsSkeleton } from "@/components/skeletons/DirectorySkeleton";

const PAGE_SIZE = 20;

const SEARCH_PLACEHOLDERS = [
  "Who are you looking for today?",
  "Deadline in 5 mins? Type their name fast…",
  "Forgot the spelling? Even a rough guess works…",
  "Search by faculty name, department, or cabin…",
  "Type 3 letters — we’ll point you to their door…",
];

interface FacultyDirectoryProps {
  faculty: FacultySummary[];
}

export function FacultyDirectory({ faculty }: FacultyDirectoryProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { exact, fuzzy } = useMemo(
    () => searchFaculty(faculty, deferredQuery),
    [faculty, deferredQuery]
  );

  const activeList = exact.length > 0 ? exact : fuzzy;
  const isFuzzyFallback =
    deferredQuery.trim().length > 0 && exact.length === 0 && fuzzy.length > 0;

  // Top suggested name for the inline "Did you mean <name>?" link
  const suggestedName = useMemo(() => {
    if (!isFuzzyFallback || !fuzzy[0]) return null;
    const plain = stripHonorific(fuzzy[0].name);
    const words = plain.split(/\s+/);
    return deferredQuery.trim().includes(" ") ? plain : words[0] ?? plain;
  }, [isFuzzyFallback, fuzzy, deferredQuery]);

  const visibleItems = useMemo(
    () => activeList.slice(0, visibleCount),
    [activeList, visibleCount]
  );

  const hasMore = visibleCount < activeList.length;

  // Rotate creative placeholder smoothly while search bar is empty
  useEffect(() => {
    if (query.length > 0) return;
    const id = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
    }, 2800);
    return () => clearInterval(id);
  }, [query]);

  // Subtle shadow when sticky search bar pins to top
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 140);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keyboard shortcut "/" focuses search from anywhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleQueryChange = (value: string) => {
    if (loadTimerRef.current) {
      clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
    setIsLoadingMore(false);

    if (typeof window !== "undefined" && resultsTopRef.current) {
      const top =
        resultsTopRef.current.getBoundingClientRect().top + window.scrollY - 82;
      if (window.scrollY > top + 40) {
        window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
      }
    }
  };

  // Infinite scroll: load next 20 immediately when sentinel nears viewport
  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    if (loadTimerRef.current) clearTimeout(loadTimerRef.current);
    loadTimerRef.current = setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, activeList.length));
      setIsLoadingMore(false);
      loadTimerRef.current = null;
    }, 40);
  }, [hasMore, isLoadingMore, activeList.length]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "260px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  useEffect(() => {
    return () => {
      if (loadTimerRef.current) clearTimeout(loadTimerRef.current);
    };
  }, []);

  return (
    <div className="pb-14">
      {/* Editorial Hero */}
      <section className="mx-auto max-w-5xl px-4 pb-3 pt-7 sm:px-8 sm:pb-5 sm:pt-12 sm:text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C84B31]">
          Campus Faculty Directory
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-bold leading-[1.08] text-[#1C1917] sm:text-5xl">
          Locate any faculty cabin,
          <br className="hidden sm:inline" />{" "}
          <span className="italic font-normal text-[#C84B31]">
            effortlessly.
          </span>
        </h1>
        <p className="mt-2.5 text-sm text-[#57534E] sm:mx-auto sm:max-w-lg sm:text-base">
          Start typing a name, department, or cabin number — even a rough
          spelling works.
        </p>
      </section>

      {/* Sticky Search Bar */}
      <div
        className={`sticky top-0 z-30 border-b transition-all duration-200 ${
          isScrolled
            ? "border-[#E7DFD5] bg-[#FAF6F0]/95 shadow-sm backdrop-blur-md"
            : "border-transparent bg-[#FAF6F0]"
        }`}
      >
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-8 sm:py-3.5">
          <div className="mx-auto max-w-2xl">
            <label className="search-pill flex items-center gap-3 rounded-full px-4 py-2.5 sm:px-5 sm:py-3.5">
              <Search className="h-5 w-5 shrink-0 text-[#78716C]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder={SEARCH_PLACEHOLDERS[placeholderIdx]}
                aria-label="Search faculty by name, department, or cabin"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#1C1917] outline-none placeholder:text-[#A8A29E] sm:text-base [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    handleQueryChange("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FCECE8] px-2.5 py-1 text-xs font-semibold text-[#A6361F] transition-colors hover:bg-[#F9DDD5]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              ) : (
                <kbd className="hidden rounded-md border border-[#E7DFD5] bg-[#FAF6F0] px-2 py-0.5 text-xs text-[#78716C] sm:inline-block">
                  /
                </kbd>
              )}
            </label>
          </div>
        </div>
      </div>

      {/* Results Grid / List */}
      <section
        ref={resultsTopRef}
        className="mx-auto max-w-5xl px-4 pt-4 sm:px-8 sm:pt-6"
      >
        {isFuzzyFallback && (
          <div className="mb-3.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#78716C] sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C84B31]" />
            <span>
              Showing closest recommendations for &ldquo;
              {deferredQuery.trim()}&rdquo;
            </span>
            {suggestedName && (
              <span>
                — Did you mean{" "}
                <button
                  type="button"
                  onClick={() => {
                    handleQueryChange(suggestedName);
                    inputRef.current?.focus();
                  }}
                  className="cursor-pointer font-semibold italic text-[#C84B31] underline decoration-[#C84B31]/50 underline-offset-2 hover:text-[#A6361F]"
                >
                  {suggestedName}
                </button>
                ?
              </span>
            )}
          </div>
        )}

        {visibleItems.length === 0 ? (
          <div className="paper-card mx-auto max-w-md rounded-2xl px-6 py-12 text-center">
            <p className="font-editorial text-lg font-bold text-[#1C1917]">
              No matching faculty found
            </p>
            <p className="mt-1.5 text-sm text-[#78716C]">
              Try typing fewer letters, a department name, or just the cabin
              number.
            </p>
            <button
              type="button"
              onClick={() => {
                handleQueryChange("");
                inputRef.current?.focus();
              }}
              className="mt-4 cursor-pointer rounded-full bg-[#C84B31] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A6361F]"
            >
              Reset search
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {visibleItems.map((item, idx) => (
                <FacultyCard
                  key={item.id}
                  faculty={item}
                  query={deferredQuery}
                  priority={idx < 9}
                />
              ))}
            </div>

            {/* Infinite scroll sentinel & load-more skeleton */}
            {hasMore && (
              <div ref={sentinelRef} className="mt-6">
                {isLoadingMore ? (
                  <FacultyCardsSkeleton count={3} />
                ) : (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-[#C84B31]/60" />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
