"use client";

// Putting photos an owner sent into a unit (row ZL-7, AC-5 and AC-7): one after another, each drawn again by this browser as
// a photo picked by hand is. One that cannot go does not stop the rest; a full tab or a unit handed over does.
import { useEffect, useRef, useState } from "react";

import type { PhotoLine } from "../../photo-groups";
import { usePhotoDoors, type AddStop, type PhotoDoors, type PhotoProblem } from "./photo-doors";

export type UnitOfOwner = { listingId: string; code: string };

/** How the last press went, as things stand now. */
export type AddingEnd = {
  unit: UnitOfOwner;
  /** The photos of the press. */
  ids: readonly string[];
  in: number;
  of: number;
  problems: ReadonlyMap<string, PhotoProblem>;
  stop?: AddStop | undefined;
  /** Something is not in that may go when tried again. */
  again: boolean;
};

type Round = {
  unit: UnitOfOwner;
  /** The photos of the first press; trying again counts the same ones. */
  ids: string[];
  got: ReadonlySet<string>;
  problems: ReadonlyMap<string, PhotoProblem>;
  stop?: AddStop;
  progress?: { at: number; of: number };
};

const isIn = (lines: readonly PhotoLine[], id: string, unit: UnitOfOwner) =>
  lines.some(
    (line) => line.id === id && line.photo.units.some((u) => u.listingId === unit.listingId),
  );

async function addOne(doors: PhotoDoors, id: string, unit: UnitOfOwner, left: () => boolean) {
  try {
    const picture = await doors.picture(id, "large");
    if (!picture.ok) return picture.why;
    // Loaded with the first add: the doors of the inventory's screens are large.
    const { redraw } = await import("@/modules/listings/ui");
    const drawn = await redraw(picture.body);
    if (!drawn.ok) return "bad";
    if (left()) return "left";
    const { full, thumb } = drawn;
    const end = await doors.add(id, unit.listingId, { full, thumb });
    return end.ok ? "in" : end.why;
  } catch {
    return "failed";
  }
}

export function useAddPhotos(lines: readonly PhotoLine[]) {
  const doors = usePhotoDoors();
  const [round, setRound] = useState<Round | null>(null);
  const going = useRef(false);
  const left = useRef(false);
  const now = useRef(lines);
  useEffect(() => {
    now.current = lines;
  }, [lines]);
  useEffect(() => {
    left.current = false;
    return () => void (left.current = true);
  }, []);

  /** True when every photo of the press is in the unit and the person is still here. */
  const run = async (start: Round, ids: string[]): Promise<boolean> => {
    if (going.current) return false;
    going.current = true;
    const got = new Set(start.got);
    const problems = new Map(start.problems);
    let stop: AddStop | undefined;
    for (const [n, id] of ids.entries()) {
      if (isIn(now.current, id, start.unit)) continue;
      setRound({
        ...start,
        got: new Set(got),
        problems: new Map(problems),
        progress: { at: n + 1, of: ids.length },
      });
      const end = await addOne(doors, id, start.unit, () => left.current);
      if (left.current) return false;
      if (end === "shut") {
        going.current = false;
        setRound(null);
        return false;
      }
      if (end === "in") got.add(id);
      else if (end === "full" || end === "not-mine") stop = end;
      else if (end !== "left") problems.set(id, end);
      if (stop) break;
    }
    going.current = false;
    setRound({ unit: start.unit, ids: start.ids, got, problems, ...(stop && { stop }) });
    return start.ids.every((id) => got.has(id) || isIn(now.current, id, start.unit));
  };

  const missing =
    round?.ids.filter((id) => !round.got.has(id) && !isIn(lines, id, round.unit)) ?? [];
  /** What is not in, less what can never go. */
  const open = missing.filter((id) => {
    const why = round?.problems.get(id);
    return why === undefined || why === "failed";
  });
  const end: AddingEnd | undefined =
    round && !round.progress
      ? {
          unit: round.unit,
          ids: round.ids,
          in: round.ids.length - missing.length,
          of: round.ids.length,
          problems: new Map([...round.problems].filter(([id]) => missing.includes(id))),
          stop: round.stop,
          again: round.stop !== "not-mine" && open.length > 0,
        }
      : undefined;
  return {
    add: (ids: string[], unit: UnitOfOwner) =>
      run({ unit, ids, got: new Set(), problems: new Map() }, ids),
    retry: async (): Promise<boolean> => {
      if (!round || round.progress || open.length === 0) return false;
      const problems = new Map([...round.problems].filter(([id]) => !open.includes(id)));
      return run({ unit: round.unit, ids: round.ids, got: round.got, problems }, open);
    },
    progress: round?.progress,
    end,
  };
}
