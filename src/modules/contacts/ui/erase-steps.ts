// Row 18b, S4-r7 t7 (0056 L2): one request to erase a person may need more than one contact erased, because removed
// contacts may keep the number of a contact in use or of each other. These are the steps between them, without a screen:
// which contact is open, which wait, when the request is done, and what stays on the grid when the team lead stops.
import type { ContactRow } from "../contacts";

/** What an erase left to do: the day to keep, the contacts with the same number, what the server did not look up. */
export interface EraseRest {
  requestedOn: string;
  left: readonly ContactRow[];
  unchecked: number;
  /** The server stopped naming contacts at its limit: others with the number stay, in no answer yet. */
  more: boolean;
  /** The erase went through and its answer could not be read. */
  unread?: true;
}

/**
 * Removed contacts drawn apart on the grid, above its list and past its filters. Either the one a whole number in the
 * filter found (`found`: it goes when the filter changes), or those an erase left to do, which stay until each is erased
 * (S4-r11 t5): what a request still keeps is never hidden by the number that led to it.
 */
export interface RemovedRows {
  rows: readonly ContactRow[];
  /** The whole number in the filter that led to them, if one did. */
  typed?: string;
  found?: true;
  /** Others with the number stay beside them, which no answer named; `unwalked`: how many numbers that may be. */
  more?: boolean;
  unwalked?: number;
  /** Numbers of the contacts already erased that nobody could look up: kept, so going on later never says «done». */
  unchecked?: number;
}

/** The contact whose dialog is open, and the rest of its request. */
export interface EraseStep {
  row: ContactRow;
  /** The removed contacts with the same number that wait after this one. */
  waiting: readonly ContactRow[];
  /** This contact follows another of the same request. */
  follows: boolean;
  /** The whole number typed to reach it, when there is one. */
  typed?: string;
  /** The day sent with the contact before it. */
  requestedOn?: string;
  /** Numbers of the contacts already erased that nobody could look up. */
  unchecked: number;
  /** An answer before this one stopped at the server's limit. */
  more: boolean;
  /** How many numbers that answer may not have gone through to the end. */
  unwalked?: number;
}

/** What is still to do of a request when no dialog is open: never «done» while one of these is there. */
export interface Unfinished {
  left: number;
  more: boolean;
  unchecked: number;
}

/**
 * The team lead picked «erase» on `row`: a removed one brings the others drawn with it, which keep the same number. One
 * that an erase left to do goes on with that request, as if it had never been stopped. `owed`: for a contact in use found
 * by a typed number, the numbers still to look up of the request before it.
 */
export function firstStep(
  row: ContactRow,
  removed: readonly RemovedRows[] = [],
  owed = 0,
): EraseStep {
  const group = removed.find((g) => holds(g, row.id));
  return {
    row,
    waiting: group?.rows.filter((r) => r.id !== row.id) ?? [],
    follows: group !== undefined && !group.found,
    ...(group?.typed !== undefined ? { typed: group.typed } : {}),
    unchecked: group?.unchecked ?? owed,
    more: group?.more ?? false,
    ...(group?.unwalked ? { unwalked: group.unwalked } : {}),
  };
}

const holds = (group: RemovedRows, id: string) => group.rows.some((r) => r.id === id);

/** What is drawn apart once `step.row` left and `next` opens, or nothing of this request when none does. */
export function apartAfter(
  removed: readonly RemovedRows[],
  step: EraseStep,
  next: EraseStep | null,
): readonly RemovedRows[] {
  const taken = new Set(
    [step, ...(next ? [next] : [])].flatMap((s) => [s.row, ...s.waiting]).map((r) => r.id),
  );
  const others = removed
    .map((g) => ({ ...g, rows: g.rows.filter((r) => !taken.has(r.id)) }))
    .filter((g) => g.rows.length > 0);
  return next ? [removedAt(next), ...others] : others;
}

/** What is drawn apart once the filter's number was looked up: the one it found, beside what erases left to do. */
export function apartFound(
  removed: readonly RemovedRows[],
  found: { typed: string; row: ContactRow; owed: number } | null,
): readonly RemovedRows[] {
  const left = removed.filter((g) => !g.found);
  if (found && !left.some((g) => holds(g, found.row.id)))
    return [{ typed: found.typed, rows: [found.row], found: true, unchecked: found.owed }, ...left];
  return left.length === removed.length ? removed : left;
}

/** The numbers of `step.row` nobody looked up when its answer was never read: all but the one that led here. */
function unreadOf(step: Pick<EraseStep, "row" | "follows">): number {
  return Math.max(step.row.phoneCount, 1) - (step.follows ? 1 : 0);
}

/** The server's answer to the erase of `step.row`, read as what it leaves to do. */
export function restOf(
  step: Pick<EraseStep, "row" | "follows" | "typed">,
  answer: { left?: readonly ContactRow[]; unchecked?: number; more?: boolean; unread?: true },
  requestedOn: string,
): EraseRest {
  // The number that led here was looked up with the contact before it, though the server was not told which it is.
  const known = step.follows && step.typed === undefined ? 1 : 0;
  return {
    requestedOn,
    left: answer.left ?? [],
    unchecked: answer.unread ? unreadOf(step) : Math.max((answer.unchecked ?? 0) - known, 0),
    more: answer.more ?? false,
    ...(answer.unread ? { unread: true } : {}),
  };
}

/**
 * `step` when its erase was answered «erased already»: a colleague's, or one's own whose answer was lost. What that erase
 * left was told in an answer this screen never read, so its numbers count as not looked up (S4-r9 t5) — but for the one
 * that led here, looked up with the contact before it. `requestedOn` is the day that erase sent: it goes on to the
 * contacts that wait, as it does after an erase that answered (S4-r10 t4).
 */
export function heardAlready(step: EraseStep, requestedOn = step.requestedOn): EraseStep {
  return { ...step, requestedOn, unchecked: step.unchecked + unreadOf(step) };
}

/** After `step.row` left: the next contact to open, or null when none waits. */
export function nextStep(step: EraseStep, rest?: EraseRest): EraseStep | null {
  const known = new Set([step.row.id, ...step.waiting.map((r) => r.id)]);
  const [row, ...waiting] = [
    ...step.waiting,
    ...(rest?.left ?? []).filter((r) => !known.has(r.id)),
  ];
  if (!row) return null;
  return {
    ...step,
    row,
    waiting,
    follows: true,
    ...sumOf(step, rest),
    unwalked: unwalkedOf(step, rest),
    ...(rest ? { requestedOn: rest.requestedOn } : {}),
  };
}

/** What no dialog will open any more once `step.row` left; null when the request is done. */
export function unfinishedAfter(step: EraseStep, rest?: EraseRest): Unfinished | null {
  const left = nextStep(step, rest);
  const sum = { left: left ? left.waiting.length + 1 : 0, ...sumOf(step, rest) };
  return sum.left > 0 || sum.more || sum.unchecked > 0 ? sum : null;
}

/**
 * With a typed number each answer looks that number up anew, so the last one says whether others stay. Without one the
 * later answers cannot look, so a limit reached once stays true to the end.
 */
function sumOf(step: EraseStep, rest?: EraseRest): { unchecked: number; more: boolean } {
  return {
    unchecked: step.unchecked + (rest?.unchecked ?? 0),
    more: rest && step.typed !== undefined ? rest.more : step.more || (rest?.more ?? false),
  };
}

/** How many numbers the server may not have gone through, as `sumOf` reads the limit: all those of an untyped erase. */
function unwalkedOf(step: EraseStep, rest?: EraseRest): number {
  const before = step.unwalked ?? 0;
  if (!rest) return before;
  if (step.typed !== undefined) return rest.more ? 1 : 0;
  return before + (rest.more ? Math.max(step.row.phoneCount, 1) : 0);
}

/**
 * The numbers a request that ended still owes a look, told by the line the screen said then (S4-r11 t5). They are typed
 * one at a time, each bringing a request of its own: this is what keeps the first of those from saying «done» for all.
 * `seen` are the whole numbers looked up since, so one typed twice counts once.
 */
export interface Owed {
  numbers: number;
  seen: readonly string[];
}
export const NOTHING_OWED: Owed = { numbers: 0, seen: [] };

/**
 * What is owed once `step` ended unfinished. `box` is the whole number in the filter: it was looked up with the contact
 * it led to, unless that answer was never read or stopped at the limit.
 */
export function owedAfter(
  before: Owed,
  step: EraseStep,
  box: string | null,
  rest: EraseRest | null,
): Owed {
  const unwalked = unwalkedOf(step, rest ?? undefined);
  const unread = !rest || rest.unread === true;
  const looked = box !== null && unwalked === 0 && (step.follows || !unread);
  return {
    numbers: sumOf(step, rest ?? undefined).unchecked + unwalked,
    seen: looked ? [...before.seen, box] : [],
  };
}

/** One of the numbers owed was looked up. It cannot know whose number was typed: it counts any new one. */
export function lookedUp(owed: Owed, digits: string): Owed {
  if (owed.numbers === 0 || owed.seen.includes(digits)) return owed;
  return { numbers: owed.numbers - 1, seen: [...owed.seen, digits] };
}

/** What the team lead left when they closed `step` without erasing: its contact and those waiting. */
export function leftAt(step: EraseStep): Unfinished {
  return { left: step.waiting.length + 1, more: step.more, unchecked: step.unchecked };
}

/** What the grid draws apart while `step` is open or once it is left: the contact itself and those waiting. */
function removedAt(step: EraseStep): RemovedRows {
  return {
    rows: [step.row, ...step.waiting],
    ...(step.typed !== undefined ? { typed: step.typed } : {}),
    ...(step.more ? { more: true } : {}),
    ...(step.unwalked ? { unwalked: step.unwalked } : {}),
    ...(step.unchecked > 0 ? { unchecked: step.unchecked } : {}),
  };
}
