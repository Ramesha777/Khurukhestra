export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl bg-[#12141c] ring-1 ring-white/10">
          <SkeletonBlock className="h-44 rounded-none" />
          <div className="space-y-3 p-5">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-6 w-4/5" />
            <SkeletonBlock className="h-4 w-2/3" />
            <SkeletonBlock className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-12" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading</p>
      <SkeletonBlock className="h-4 w-28" />
      <SkeletonBlock className="h-12 w-2/3 max-w-xl" />
      <SkeletonBlock className="h-20 w-full max-w-2xl" />
      <CardGridSkeleton count={4} />
    </div>
  );
}

export function TournamentDetailSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading tournament</p>
      <SkeletonBlock className="h-72 rounded-none sm:h-96" />
      <div className="mx-auto -mt-16 w-full max-w-6xl space-y-4 px-4">
        <SkeletonBlock className="h-12 w-48" />
        <SkeletonBlock className="h-6 w-28" />
        <SkeletonBlock className="h-12 w-2/3" />
        <div className="flex gap-3 pt-4">
          {Array.from({ length: 5 }, (_, index) => (
            <SkeletonBlock key={index} className="h-10 w-28" />
          ))}
        </div>
        <SkeletonBlock className="mt-6 h-64" />
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="admin-app" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading organizer desk</p>
      <aside className="admin-side" aria-hidden>
        <SkeletonBlock className="h-8 w-36" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 5 }, (_, index) => (
            <SkeletonBlock key={index} className="h-10" />
          ))}
        </div>
        <SkeletonBlock className="mt-auto h-16" />
      </aside>
      <div className="admin-main space-y-4">
        <SkeletonBlock className="h-10 w-64" />
        <SkeletonBlock className="h-24" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonBlock className="h-36" />
          <SkeletonBlock className="h-36" />
        </div>
      </div>
    </div>
  );
}

export function PanelSkeleton() {
  return (
    <div className="space-y-3 pt-6" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading section</p>
      <SkeletonBlock className="h-8 w-48" />
      <SkeletonBlock className="h-40" />
    </div>
  );
}
