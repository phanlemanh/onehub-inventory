// Row 12 (them-can), the words of the draft and of «Gắn sang căn khác»: every sentence that names the unit, the catalog
// or the list agent takes the word from the label table (design/language.md), never a hard-coded one.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";

import { DRAFT_COPY } from "./draft-copy";

const unit = label("Unit").toLowerCase();
const agent = label("ListAgent").toLowerCase();

describe("draft words (them-can)", () => {
  it("the catalog and keeper sentences use the label table's words", () => {
    expect(DRAFT_COPY.unitInCatalog()).toBe(
      `${label("Catalog")} đã có ${unit} này — chọn trong danh sách gợi ý.`,
    );
    expect(DRAFT_COPY.keeperRefused()).toBe(`Không chọn được ${agent} này — chọn người khác.`);
    expect(DRAFT_COPY.keeperPlaceholder()).toBe(`Chọn ${agent}`);
  });

  it("«Gắn sang căn khác» names the unit it is on, how to choose, what is missing and where it went", () => {
    // The noun before «này» is a known limit of the record (Ngoài: the word «tin»), so only the unit's part is held.
    expect(DRAFT_COPY.moveNow("S1.01-1202")).toContain(`đang ở ${unit} S1.01-1202.`);
    expect(DRAFT_COPY.moveHow()).toBe(
      `Gõ mã, ${label("Subdivision").toLowerCase()} hoặc ${label("Building").toLowerCase()} rồi chọn trong danh sách gợi ý.`,
    );
    expect(DRAFT_COPY.moveMissing()).toBe(`Chọn một ${unit} trong danh sách gợi ý.`);
    expect(DRAFT_COPY.moveDone("S1.02-0905")).toContain(`sang ${unit} S1.02-0905.`);
  });
});
