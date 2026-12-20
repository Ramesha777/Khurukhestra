import { SkeletonBlock } from "@/components/loading/route-skeletons";

export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#090b10] px-4" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading sign in</p>
      <section className="w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#11141c] p-9">
        <SkeletonBlock className="h-8 w-40" />
        <SkeletonBlock className="h-10 w-32" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-12" />
        <SkeletonBlock className="h-12" />
      </section>
    </main>
  );
}
