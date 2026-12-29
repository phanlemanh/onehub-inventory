import { describe, expect, it } from "vitest";

import { isLock, LOCKS, lockView } from "./lock";

const LEAD = { find: true, unlock: true, addNumber: true };
const NOBODY = { find: false, unlock: false, addNumber: false };

describe("lockView", () => {
  it.each(["never-wrote", "number-changed", "old-account", "constructor"])(
    "%s is no lock",
    (why) => {
      expect(isLock(why)).toBe(false);
      expect(lockView({ why, find: true, call: "sure" }, LEAD)).toBeNull();
    },
  );

  it.each([LEAD, NOBODY])(
    "a reason this person may not know: locked, and nothing beside it",
    (may) => {
      for (const facts of [
        { why: "locked", find: false, call: null },
        { why: "locked", find: true, call: "sure" as const },
      ])
        expect(lockView(facts, may)).toEqual({ why: "locked" });
    },
  );

  it("a number left to look up comes before any call", () => {
    const facts = { why: "claimed-owner", find: true, call: null };
    expect(lockView(facts, LEAD)).toEqual({
      why: "claimed-owner",
      find: "mine",
      mayAddNumber: true,
    });
    expect(lockView(facts, NOBODY)).toEqual({ why: "claimed-owner", find: "lead" });
    expect(lockView({ ...facts, call: "sure" }, LEAD)?.call).toBeUndefined();
  });

  it("with a sure number the team lead calls, and everybody else asks them to", () => {
    const facts = { why: "claimed-owner", find: false, call: "sure" as const };
    expect(lockView(facts, LEAD)).toMatchObject({ call: "mine", sure: true });
    expect(lockView(facts, NOBODY)).toEqual({ why: "claimed-owner", call: "lead", sure: true });
  });

  it("without one the team lead still opens the dialog, which says what comes next, and nobody is asked to call", () => {
    const facts = { why: "merged-nobody", find: false, call: "no-sure-number" as const };
    expect(lockView(facts, LEAD)).toEqual({
      why: "merged-nobody",
      call: "mine",
      mayAddNumber: true,
    });
    expect(lockView(facts, NOBODY)).toEqual({ why: "merged-nobody" });
  });

  it.each(LOCKS)("%s: where no call can settle it, nobody has the button", (why) => {
    expect(lockView({ why, find: false, call: null }, LEAD)).toEqual({ why, mayAddNumber: true });
  });
});
