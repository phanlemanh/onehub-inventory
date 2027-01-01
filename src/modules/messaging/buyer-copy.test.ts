import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { BUYER_COPY, type BuyerState, mergeNotice } from "./buyer-copy";

/** The state table the owner approved. The sentences are read from it, so the screen and the table cannot drift apart. */
const DESIGN = readFileSync("_acceptance/ket-ban-va-nhan-tin-khach/design.md", "utf8");
function approved(row: string): string[] {
  const line = DESIGN.split("\n").find((text) => text.startsWith(`| ${row} |`));
  if (!line) throw new Error(`the state table has no row ${row}`);
  const said = [...(line.split("|")[3] ?? "").matchAll(/«([^»]+)»/g)].map((found) => found[1]!);
  if (said.length === 0) throw new Error(`row ${row} says nothing`);
  return said;
}
const first = (row: string) => approved(row)[0]!;

/** «… rồi mới gộp.»: the reader's own ending, on the sentence before the last comma or the last full stop. */
const ending = (row: string, cut: RegExp) => {
  const [whole, other] = approved(row).filter((text) => /[.]$/.test(text));
  return whole!.replace(cut, other!.replace(/^… ?/, ""));
};

const SAYS: Record<BuyerState, () => string> = {
  empty: () => first("ST-inbox-khach-trong"),
  "lead-sees-first": () => first("ST-inbox-khach-nhac"),
  "invited-next": () => approved("ST-inbox-khach-da-moi")[1]!,
  "not-from-inbox": () => first("ST-khach-chan"),
  "no-longer-read": () => first("ST-inbox-khach-mat-quyen"),
  "side-waits": () => first("ST-inbox-cho-gan-phia"),
  "assignment-paused": () => first("ST-inbox-giao-tam-dung"),
  "buyer-not-assigned": () => first("ST-inbox-giao-khach"),
  "not-my-owner": () => first("ST-inbox-chua-nhan-ra-dau-chu"),
  "number-changed": () => first("ST-khach-tim-lai"),
  "number-after-merge": () => first("ST-khach-them-so-da-gop"),
  "number-after-merge-lead": () => ending("ST-khach-them-so-da-gop", /rồi nhờ .*$/),
  locked: () => first("ST-khach-dang-khoa"),
  "second-person": () => first("ST-khach-zalo-thu-hai"),
  "earlier-channel": () => first("ST-khach-sai-zalo-san"),
  "number-of-a-buyer": () => first("ST-inbox-so-khach-mua"),
  "number-of-a-buyer-assigned": () =>
    `${first("ST-inbox-so-khach-mua")} ${approved("ST-inbox-so-khach-mua").at(-1)!.replace(/^… ?/, "")}`,
  "no-lookups-left": () => first("ST-khach-het-tim"),
  "no-invitations-left": () => first("ST-khach-het-moi"),
};

describe("the sentences of the buyer's inbox", () => {
  it.each(Object.keys(SAYS) as BuyerState[])("%s says what the state table says", (state) => {
    expect(BUYER_COPY[state]).toBe(SAYS[state]());
  });

  it("says nothing the state table does not have", () => {
    expect(Object.keys(BUYER_COPY).sort()).toEqual(Object.keys(SAYS).sort());
  });

  it("no sentence holds a mark of the table", () => {
    for (const [state, said] of Object.entries(BUYER_COPY)) {
      expect(said, state).toMatch(/^\p{Lu}.*\.$/u);
      expect(said, state).not.toMatch(/[«»…]/);
    }
  });
});

describe("the reminder above the box after two contacts were made one", () => {
  const AT = "2026-12-24T03:00:00.000Z";
  const row = first("ST-inbox-khach-vua-gop");

  it("says when, by whom and which number, as the state table has it", () => {
    expect(mergeNotice({ at: AT, by: "[Tên]", tail: "0xx" })).toBe(row);
  });

  it("without a number says the rest unchanged", () => {
    const said = mergeNotice({ at: AT, by: "[Tên]" });
    expect(said).toBe(row.replace(/ Tìm ra [^.]*\./, ""));
    expect(said).not.toContain("0xx");
    expect(said).not.toBe(row);
  });

  it("a whole number handed over by mistake is cut to its last three digits", () => {
    const said = mergeNotice({ at: AT, by: "[Tên]", tail: "0900000041" });
    expect(said).toBe(row.replace("0xx", "041"));
  });

  it("names the day in Vietnam, not the day of the server", () => {
    // 00:30 on the 24th in Vietnam is still the 23rd in UTC.
    expect(mergeNotice({ at: "2026-12-23T17:30:00.000Z", by: "[Tên]" })).toContain("ngày 24/12,");
  });
});
