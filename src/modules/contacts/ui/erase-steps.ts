// Row 18b, S4-r7 t7 (0056 L2): one request to erase a person may need more than one contact erased, because removed
// contacts may keep the number of a contact in use or of each other. These are the steps between them, without a screen:
// which contact is open, which wait, and what stays on the grid when the team lead stops.
import type { ContactRow } from "../contacts";

import type { EraseRest } from "./erase-dialog";

/** The removed contacts drawn apart on the grid; `typed` is the number in the filter that found them, if one did. */
export interface RemovedRows {
  typed?: string;
  rows: readonly ContactRow[];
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
  };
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
    unchecked: step.unchecked + (rest?.unchecked ?? 0),
    ...(rest ? { requestedOn: rest.requestedOn } : {}),
  };
}

/** What the grid draws apart while `step` is open or once it is left: the contact itself and those waiting. */
export function removedAt(step: EraseStep): RemovedRows {
  return {
    rows: [step.row, ...step.waiting],
    ...(step.typed !== undefined ? { typed: step.typed } : {}),
  };
}
