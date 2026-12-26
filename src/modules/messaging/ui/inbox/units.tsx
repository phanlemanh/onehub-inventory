"use client";

// The units the person keeps for the owner of a conversation (row ZL-2), read only; each opens its record.
import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";

import { TouchTarget } from "@/components/candidate/touch-target";
import { Badge } from "@/components/reui/badge";
import { buttonVariants } from "@/components/ui/button";
import { LABELS } from "@/generated/labels";
import { formatMoney, statusLabel, statusTone } from "@/lib/format";
import { confirmationAge, recordPath, type KeptUnit } from "@/modules/listings";

import { daysAgo, INBOX_COPY, NEXT_TASK, openRecord } from "./copy";
import type { TaskKind } from "./next-task";

export function KeptUnits({
  units,
  now,
  tasks,
}: {
  units: KeptUnit[];
  now: Date;
  /** What Today asks for, by unit (row ZL-5). */
  tasks?: ReadonlyMap<string, TaskKind>;
}) {
  return (
    <ul className="flex flex-col gap-3">
      {units.map((unit) => (
        <li key={unit.listingId} className="flex flex-col gap-2 rounded-lg border p-3 text-sm">
          <div className="flex items-center gap-2">
            <h3 className="min-w-0 flex-1 truncate font-medium tabular-nums" title={unit.unitCode}>
              {unit.unitCode || INBOX_COPY.noCode}
            </h3>
            <Badge variant={statusTone(unit.status)}>{statusLabel(unit.status)}</Badge>
            <TouchTarget phoneOnly>
              <Link
                href={recordPath(unit.listingId)}
                aria-label={openRecord(unit.unitCode)}
                className={buttonVariants({ variant: "ghost", size: "icon-xs" })}
              >
                <ExternalLinkIcon aria-hidden />
              </Link>
            </TouchTarget>
          </div>
          <dl className="flex flex-col gap-1">
            <Fact name={LABELS.ListPrice.pref}>
              {unit.listPrice === null ? INBOX_COPY.noPrice : formatMoney(unit.listPrice)}
            </Fact>
            <Fact name={LABELS.LastConfirmedAt.pref}>
              {daysAgo(confirmationAge(unit.lastConfirmedAt, now))}
            </Fact>
            {tasks?.has(unit.listingId) ? (
              <Fact name={LABELS.NextTask.pref}>{NEXT_TASK[tasks.get(unit.listingId)!]}</Fact>
            ) : null}
          </dl>
        </li>
      ))}
    </ul>
  );
}

function Fact({ name, children }: { name: string; children: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}
