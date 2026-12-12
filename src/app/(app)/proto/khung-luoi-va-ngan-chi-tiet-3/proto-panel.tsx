"use client";

import { BookmarkIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";

import { PROTO_COPY, type ProtoLabels } from "./copy";

/** One choice of the panel: its words, where it leads, and whether it is the one on screen. */
export interface ProtoChoice {
  label: string;
  href: string;
  on: boolean;
  recommended?: boolean;
}

const VIEWPORT = '[data-slot="data-grid-scroll-area"] [data-slot="scroll-area-viewport"]';

/**
 * D2's fade goes at the end of the scroll and never shows when the columns fit: the wrapper carries `data-cuoi="1"`
 * then. The attribute is the prototype's own, read only by proto.css.
 */
function useScrollEnd() {
  useEffect(() => {
    const wrapper = document.querySelector<HTMLElement>("[data-proto-k3]");
    if (!wrapper) return;
    const mark = () => {
      const viewport = document.querySelector<HTMLElement>(VIEWPORT);
      if (!viewport) return;
      const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;
      wrapper.dataset.cuoi = atEnd ? "1" : "0";
    };
    const onScroll = (event: Event) => {
      if (event.target instanceof Element && event.target.matches(VIEWPORT)) mark();
    };
    const first = window.setTimeout(mark, 300);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", mark);
    return () => {
      window.clearTimeout(first);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", mark);
    };
  }, []);
}

function Choices({ items }: { items: readonly ProtoChoice[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.href} className="flex flex-wrap items-center gap-2">
          <Link
            href={item.href}
            aria-current={item.on ? "true" : undefined}
            className={`rounded-sm text-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring ${item.on ? "font-semibold text-foreground" : "text-muted-foreground"}`}
          >
            {item.label}
          </Link>
          {item.recommended ? <Badge variant="secondary">{PROTO_COPY.recommended}</Badge> : null}
        </li>
      ))}
    </ul>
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

/** Hỏi-3's two ways, drawn with the store's own buttons since the sample company shows no views button. */
function ViewWords({ labels, recommended }: { labels: ProtoLabels; recommended: boolean }) {
  const way = (opener: string, submit: string, mark: boolean, key: string) => (
    <div key={key} className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-muted-foreground">{PROTO_COPY.hoi3.opener}</span>
      <Button variant="outline" size="sm" tabIndex={-1}>
        <BookmarkIcon aria-hidden="true" />
        {opener}
      </Button>
      <span className="text-xs text-muted-foreground">{PROTO_COPY.hoi3.submit}</span>
      <Button size="sm" tabIndex={-1}>
        {submit}
      </Button>
      {mark ? <Badge variant="secondary">{PROTO_COPY.recommended}</Badge> : null}
    </div>
  );
  return (
    <div className="flex flex-col gap-2">
      {way(`(a) ${labels.add}`, labels.save, recommended, "a")}
      {way(`(b) ${labels.save}`, PROTO_COPY.hoi3.otherSubmit, false, "b")}
      <p className="text-xs text-muted-foreground">{PROTO_COPY.hoi3.unseen}</p>
    </div>
  );
}

/** The prototype's pinned panel: what is on screen, and the owner's open questions with the machine's pick beside them. */
export function ProtoPanel({
  labels,
  show,
  role,
  hoi1,
  hoi4,
}: {
  labels: ProtoLabels;
  show: readonly ProtoChoice[];
  role: readonly ProtoChoice[];
  hoi1: readonly ProtoChoice[];
  hoi4: readonly ProtoChoice[];
}) {
  useScrollEnd();
  return (
    <details
      open
      data-slot="proto-panel"
      className="fixed inset-x-4 bottom-4 z-50 flex max-h-96 flex-col sm:left-auto sm:w-96 overflow-y-auto rounded-lg border bg-popover p-3 text-popover-foreground shadow-lg"
    >
      <summary className="cursor-pointer text-sm font-semibold">{PROTO_COPY.title}</summary>
      <div className="mt-2 flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">{PROTO_COPY.note}</p>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">{PROTO_COPY.show}</span>
          <Choices items={show} />
        </div>
        <Question title={PROTO_COPY.hoi3.title} why={PROTO_COPY.hoi3.why}>
          <ViewWords labels={labels} recommended />
        </Question>
        <Question title={PROTO_COPY.hoi1.title} why={PROTO_COPY.hoi1.why}>
          <Choices items={hoi1} />
          <p className="text-xs text-muted-foreground">{PROTO_COPY.phoneHint}</p>
          <Choices items={role} />
        </Question>
        <Question title={PROTO_COPY.hoi4.title} why={PROTO_COPY.hoi4.why}>
          <Choices items={hoi4} />
        </Question>
      </div>
    </details>
  );
}
