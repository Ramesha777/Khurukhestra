import { CardGridSkeleton, SkeletonBlock } from "@/components/loading/route-skeletons";
import { Container } from "@/components/shared/container";

export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading tournaments</p>
      <div className="border-b border-white/10 bg-[#0c0e14] px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-4">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-12 w-2/3 max-w-xl" />
          <SkeletonBlock className="h-16 max-w-2xl" />
        </div>
      </div>
      <Container className="py-12">
        <CardGridSkeleton />
      </Container>
    </div>
  );
}
