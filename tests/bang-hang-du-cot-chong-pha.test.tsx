// @vitest-environment jsdom
// Row 3i, AC-10 (E14): the red twins of the two grids of overlapping edits. Each case breaks the one file every cell is
// drawn from (src/modules/listings/ui/row-edits.ts) in a way it was broken before, runs one case of the grid through the
// real screen, and holds the very line the grid says. Whole again, the same case says nothing.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { ListingChange } from "@/modules/listings";

import { desktopBrowser } from "./support/bang-hang-du-cot";
import { CELLS, OUTCOMES, OVERLAPS, overlapCase } from "./support/bang-hang-du-cot-chong";

type Edits = typeof import("@/modules/listings/ui/row-edits");
type Break = "cho" | "gio" | "chup" | "cua";
const broken = vi.hoisted(() => ({ by: null as string | null }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/modules/listings/ui/row-edits", async (actual) => {
  const real = await actual<Edits>();
  /** What the row showed when each edit was made. */
  const shownAt = new WeakMap<ListingChange, Parameters<Edits["withWaiting"]>[0]>();
  let first: string | undefined;
  const mocked: Edits = {
    ...real,
    withWaiting: (held, waiting) => {
      const last = waiting.at(-1);
      if (last && !shownAt.has(last.change))
        shownAt.set(last.change, real.withWaiting(held, waiting.slice(0, -1)));
      if (waiting.length > 0) first ??= waiting[0]!.at;
      // «cho»: an edit is drawn without the ones still waiting before it.
      if (broken.by === "cho") return real.withWaiting(held, waiting.slice(-1));
      // «gio»: the time of the first edit stays on the row whatever its answer.
      if (broken.by === "gio" && first)
        return { ...real.withWaiting(held, waiting), lastConfirmedAt: first };
      return real.withWaiting(held, waiting);
    },
    // «chup»: «Hoàn tác» goes back to what the cell showed, not to what was saved.
    undoOf: (held, change) =>
      real.undoOf(broken.by === "chup" ? (shownAt.get(change) ?? held) : held, change),
  };
  return mocked;
});

vi.setConfig({ testTimeout: 60_000 });
beforeAll(desktopBrowser);
afterEach(cleanup);

const named = <T extends { name: string }>(list: readonly T[], name: string): T => {
  const one = list.find((x) => x.name === name);
  if (!one) throw new Error(`lưới không có «${name}»`);
  return one;
};
async function faultsOf(
  by: Break | null,
  cell: string,
  overlap: string,
  outcome: string,
  undo = false,
) {
  broken.by = by;
  const answers = named(OUTCOMES, outcome);
  try {
    return await overlapCase(
      named(CELLS, cell),
      named(OVERLAPS, overlap),
      answers,
      undo ? answers.undo[0] : undefined,
      by === "cua",
    );
  } finally {
    broken.by = null;
  }
}

describe("the grids turn red (E14)", () => {
  it("pha-cho: an edit still waiting is left out of the row", async () => {
    const at = ["Hướng", "dán ô thông tin khác", "lưu–lưu"] as const;
    expect(await faultsOf(null, ...at)).toEqual([]);
    expect(await faultsOf("cho", ...at)).toContain(
      "chong: Hướng › dán ô thông tin khác › lưu–lưu › đang chờ: Unit.directionFaces hiện «Đông», chờ «Tây»",
    );
  });

  it("pha-gio: the row says it was just confirmed though nothing was saved", async () => {
    const at = ["Giá chào", "sửa ô khác", "lỗi–lỗi"] as const;
    expect(await faultsOf(null, ...at)).toEqual([]);
    expect(await faultsOf("gio", ...at)).toEqual([
      expect.stringMatching(
        /^chong: Giá chào › sửa ô khác › lỗi–lỗi › xong: Listing\.lastConfirmedAt hiện «.+», chờ «09:00 01\/11\/2026»$/,
      ),
    ]);
  });

  it("pha-chup: «Hoàn tác» writes back a price that was never saved", async () => {
    const at = ["Giá chào", "sửa lại chính ô", "lỗi–lưu", true] as const;
    expect(await faultsOf(null, ...at)).toEqual([]);
    expect(await faultsOf("chup", ...at)).toEqual([
      "chong: Giá chào › sửa lại chính ô › lỗi–lưu › Hoàn tác lần sau › sau Hoàn tác: Listing.listPrice hiện «3,1 tỷ», chờ «3 tỷ»",
      expect.stringContaining("cửa giữ listPrice=3100000000"),
      expect.stringContaining("cửa giữ listPrice=3100000000"),
    ]);
  });

  // The row is drawn from the door's answer, so the answer must hold what was written; that the real door's does is
  // tests/db/bang-hang-du-cot-cua-ghi.db.test.ts.
  it("pha-cua: a door that says «saved» with the values before the change", async () => {
    // The later edit is the one lost: the direction written over the price, the price over the direction.
    for (const [cell, shows, waits] of [
      ["Giá chào", "Unit.directionFaces hiện «Đông»", "Nam"],
      ["Hướng", "Listing.listPrice hiện «3 tỷ»", "3,2 tỷ"],
    ] as const) {
      const at = [cell, "sửa ô khác", "lưu–lưu"] as const;
      expect(await faultsOf(null, ...at)).toEqual([]);
      expect(await faultsOf("cua", ...at)).toContain(
        `chong: ${cell} › sửa ô khác › lưu–lưu › xong: ${shows}, chờ «${waits}»`,
      );
    }
  });
});
