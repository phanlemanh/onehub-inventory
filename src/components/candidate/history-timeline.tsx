// A history as a vertical timeline (row 3c, decision 0023: ReUI example c-timeline-4, «Git Activity», taken into the
// store as design/intake/dong-thoi-gian.yaml; row 19b reads it too). The ReUI Timeline components are used as shipped;
// from the example this keeps its arrangement — a filled node with an icon, the title, the description and the time
// under it — and drops its sample data; every event of a history has happened, so every node is filled (value = count).
import type { ReactNode } from "react";

import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@/components/reui/timeline";

/** One line of a history, newest first. */
export interface HistoryItem {
  key: string;
  /** Decorative, before the title in the node. */
  icon: ReactNode;
  title: string;
  /** A quiet tag after the title, e.g. which listing of the unit. */
  tag?: string;
  /** What changed, e.g. «2,1 tỷ → 2,05 tỷ». */
  detail?: string;
  /** Who and when: the role and the moment. */
  meta: string;
  /** Hidden under 768 px (a phone shows the first few and a «show all» button). */
  hiddenOnPhone?: boolean;
}

export function HistoryTimeline({ items }: { items: readonly HistoryItem[] }) {
  return (
    <Timeline value={items.length} className="w-full">
      {items.map((item, i) => (
        <TimelineItem
          key={item.key}
          step={i + 1}
          data-history-item={item.key}
          data-hidden-on-phone={item.hiddenOnPhone ? "true" : undefined}
          className="group-data-[orientation=vertical]/timeline:ms-10 max-md:data-[hidden-on-phone=true]:hidden"
        >
          <TimelineHeader>
            <TimelineSeparator className="group-data-[orientation=vertical]/timeline:-left-7 group-data-[orientation=vertical]/timeline:translate-y-6.5" />
            <TimelineTitle className="mt-0.5">
              {item.title}
              {item.tag ? (
                <span className="ms-2 text-xs font-normal text-muted-foreground">{item.tag}</span>
              ) : null}
            </TimelineTitle>
            <TimelineIndicator className="flex size-6 items-center justify-center border-none bg-primary/10 group-data-[orientation=vertical]/timeline:-left-7 group-data-completed/timeline-item:bg-primary group-data-completed/timeline-item:text-primary-foreground">
              {item.icon}
            </TimelineIndicator>
          </TimelineHeader>
          <TimelineContent>
            {item.detail ? <span className="break-words">{item.detail}</span> : null}
            <TimelineDate className="mt-1 mb-0">{item.meta}</TimelineDate>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
