import { Skeleton } from "@/components/ui/skeleton";

/**
 * A waiting screen laid out like a screen: nothing under one second, then the skeleton (design/behaviors.md).
 * The delay is CSS (src/styles/frame.css) so it also works in the fallback the server streams first.
 */
export function PageSkeleton() {
  return (
    <div
      data-slot="page-skeleton"
      aria-hidden="true"
      className="onehub-reveal-after-1s flex flex-col gap-6"
    >
      <div className="grid h-8 w-48">
        <Skeleton />
      </div>
      <div className="grid h-10">
        <Skeleton />
      </div>
      <div className="grid h-64">
        <Skeleton />
      </div>
    </div>
  );
}

/**
 * A waiting section of a record laid out like its lines: nothing under one second, then one skeleton line per line the
 * section will show (design/behaviors.md, feedback by delay). The section keeps its own title while it waits.
 */
export function SectionSkeleton({ lines = 2 }: { lines?: number }) {
  return (
    <div
      data-slot="section-skeleton"
      aria-hidden="true"
      className="onehub-reveal-after-1s flex flex-col gap-2"
    >
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className={i % 2 === 0 ? "grid h-5 w-2/3" : "grid h-5 w-1/2"}>
          <Skeleton />
        </div>
      ))}
    </div>
  );
}
