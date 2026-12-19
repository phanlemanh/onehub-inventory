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
  left: number;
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

const holds = (group: RemovedRows, id: string) => group.rows.some((r) => r.id === id);

/**
 * The team lead picked «erase» on `row`: a removed one brings the others drawn with it. A due row opens with the day its
 * mark carries (Gate 1, Hỏi-3) and goes on with its request, as if it had never been stopped.
 */
export function firstStep(row: ContactRow, removed: readonly RemovedRows[] = []): EraseStep {
  const group = removed.find((g) => holds(g, row.id));
  return {
    row,
    waiting: group?.rows.filter((r) => r.id !== row.id) ?? [],
    follows: group !== undefined && !group.found,
    ...(group?.typed !== undefined ? { typed: group.typed } : {}),
    ...(row.eraseDueOn ? { requestedOn: row.eraseDueOn } : {}),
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
  answer: { left?: readonly ContactRow[]; more?: boolean; unread?: true },
  requestedOn: string,
): EraseRest {
  return {
    requestedOn,
    left: answer.left ?? [],
    more: answer.more ?? false,
    ...(answer.unread ? { unread: true as const } : {}),
  };
}

/** `step` when its erase was answered «erased already»: the day that erase sent goes on to the contacts that wait. */
export function heardAlready(step: EraseStep, requestedOn = step.requestedOn): EraseStep {
  return { ...step, ...(requestedOn ? { requestedOn } : {}), unsure: true };
}

/**
 * After `step.row` left: the next contact to open, or null when none waits. The server's answer is the whole list of
 * those due, so a later answer's `more` replaces an earlier one. The next opens with the day this request was sent with
 * (S4-r10 t4: a day the team lead changed carries on), and with its own mark's day only when no day was sent yet.
 */
export function nextStep(step: EraseStep, rest?: EraseRest): EraseStep | null {
  const known = new Set([step.row.id, ...step.waiting.map((r) => r.id)]);
  // What the server answered of a contact already waiting replaces the copy the screen held: it carries the day the
  // erase marked it with (row 18e; the copy from the lookup has none, so the line lost its day, S4-r4).
  const heard = new Map((rest?.left ?? []).map((r) => [r.id, r]));
  const [row, ...waiting] = [
    ...step.waiting.map((r) => heard.get(r.id) ?? r),
    ...(rest?.left ?? []).filter((r) => !known.has(r.id)),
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
    more: rest ? rest.more : step.more,
    ...(requestedOn ? { requestedOn } : {}),
  };
}

/** What no dialog will open any more once `step.row` left; null when the request is done. */
export function unfinishedAfter(step: EraseStep, rest?: EraseRest): Unfinished | null {
  const next = nextStep(step, rest);
  const more = rest ? rest.more : step.more;
  const rows = next ? [next.row, ...next.waiting] : [];
  if (rows.length === 0 && !more) return null;
  const since = sinceOf(rows);
  return { left: rows.length, more, ...(since ? { since } : {}) };
}

/** What the team lead left when they closed `step` without erasing: its contact and those waiting. */
export function leftAt(step: EraseStep): Unfinished {
  const rows = [step.row, ...step.waiting];
  const since = sinceOf(rows);
  return { left: rows.length, more: step.more, ...(since ? { since } : {}) };
}

/** What the grid draws apart while `step` is open or once it is left: the contact itself and those waiting. */
function removedAt(step: EraseStep): RemovedRows {
  return {
    rows: [step.row, ...step.waiting],
    ...(step.typed !== undefined ? { typed: step.typed } : {}),
    ...(step.follows ? { due: true as const } : {}),
    ...(step.more ? { more: true } : {}),
  };
}
