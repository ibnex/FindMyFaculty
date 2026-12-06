export function ProfileSkeleton() {
  return (
    <div
      aria-label="Loading faculty profile"
      className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-8 sm:py-8"
    >
      {/* Back link */}
      <div className="skeleton-warm h-4 w-28 rounded-md" />

      {/* Top Editorial Profile Banner */}
      <section className="paper-card grid grid-cols-1 gap-5 rounded-3xl p-4 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="flex items-start gap-4 lg:col-span-7 lg:items-center lg:gap-5">
          <div className="skeleton-warm h-18 w-18 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="skeleton-warm h-5 w-32 rounded-full" />
            <div className="skeleton-warm h-7 w-3/4 rounded-lg sm:h-9" />
            <div className="skeleton-warm h-4 w-4/5 rounded-md" />
            <div className="skeleton-warm h-4 w-3/5 rounded-md" />
          </div>
        </div>

        {/* Option 5 Location Box Skeleton */}
        <div className="overflow-hidden rounded-2xl border border-[#E7DFD5] bg-white shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#EFE8DE] bg-[#FAF6F0] px-4 py-2.5">
            <div className="skeleton-warm h-3.5 w-20 rounded" />
            <div className="flex items-center gap-1.5">
              <div className="skeleton-warm h-6 w-14 rounded-lg" />
              <div className="skeleton-warm h-6 w-14 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#EFE8DE] py-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 px-2">
                <div className="skeleton-warm h-8 w-12 rounded-md sm:h-9" />
                <div className="skeleton-warm h-3 w-10 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lower 2-Column Editorial Layout */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Main Column: About + 2 Dropdown Accordions */}
        <div className="space-y-4 lg:col-span-8">
          <section className="paper-card space-y-2.5 rounded-2xl p-4 sm:p-6">
            <div className="skeleton-warm h-3 w-14 rounded" />
            <div className="skeleton-warm h-4 w-full rounded" />
            <div className="skeleton-warm h-4 w-11/12 rounded" />
            <div className="skeleton-warm h-4 w-3/5 rounded" />
            <div className="pt-1">
              <div className="skeleton-warm h-3.5 w-52 rounded" />
            </div>
          </section>

          {[0, 1].map((i) => (
            <div
              key={i}
              className="paper-card flex items-center justify-between rounded-2xl px-4 py-3.5 sm:px-6 sm:py-4"
            >
              <div className="flex items-center gap-3">
                <div className="skeleton-warm h-8 w-8 shrink-0 rounded-lg" />
                <div className="space-y-1.5">
                  <div className="skeleton-warm h-4 w-40 rounded" />
                  <div className="skeleton-warm h-3 w-48 rounded" />
                </div>
              </div>
              <div className="skeleton-warm h-4 w-4 rounded" />
            </div>
          ))}
        </div>

        {/* Side Rail: Also on this floor + Phase 2 note */}
        <aside className="space-y-4 lg:col-span-4">
          <section className="paper-card rounded-2xl p-4 sm:p-5">
            <div className="skeleton-warm h-3 w-32 rounded" />
            <div className="skeleton-warm mt-2 mb-3 h-3 w-48 rounded" />
            <div className="space-y-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E7DFD5] bg-[#FAF6F0] p-2"
                >
                  <div className="skeleton-warm h-9 w-9 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="skeleton-warm h-3.5 w-3/4 rounded" />
                    <div className="skeleton-warm h-3 w-1/2 rounded" />
                  </div>
                  <div className="skeleton-warm h-3.5 w-8 shrink-0 rounded" />
                </div>
              ))}
            </div>
          </section>

          <div className="rounded-2xl border border-dashed border-[#D6CCC2] bg-[#FAF6F0] p-4">
            <div className="skeleton-warm mx-auto h-3.5 w-56 rounded" />
          </div>
        </aside>
      </div>
    </div>
  );
}
