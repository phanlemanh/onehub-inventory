"use client";

// What is still to be done for the owner of a conversation (row ZL-5, AC-10): the tasks of the person's own Today, read from
// its door and never worked out here a second time. Only a list agent has a Today, so nobody else asks; one who keeps no unit,
// and reads a conversation because it was given to them, has none of this either.
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/reui/badge";
import { useSessionRoles } from "@/modules/identity/ui";
import { hasToday } from "@/modules/listings";

import type { NextTasks, TasksView } from "../../ask";
import { useAskDoor } from "../ask/door";
import { NEXT_TASK } from "./copy";

export type Task = NextTasks[string][number];
export type TaskKind = Task["task"];

export type Tasks = {
  /** By owner, in the order of Today; null until they are read. */
  of: NextTasks | null;
  /** Never read, and the last answer failed. */
  failed: boolean;
  again: () => void;
};

/** Null for whoever has no Today or keeps no unit. Read when the inbox opens and when the tab comes back, where a call may have been saved. */
export function useNextTasks(): Tasks | null {
  const mine = hasToday(useSessionRoles());
  const door = useAskDoor();
  const [read, setRead] = useState<Omit<Tasks, "again"> & { keeps: boolean }>({
    of: null,
    failed: false,
    keeps: true, // until the door says so
  });
  const again = useRef(() => {});
  useEffect(() => {
    if (!mine || !door) return;
    let ticket = 0;
    let on = true;
    const ask = async () => {
      const asked = (ticket += 1);
      const answer = await door<TasksView>("/next-tasks");
      if (!on || asked !== ticket) return;
      setRead((now) =>
        answer.ok
          ? { of: answer.body.tasks, failed: false, keeps: answer.body.keeps }
          : { ...now, failed: now.of === null },
      );
    };
    const seen = () => {
      if (document.visibilityState !== "hidden") void ask();
    };
    again.current = () => void ask();
    void ask();
    document.addEventListener("visibilitychange", seen);
    return () => {
      on = false;
      document.removeEventListener("visibilitychange", seen);
    };
  }, [mine, door]);
  const { of, failed, keeps } = read;
  return mine && keeps ? { of, failed, again: () => again.current() } : null;
}

/** The first task of an owner; the first of one kind, while only those are listed. */
export const taskOf = (
  tasks: Tasks | null,
  contactId: string | null,
  kind: TaskKind | null,
): Task | undefined =>
  contactId === null
    ? undefined
    : tasks?.of?.[contactId]?.find(({ task }) => kind === null || task === kind);

/** By unit: one is either to be confirmed or waiting, never both. */
export const tasksByUnit = (tasks: Tasks | null): ReadonlyMap<string, TaskKind> =>
  new Map(
    Object.values(tasks?.of ?? {})
      .flat()
      .map(({ listingId, task }) => [listingId, task]),
  );

export function NextTask({ task: { task, unitCode } }: { task: Task }) {
  const says = [NEXT_TASK[task], unitCode].filter(Boolean).join(" · ");
  return (
    <span className="flex min-w-0" data-slot="next-task" title={says}>
      <Badge variant="outline" className="max-w-full">
        <span className="truncate tabular-nums">{says}</span>
      </Badge>
    </span>
  );
}
