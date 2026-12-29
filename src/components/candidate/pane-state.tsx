"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

/**
 * Nothing to show in one pane of a screen that has several (row ZL-2): what is so, why, and the one thing to do next. A
 * region of rows has its own states (`region-state.tsx`), a whole page has `PageState`.
 */
export function PaneState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  /** Why, and what will fill the pane. */
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Empty data-slot="pane-state">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {children ? <EmptyDescription>{children}</EmptyDescription> : null}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}

/** A pane that waits for its rows: nothing for a second, then lines where a face and two lines of words will be. */
export function PaneWaiting({ rows = 6 }: { rows?: number }) {
  return (
    <div
      data-slot="pane-waiting"
      aria-hidden="true"
      className="onehub-reveal-after-1s flex flex-col gap-4 p-3"
    >
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-3">
          <span className="grid size-8 shrink-0 overflow-hidden rounded-full">
            <Skeleton />
          </span>
          <span className="flex flex-1 flex-col gap-1.5">
            <span className="grid h-4 w-2/3">
              <Skeleton />
            </span>
            <span className="grid h-3 w-full">
              <Skeleton />
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * A picture on its way: its whole place, in the shape the screen gives that place (row ZL-7). It stands on the grey of a
 * talk or of the large picture's frame, the very grey of a skeleton: so it has a ground and a line of its own, like the
 * place that says why a picture did not come.
 */
export function PictureWaiting() {
  return (
    <span className="grid size-full rounded-lg border bg-background p-1.5">
      <Skeleton />
    </span>
  );
}

/** Something is being done right now, said in words beside the turning mark. */
export function Working({ children }: { children: ReactNode }) {
  return (
    <span data-slot="working" className="inline-flex items-center gap-1.5">
      <Spinner role="presentation" aria-hidden />
      {children}
    </span>
  );
}
