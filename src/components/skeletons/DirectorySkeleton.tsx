export function FacultyCardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      aria-label="Loading faculty"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="paper-card flex items-center gap-3.5 rounded-2xl p-3.5 sm:flex-col sm:items-stretch sm:gap-3 sm:p-5"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <div className="skeleton-warm h-12 w-12 shrink-0 rounded-full sm:h-14 sm:w-14" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="skeleton-warm h-4 w-3/4 rounded-md sm:h-[18px]" />
              <div className="skeleton-warm h-3 w-3/5 rounded-md" />
            </div>
          </div>

          {/* Mobile compact floor & cabin pill */}
          <div className="skeleton-warm h-6 w-18 shrink-0 rounded-full sm:hidden" />

          {/* Desktop department + location pill */}
          <div className="hidden space-y-3 sm:block">
            <div className="skeleton-warm h-3.5 w-2/3 rounded-md" />
            <div className="skeleton-warm h-7 w-44 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DirectoryPageSkeleton() {
  return (
    <div className="pb-14">
      {/* Hero Skeleton matching FacultyDirectory */}
      <section className="mx-auto max-w-5xl px-4 pb-3 pt-7 sm:px-8 sm:pb-5 sm:pt-12 sm:text-center">
        <div className="skeleton-warm h-3.5 w-40 rounded-full sm:mx-auto" />
        <div className="skeleton-warm mt-3 h-9 w-4/5 rounded-xl sm:mx-auto sm:h-12 sm:w-[460px]" />
        <div className="skeleton-warm mt-2 h-9 w-3/5 rounded-xl sm:mx-auto sm:h-12 sm:w-[320px]" />
        <div className="skeleton-warm mt-3 h-4 w-5/6 rounded-md sm:mx-auto sm:w-[420px]" />
      </section>

      {/* Sticky Search Bar Skeleton matching max-w-2xl */}
      <div className="mx-auto max-w-5xl px-4 py-3 sm:px-8 sm:py-3.5">
        <div className="mx-auto max-w-2xl">
          <div className="skeleton-warm h-11 w-full rounded-full sm:h-[54px]" />
        </div>
      </div>

      {/* Cards Grid Skeleton */}
      <section className="mx-auto max-w-5xl px-4 pt-4 sm:px-8 sm:pt-6">
        <FacultyCardsSkeleton count={9} />
      </section>
    </div>
  );
}
