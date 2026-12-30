// Which photos of a conversation stand together (row ZL-7, _acceptance/the-can-va-anh-chu-gui AC-4, AC-5): the owner's
// photos with nothing else between them, each less than five minutes after the one before. Pure, safe in the browser.
import type { EntryView, PhotoOnLine } from "./conversation";

/** Two photos this far apart no longer stand together. */
const APART_MS = 5 * 60_000;

/** A message of the owner whose photo can be shown here. */
export type PhotoLine = Extract<EntryView, { kind: "in" }> & { photo: PhotoOnLine };

/** What the conversation draws, in order: one entry, or photos that stand together. */
export type Drawn =
  | { kind: "entry"; id: string; entry: EntryView }
  /** `id` is the first message that came, so a group keeps its name when a later photo joins it. */
  | { kind: "photos"; id: string; lines: PhotoLine[] };

const isPhoto = (entry: EntryView): entry is PhotoLine =>
  entry.kind === "in" && entry.photo !== undefined;

const near = (before: PhotoLine, after: PhotoLine) =>
  Math.abs(Date.parse(after.wroteAt) - Date.parse(before.wroteAt)) < APART_MS;
/** A group is of one side of a deal, or of none that is told (row ZL-8a): what is said and pressed under it is of all its photos. */
const together = (before: PhotoLine, after: PhotoLine) =>
  near(before, after) && before.side === after.side;

/** Neighbours that were sent together, in the order they were picked; every other photo keeps its place. */
function inPickedOrder(lines: PhotoLine[]): PhotoLine[] {
  const runs: PhotoLine[][] = [];
  for (const line of lines) {
    const run = runs.at(-1);
    const set = line.photo.set?.id;
    if (run && set !== undefined && run[0]!.photo.set?.id === set) run.push(line);
    else runs.push([line]);
  }
  return runs.flatMap((run) =>
    run.toSorted((a, b) => (a.photo.set?.index ?? 0) - (b.photo.set?.index ?? 0)),
  );
}

export function groupPhotos(entries: readonly EntryView[]): Drawn[] {
  const drawn: Drawn[] = [];
  for (const entry of entries) {
    const last = drawn.at(-1);
    if (!isPhoto(entry)) drawn.push({ kind: "entry", id: entry.id, entry });
    else if (last?.kind === "photos" && together(last.lines.at(-1)!, entry)) last.lines.push(entry);
    else drawn.push({ kind: "photos", id: entry.id, lines: [entry] });
  }
  return drawn.map((one) =>
    one.kind === "photos" ? { ...one, lines: inPickedOrder(one.lines) } : one,
  );
}

/** What is said under a group: the units its photos are in, and whether none of them is in any yet. */
export type GroupMarks = {
  /** The units the reader keeps, each with how many photos of the group it has. */
  units: { listingId: string; code: string; count: number }[];
  /** How many are in a unit the reader does not keep. */
  elsewhere: number;
  /** None is in a unit: only then may the whole group be added at once. */
  untouched: boolean;
};

export function marksOf(lines: readonly PhotoLine[]): GroupMarks {
  const units = new Map<string, GroupMarks["units"][number]>();
  let elsewhere = 0;
  for (const { photo } of lines) {
    if (photo.elsewhere) elsewhere += 1;
    for (const { listingId, code } of photo.units) {
      const known = units.get(listingId);
      if (known) known.count += 1;
      else units.set(listingId, { listingId, code, count: 1 });
    }
  }
  return {
    units: [...units.values()],
    elsewhere,
    untouched: units.size === 0 && elsewhere === 0,
  };
}
