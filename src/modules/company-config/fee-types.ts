// The fee schedule as the screens read it (row 19). Nothing of the server, so a screen uses it without the code of
// fee-store.ts.
import type { FeeItemKind, FeeScheduleVersion } from "./fee-schedule";

/** Where an item's current value comes from, for the source line of each row. */
export type FeeItemSource =
  | { kind: "default" }
  | { kind: "changed"; by: string; at: string }
  | { kind: "added"; by: string; at: string };

export interface FeeItemView {
  code: string;
  kind: FeeItemKind;
  /** The display name: a law item's and the untouched default's come from ontology/labels.yaml. */
  name: string;
  rateBasisPoints: number;
  included: boolean;
  /** The default rate and inclusion, so the screen can offer the reset. Null for an added item. */
  defaults: { rateBasisPoints: number; included: boolean; name: string } | null;
  source: FeeItemSource;
}

export interface FeeScheduleView {
  items: FeeItemView[];
  /**
   * Every version the company applied, newest first (row 19b); empty for a company that has none yet. The read always
   * fills it; a view built by hand without the history (a screen test) may leave it out, and readers take it as empty.
   */
  versions?: FeeScheduleVersion[];
}

/**
 * The version a person saw when they read this schedule: the newest one's id, null for a company that has none yet.
 * A save sends it back, and the server refuses a save made from a version that is no longer in force.
 */
export function feeVersionSeen(view: Pick<FeeScheduleView, "versions">): number | null {
  return view.versions?.[0]?.id ?? null;
}
