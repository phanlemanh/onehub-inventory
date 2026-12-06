// Row 12 (them-can), «Gắn sang căn khác» (AC-8, E10b of row 3h): what the grid write's answer means in the dialog. A unit
// that already has an open listing is refused under the input with its code and the record does not change; the other
// failures say why on the dialog's line, and a 403 leaves only «Thôi».
import { describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";

import { openListingRefusal } from "../../messages";

import { DRAFT_COPY } from "./draft-copy";
import { moveResult } from "./draft-move";

vi.mock("server-only", () => ({}));

describe("move to another unit · answers (them-can AC-8)", () => {
  it("saved: moved", () => {
    expect(moveResult("saved", null, "Y")).toEqual({ kind: "moved" });
  });

  it("the unit has an open listing: the sentence names its code, under the input", () => {
    expect(moveResult("refused", { rule: "unit-open", unitNumber: "S1.02-0905" }, "Y")).toEqual({
      kind: "field",
      message: openListingRefusal("S1.02-0905"),
    });
  });

  it("a 403 is the frame's refusal and cannot be tried again; another rule can", () => {
    expect(moveResult("refused", null, "Y")).toEqual({
      kind: "form",
      message: FRAME_COPY.refusedAction,
      refused: true,
    });
    expect(moveResult("refused", { rule: "unit" }, "Y")).toEqual({
      kind: "form",
      message: DRAFT_COPY.codeRefused,
      refused: false,
    });
  });

  it("changed meanwhile, offline, session ended, server fault: one line, try again", () => {
    expect(moveResult("conflict", null, "Y")).toMatchObject({ message: DRAFT_COPY.moveConflict });
    expect(moveResult("offline", null, "Y")).toMatchObject({
      message: DRAFT_COPY.saveFailed("offline"),
    });
    expect(moveResult("expired", null, "Y")).toMatchObject({
      message: DRAFT_COPY.saveFailed("expired"),
    });
    expect(moveResult("fault", null, "Y")).toMatchObject({
      message: DRAFT_COPY.saveFailed("fault"),
    });
  });
});
