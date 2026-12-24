// Break cases of row DT-11: each press that meets another one in danh-muc-du-an-vnre-import.ts and -link.ts, run again
// with its lock taken out, goes red with its own message. Without them twenty green rounds could be luck of timing.
// Registered by danh-muc-du-an-vnre.db.test.ts, in the groups of the cases they break.
import { describe, expect, it } from "vitest";

import {
  DID_NOT_WAIT,
  joinedDuringBatch,
  oneTypedName,
  PRESSES,
  pressWaits,
  SECOND,
  takenBackDuringAssignment,
  takenBackDuringBatches,
  TWO,
  twoFilesOneUnit,
} from "./danh-muc-du-an-vnre-import";
import { addedByOldName, twoLinks } from "./danh-muc-du-an-vnre-link";
import { withoutLocks, type Lock, type World } from "./danh-muc-du-an-vnre-world";

type Break = [what: string, locks: Lock[], race: (w: World) => Promise<void>, red: string];

const LINK_ONCE: Break[] = [
  ["two people link one project", ["match", "project"], twoLinks, "one project linked twice"],
  [
    "a unit added by the old name while the project is linked",
    ["match", "project"],
    addedByOldName,
    "a unit was left in a linked project",
  ],
];
const TWO_FILES: Break[] = [["two people's files at once", ["match"], twoFilesOneUnit, SECOND]];
// Either lock alone keeps every pair below: only with both out does it go red (each set was run by itself, 22/12). «One
// typed name» has a second case, a name nobody has yet, that is not here: it stays green with both locks out, since the
// unique index company_pending_subdivisions_one_name keeps it, not a lock.
const UNDER_WAY: Break[] = [
  ["joined while a batch is written", ["match", "project"], joinedDuringBatch, TWO],
  ["taken back while batches are written", ["match", "project"], takenBackDuringBatches, TWO],
  ["one typed name, joined", ["match", "project"], (w) => oneTypedName(w, true), TWO],
  [
    "taken back while units are assigned",
    ["match", "project"],
    takenBackDuringAssignment,
    "a unit stayed behind",
  ],
];

export function breakCases(open: () => Promise<World>): void {
  const goesRed = async (...[, locks, race, red]: Break) => {
    const { broken, taken } = withoutLocks(await open(), ...locks);
    await expect(race(broken), "green without its lock").rejects.toThrow(red);
    expect(taken(), "no lock was taken out").toBeGreaterThan(0);
  };
  describe("AC-5 · link once, its lock taken out", () => {
    it.each(LINK_ONCE)("%s", { timeout: 300_000 }, goesRed);
  });
  describe("AC-5 · a file that brings a waiting unit into a catalog project, its lock taken out", () => {
    it.each(TWO_FILES)("%s", { timeout: 300_000 }, goesRed);
  });
  describe("AC-10 · an import under way, its lock taken out", () => {
    it.each(UNDER_WAY)("%s", { timeout: 300_000 }, goesRed);

    it.each(PRESSES)("the %s without the match lock does not wait", async (what, joined) => {
      const w = await open();
      const { broken, taken } = withoutLocks(w, "match");
      await expect(pressWaits(w, what, joined, broken)).rejects.toThrow(DID_NOT_WAIT);
      expect(taken(), "no lock was taken out").toBeGreaterThan(0);
    });
  });
}
