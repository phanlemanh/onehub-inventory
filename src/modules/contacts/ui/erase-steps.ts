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
}

/** The removed contacts drawn apart on the grid; `typed` is the number in the filter that found them, if one did. */
export interface RemovedRows {
  typed?: string;
  rows: readonly ContactRow[];
  /** Others with the number stay beside them, which no answer named. */
  more?: boolean;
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
}

/** What is still to do of a request when no dialog is open: never «done» while one of these is there. */
export interface Unfinished {
  left: number;
  more: boolean;
  unchecked: number;
}

/** The team lead picked «erase» on `row`: a removed one brings the others drawn with it, which keep the same number. */
export function firstStep(row: ContactRow, removed: RemovedRows | null): EraseStep {
  const apart = removed?.rows.some((r) => r.id === row.id) ?? false;
  return {
    row,
    waiting: apart ? removed!.rows.filter((r) => r.id !== row.id) : [],
    follows: false,
    ...(apart && removed!.typed !== undefined ? { typed: removed!.typed } : {}),
    unchecked: 0,
    more: apart && (removed!.more ?? false),
  };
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

/** What the team lead left when they closed `step` without erasing: its contact and those waiting. */
export function leftAt(step: EraseStep): Unfinished {
  return { left: step.waiting.length + 1, more: step.more, unchecked: step.unchecked };
}

/** What the grid draws apart while `step` is open or once it is left: the contact itself and those waiting. */
export function removedAt(step: EraseStep): RemovedRows {
  return {
    rows: [step.row, ...step.waiting],
    ...(step.typed !== undefined ? { typed: step.typed } : {}),
    ...(step.more ? { more: true } : {}),
  };
}
