import { BookmarkIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";

import { PROTO_COPY, type ProtoLabels } from "./copy";

/** The way the owner chose, with its mark. */
function Chosen({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {children}
      <Badge variant="secondary">{PROTO_COPY.chosen}</Badge>
    </div>
  );
}

function Question({ title, why, children }: { title: string; why: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5 border-t pt-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
      <p className="text-xs text-muted-foreground">{why}</p>
    </section>
  );
}

/** Hỏi-3's chosen way, drawn with the store's own buttons since the sample company shows no views button. */
function ViewWords({ labels }: { labels: ProtoLabels }) {
  return (
    <div className="flex flex-col gap-2">
      <Chosen>
        <span className="text-xs text-muted-foreground">{PROTO_COPY.hoi3.opener}</span>
        <Button variant="outline" size="sm" tabIndex={-1}>
          <BookmarkIcon aria-hidden="true" />
          {labels.add}
        </Button>
        <span className="text-xs text-muted-foreground">{PROTO_COPY.hoi3.submit}</span>
        <Button size="sm" tabIndex={-1}>
          {labels.save}
        </Button>
      </Chosen>
      <p className="text-xs text-muted-foreground">{PROTO_COPY.hoi3.unseen}</p>
    </div>
  );
}

/** The prototype's pinned panel: the owner's three answers of the scope gate, over the screen built from them. */
export function ProtoPanel({ labels }: { labels: ProtoLabels }) {
  return (
    <details
      open
      data-slot="proto-panel"
      className="fixed inset-x-4 bottom-4 z-50 flex max-h-96 flex-col sm:left-auto sm:w-96 overflow-y-auto rounded-lg border bg-popover p-3 text-popover-foreground shadow-lg"
    >
      <summary className="cursor-pointer text-sm font-semibold">{PROTO_COPY.title}</summary>
      <div className="mt-2 flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">{PROTO_COPY.note}</p>
        <Question title={PROTO_COPY.hoi3.title} why={PROTO_COPY.hoi3.why}>
          <ViewWords labels={labels} />
        </Question>
        <Question title={PROTO_COPY.hoi1.title} why={PROTO_COPY.hoi1.why}>
          <Chosen>{PROTO_COPY.hoi1.a}</Chosen>
          <p className="text-xs text-muted-foreground">{PROTO_COPY.phoneHint}</p>
        </Question>
        <Question title={PROTO_COPY.hoi4.title} why={PROTO_COPY.hoi4.why}>
          <Chosen>{PROTO_COPY.hoi4.a}</Chosen>
        </Question>
      </div>
    </details>
  );
}
