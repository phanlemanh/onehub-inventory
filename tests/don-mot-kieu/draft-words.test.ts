// Record don-mot-khoi-mot-kieu (row NQ-C), E6, the rule itself: what the draft counts as put in by the person, part by
// part, against the draft as it opened. The screen's own cases are in draft.test.tsx.
import { describe, expect, it } from "vitest";

import { NO_PROJECT } from "@/modules/company-config/ui";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import {
  draftTyped,
  draftTypedBesidesUnit,
  EMPTY_DRAFT,
  startOf,
  type DraftState,
} from "@/modules/listings/ui/record-parts/draft-rules";

const draft = (over: Partial<DraftState>): DraftState => ({ ...EMPTY_DRAFT, ...over });
const project = (typed: string) => ({ ...NO_PROJECT, typed });
/** A unit of the company that has no project yet, so the draft can give it one. */
const NO_PROJECT_YET: FoundUnit = { kind: "pending", pendingId: "p-1", rawCode: "[Mã] 1" };

/** One word in each part that names the unit, then in each part beside it. */
const NAME: [string, Partial<DraftState>][] = [
  ["code", { code: "[Mã] 1" }],
  ["project", { project: project("[Dự án]") }],
  ["tower", { buildingText: "[Toà]" }],
  ["number", { unitText: "12" }],
];
const BESIDE: [string, Partial<DraftState>][] = [
  ["price", { price: "7" }],
  ["keeper", { keeper: "u-1" }],
  ["unit value", { unitValues: { floor: "3" } }],
];

describe("what closing the draft would lose (AC-7)", () => {
  it.each([...NAME, ...BESIDE])("the %s alone is something put in", (_, over) => {
    expect(draftTyped(draft(over), EMPTY_DRAFT)).toBe(true);
  });

  it.each(NAME)("the %s the draft opened with is not, nor once it is blanked", (_, over) => {
    const from = startOf(draft(over));
    expect(draftTyped(draft(over), from)).toBe(false);
    expect(draftTyped(EMPTY_DRAFT, from)).toBe(false);
    expect(draftTyped(draft({ code: "  ", buildingText: " ", unitText: " " }), from)).toBe(false);
  });

  it.each(BESIDE)("the %s never counts as what the draft opened with", (_, over) => {
    expect(draftTyped(draft(over), startOf(draft(over)))).toBe(true);
  });

  it("blanks around the word the draft opened with change nothing", () => {
    expect(draftTyped(draft({ code: "A-1" }), startOf(draft({ code: " A-1 " })))).toBe(false);
    expect(draftTyped(draft({ code: " A-1 " }), startOf(draft({ code: "A-1" })))).toBe(false);
  });
});

describe("what «Mở hồ sơ» would lose (AC-7)", () => {
  it.each(BESIDE)("the %s", (_, over) => {
    expect(draftTypedBesidesUnit(draft(over), EMPTY_DRAFT)).toBe(true);
  });
  it.each(NAME)("not the %s, which names that very unit", (_, over) => {
    expect(draftTypedBesidesUnit(draft({ ...over, manual: true }), EMPTY_DRAFT)).toBe(false);
  });
  it("a project given to the unit under a code; in the three fields it is the unit's name", () => {
    const given = { chosen: NO_PROJECT_YET, project: project("[Dự án]") };
    expect(draftTypedBesidesUnit(draft(given), EMPTY_DRAFT)).toBe(true);
    expect(draftTypedBesidesUnit(draft({ ...given, manual: true }), EMPTY_DRAFT)).toBe(false);
  });
  it("not a project the draft's unit cannot take", () => {
    const over = { project: project("[Dự án]") };
    expect(draftTypedBesidesUnit(draft(over), EMPTY_DRAFT)).toBe(false);
  });
});
