"use client";

import Link from "next/link";
import { useState } from "react";

import { SettingsGroup, SettingsRow, SettingsValue } from "@/components/candidate/settings-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDate, formatTime } from "@/lib/format";

import { ADMIN_LOG_COPY as COPY } from "../admin-log-copy";
import { LOG_FILTERS, LOG_QUERY, type AdminLogView, type LogFilter } from "../admin-log";

/** Where the list reads its next page (GET /api/v1/admin-log). */
export const ADMIN_LOG_API = "/api/v1/admin-log";

type More = "idle" | "loading" | "error";

/** The log's lines in groups by day (Vietnam time), newest first, the order they came in. */
function byDay(entries: readonly AdminLogView[]): { day: string; entries: AdminLogView[] }[] {
  const days: { day: string; entries: AdminLogView[] }[] = [];
  for (const e of entries) {
    const day = formatDate(e.at);
    const last = days[days.length - 1];
    if (last?.day === day) last.entries.push(e);
    else days.push({ day, entries: [e] });
  }
  return days;
}

/**
 * The company's admin log, read only (row 19a, the owner's option A at Hỏi-4): the kind chosen above the list writes
 * `?kind=` to the address and the server reads the first page; «Xem thêm» asks for the next page with one GET and goes
 * when there is none. Each line is a settings row: the sentence, then who did it and their roles, the time at its end.
 */
export function AdminLogList({
  initial,
  next: firstNext,
  filter,
  href,
}: {
  initial: AdminLogView[];
  next: string | null;
  filter: LogFilter;
  /** The page's own address, to which the kind is added. */
  href: string;
}) {
  const [entries, setEntries] = useState(initial);
  const [next, setNext] = useState(firstNext);
  const [more, setMore] = useState<More>("idle");

  const loadMore = async () => {
    if (!next) return;
    setMore("loading");
    try {
      const q = new URLSearchParams({ [LOG_QUERY.after]: next });
      if (filter !== "all") q.set(LOG_QUERY.kind, filter);
      const res = await fetch(`${ADMIN_LOG_API}?${q}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { entries: AdminLogView[]; next: string | null };
      setEntries((had) => [...had, ...body.entries]);
      setNext(body.next);
      setMore("idle");
    } catch {
      setMore("error");
    }
  };

  return (
    <div className="flex flex-col gap-4" data-slot="admin-log">
      <nav aria-label={COPY.kind} className="flex flex-wrap gap-2" data-slot="log-kinds">
        {LOG_FILTERS.map((k) => (
          <Link
            key={k}
            href={
              k === "all" ? href : `${href}${href.includes("?") ? "&" : "?"}${LOG_QUERY.kind}=${k}`
            }
            aria-current={k === filter ? "page" : undefined}
            className={buttonVariants({
              size: "sm",
              variant: k === filter ? "secondary" : "ghost",
            })}
          >
            {COPY.filters[k]}
          </Link>
        ))}
      </nav>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground" data-state="empty">
          {filter === "all" ? COPY.empty : COPY.emptyKind}
        </p>
      ) : (
        <div className="flex flex-col gap-6" data-state="ready">
          {byDay(entries).map(({ day, entries: lines }) => (
            <section key={day} className="flex flex-col gap-2">
              <h2 className="text-sm font-medium">{day}</h2>
              <SettingsGroup label={day}>
                {lines.map((e) => (
                  <SettingsRow
                    key={e.id}
                    title={e.sentence}
                    description={e.actorRoles ? `${e.actorName} · ${e.actorRoles}` : e.actorName}
                    row={String(e.id)}
                  >
                    <SettingsValue>{formatTime(e.at)}</SettingsValue>
                  </SettingsRow>
                ))}
              </SettingsGroup>
            </section>
          ))}
        </div>
      )}
      {more === "loading" ? (
        <p className="text-sm text-muted-foreground" data-state="loading-more" role="status">
          {COPY.loadingMore}
        </p>
      ) : more === "error" ? (
        <div className="flex flex-col items-start gap-2" data-state="more-error">
          <p className="text-sm text-destructive" role="alert">
            {COPY.error}
          </p>
          <Button variant="outline" onClick={loadMore}>
            {COPY.more}
          </Button>
        </div>
      ) : next ? (
        <div>
          <Button variant="outline" onClick={loadMore}>
            {COPY.more}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
