// Row 18b, S4-r7 t7 (0056 L2): one request to erase a person may need more than one contact erased, because removed
// contacts may keep the number of a contact in use or of each other. These are the steps between them, without a screen:
// which contact is open, which wait, when the request is done, and what stays on the grid when the team lead stops.
// Row 18e: who is left is no longer this screen's memory. The database marks them in the erase itself (migration 049),
// every erase answer and GET /api/v1/contacts name them (the «due rows»), and the screen draws what the server says.
import type { ContactRow } from "../contacts";

/** What an erase left to do: the day sent, and the contacts the server says are still due after it. */
export interface EraseRest {
  requestedOn: string;
  left: readonly ContactRow[];
  /** Row ZL-4: the ids of those in `left` who wait from another request. */
  others?: readonly string[];
  /** The server stopped naming contacts at its limit: others are due beside them. */
  more: boolean;
  /** The erase went through but its answer could not be read: what is left is read again from the server. */
  unread?: true;
}

/**
 * Removed contacts drawn apart on the grid, past its filters. Either those a whole number in the filter found (`found`:
 * they go when the filter changes), or those the server says are due to be erased (`due`, row 18e), which stay until
 * each is erased: what a request still keeps is never hidden by the number that led to it.
 */
export interface RemovedRows {
  rows: readonly ContactRow[];
  /** The whole number in the filter that led to them, if one did. */
  typed?: string;
  found?: true;
  /** Row 18e: the due rows the server named, by an erase answer or by the list. */
  due?: true;
  /** Row ZL-4: the erase just sent marked them, so they are the person it was for. */
  chained?: true;
  /** Others stay beside them, which no answer named. */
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
  /** The day of the request: the one sent with the contact before it, or the day the contact was marked with. */
  requestedOn?: string;
  /** An answer before this one stopped at the server's limit. */
  more: boolean;
  /**
   * Row 18e: an erase of this request was answered «erased already», an answer that names nobody it marked (a colleague's
   * erase, or one's own whose answer was lost): those waiting here may not be all who are due, until an erase answers.
   */
  unsure?: true;
}

/**
 * Row 18e: whether closing `step` without an erase must read who is due from the server. Only when this screen may not
 * know them all: an answer stopped at its limit, or one said «erased already». Otherwise what is drawn is what the server
 * said, and closing sends nothing (row 18b). A send whose answer was lost is the dialog's to tell.
 */
export function closeNeedsReread(step: EraseStep): boolean {
  return step.more || step.unsure === true;
}

/**
 * Row 18f: what became of the erase dialog's send, as the dialog knows it when it closes. `none`: nothing was sent.
 * `erased`: an answer, or the server asked after a lost answer, said it went through. `already`: the server said the
 * contact had been erased before. `refused`: the server did nothing; `shown` when the dialog said why before it closed.
 * `unknown`: the answer was lost and the server could not be asked. Never guessed from the list (design D1).
 */
export type Fate =
  | { kind: "none" }
  | { kind: "erased" }
  | { kind: "already" }
  | { kind: "refused"; shown: boolean }
  | { kind: "unknown" };

/**
 * What the grid does when the dialog closed with `fate` (design D3). `reread`: read the list and who is due from the
 * server. `say`: `held` is the close of rows 18b/18e (what the screen holds, «left the list» when the contact is gone);
 * `done-or-left` says «done» when nobody is due after the reread, else this one erased and who is left; `not-erased`,
 * `already` and `unknown` say so, with who is left.
 */
export interface CloseOutcome {
  reread: boolean;
  say: "held" | "done-or-left" | "not-erased" | "already" | "unknown";
}

/** Row 18f: the one rule every way of closing the erase dialog goes through (design D2, D3; AC-8). */
export function closeOutcome(fate: Fate, step: EraseStep): CloseOutcome {
  switch (fate.kind) {
    case "erased":
      return { reread: true, say: "done-or-left" };
    case "already":
      return { reread: true, say: "already" };
    case "unknown":
      return { reread: true, say: "unknown" };
    case "refused":
      if (!fate.shown) return { reread: true, say: "not-erased" };
      return { reread: closeNeedsReread(step), say: "held" };
    case "none":
      return { reread: closeNeedsReread(step), say: "held" };
  }
}

/** What is still to do of a request when no dialog is open: never «done» while one of these is there. */
export interface Unfinished {
  /** Removed contacts. */
  left: number;
  /** Row ZL-4: the names of the contacts in use that the same person is now behind. */
  inUse?: readonly string[];
  more: boolean;
  /** The earliest day of a request among those left (YYYY-MM-DD), when the server marked them with one. */
  since?: string;
}

/** The earliest day the rows were marked with, if any was. */
export function sinceOf(rows: readonly ContactRow[]): string | undefined {
  return rows
    .map((r) => r.eraseDueOn)
    .filter((d): d is string => typeof d === "string")
    .sort()[0];
}

/** What `rows` leave to do, or null when that is nothing: contacts in use are named, removed ones counted. */
export function unfinishedOf(
  rows: readonly ContactRow[],
  more: boolean,
  since = sinceOf(rows),
): Unfinished | null {
  if (rows.length === 0 && !more) return null;
  const inUse = rows.filter((r) => r.inUse).map((r) => r.fullName);
  return {
    left: rows.length - inUse.length,
    more,
    ...(inUse.length > 0 ? { inUse } : {}),
    ...(since ? { since } : {}),
  };
}

const holds = (group: RemovedRows, id: string) => group.rows.some((r) => r.id === id);

/** Whether `other` waits after `row`, both drawn in `group`. */
const goesOn = (group: RemovedRows, row: ContactRow, other: ContactRow) =>
  other.id !== row.id &&
  (group.due !== true ||
    group.chained === true ||
    (!other.inUse && other.eraseDueOn === row.eraseDueOn));

/**
 * The team lead picked «erase» on `row`: a removed one brings the others drawn with it. A due row opens with the day its
 * mark carries (Gate 1, Hỏi-3) and goes on with its request, as if it had never been stopped. The server names everyone
 * due, of any request (row ZL-4): from its list only removed contacts marked with the same day go on, and one in use opens
 * alone, because nothing says any more which person it was named for.
 */
export function firstStep(row: ContactRow, removed: readonly RemovedRows[] = []): EraseStep {
  const group = removed.find((g) => holds(g, row.id));
  // Row ZL-4: picked on its own row of the list, a due contact in use is still one the server marked, with its day.
  const due = group?.rows.find((r) => r.id === row.id && r.inUse);
  const eraseDueOn = row.eraseDueOn ?? due?.eraseDueOn;
  return {
    row: due ? { ...row, inUse: true } : row,
    waiting: due && !group?.chained ? [] : (group?.rows.filter((r) => goesOn(group, row, r)) ?? []),
    follows: group !== undefined && !group.found && (group.chained === true || !due),
    ...(group?.typed !== undefined ? { typed: group.typed } : {}),
    ...(eraseDueOn ? { requestedOn: eraseDueOn } : {}),
    more: group?.more ?? false,
  };
}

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

/**
 * What is drawn apart once the server said who is due (an erase answer, or the list read again): its rows replace every
 * group an erase left, and a number's own find keeps only those the server did not name.
 */
export function withDue(
  removed: readonly RemovedRows[],
  due: { rows: readonly ContactRow[]; more: boolean } | null,
): readonly RemovedRows[] {
  const rows = due?.rows ?? [];
  const named = new Set(rows.map((r) => r.id));
  const found = removed
    .filter((g) => g.found)
    .map((g) => ({ ...g, rows: g.rows.filter((r) => !named.has(r.id)) }))
    .filter((g) => g.rows.length > 0);
  if (rows.length === 0) return found;
  return [{ rows, due: true as const, ...(due?.more ? { more: true } : {}) }, ...found];
}

/** What is drawn apart once the filter's number was looked up: those it found, beside what the server says is due. */
export function apartFound(
  removed: readonly RemovedRows[],
  found: { typed: string; rows: readonly ContactRow[]; more?: boolean } | null,
): readonly RemovedRows[] {
  const left = removed.filter((g) => !g.found);
  const fresh = found?.rows.filter((r) => !left.some((g) => holds(g, r.id))) ?? [];
  if (found && fresh.length > 0)
    return [
      { typed: found.typed, rows: fresh, found: true, ...(found.more ? { more: true } : {}) },
      ...left,
    ];
  return left.length === removed.length ? removed : left;
}

/** The server's answer to the erase of `step.row`, read as what it leaves to do. */
export function restOf(
  answer: {
    left?: readonly ContactRow[];
    others?: readonly string[];
    more?: boolean;
    unread?: true;
  },
  requestedOn: string,
): EraseRest {
  return {
    requestedOn,
    left: answer.left ?? [],
    ...(answer.others ? { others: answer.others } : {}),
    more: answer.more ?? false,
    ...(answer.unread ? { unread: true as const } : {}),
  };
}

/**
 * Whether the server left some of this request unnamed. It names this request's first (row ZL-4), so once it names anyone
 * else, those left out are of other requests.
 */
const moreAfter = (step: EraseStep, rest?: EraseRest) =>
  rest ? rest.more && !rest.others?.length : step.more;

/** `step` when its erase was answered «erased already»: the day that erase sent goes on to the contacts that wait. */
export function heardAlready(step: EraseStep, requestedOn = step.requestedOn): EraseStep {
  return { ...step, ...(requestedOn ? { requestedOn } : {}), unsure: true };
}

/**
 * After `step.row` left: the next contact to open, or null when none waits. The server's answer is the whole list of
 * those due, so a later answer's `more` replaces an earlier one. The next opens with the day this request was sent with
 * (S4-r10 t4: a day the team lead changed carries on), and with its own mark's day only when no day was sent yet. Row
 * ZL-4: who waits from another request never opens here.
 */
export function nextStep(step: EraseStep, rest?: EraseRest): EraseStep | null {
  const known = new Set([step.row.id, ...step.waiting.map((r) => r.id)]);
  // What the server answered of a contact already waiting replaces the copy the screen held: it carries the day the
  // erase marked it with (row 18e; the copy from the lookup has none, so the line lost its day, S4-r4).
  const heard = new Map((rest?.left ?? []).map((r) => [r.id, r]));
  const [row, ...waiting] = [
    ...step.waiting.map((r) => heard.get(r.id) ?? r),
    ...(rest?.left ?? []).filter((r) => !known.has(r.id) && !rest?.others?.includes(r.id)),
  ];
  if (!row) return null;
  const requestedOn = rest?.requestedOn ?? step.requestedOn ?? row.eraseDueOn;
  // An erase that answered names everyone due: what an earlier «erased already» left unknown is known again.
  const { unsure: _unsure, ...told } = step;
  return {
    ...(rest ? told : step),
    row,
    waiting,
    follows: true,
    more: moreAfter(step, rest),
    ...(requestedOn ? { requestedOn } : {}),
  };
}

/** What no dialog will open any more once `step.row` left; null when the request is done. */
export function unfinishedAfter(step: EraseStep, rest?: EraseRest): Unfinished | null {
  const next = nextStep(step, rest);
  return unfinishedOf(next ? [next.row, ...next.waiting] : [], moreAfter(step, rest));
}

/** What the team lead left when they closed `step` without erasing: its contact and those waiting. */
export function leftAt(step: EraseStep): Unfinished | null {
  return unfinishedOf([step.row, ...step.waiting], step.more);
}

/** What the grid draws apart while `step` is open or once it is left: the contact itself and those waiting. */
function removedAt(step: EraseStep): RemovedRows {
  return {
    rows: [step.row, ...step.waiting],
    ...(step.typed !== undefined ? { typed: step.typed } : {}),
    ...(step.follows ? { due: true as const, chained: true as const } : {}),
    ...(step.more ? { more: true } : {}),
  };
}
