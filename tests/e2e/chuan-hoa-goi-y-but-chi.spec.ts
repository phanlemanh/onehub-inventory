// VP11-2 chuan-hoa-he-design-2, AC-10 on the inventory grid: the pencil's hint shows. Until this row the hint was a
// `title` on a pencil that takes no pointer, so no browser ever showed it (audit 2026-12-04). At 1024 and 1440, three
// cells each: an editable one, a locked one, one of a role that may not edit. Each verdict runs on what the page did
// (green) and on what the broken rule would have done (red, pinned message). The company layer's side is in
// tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts.
import { expect, test, type Page } from "@playwright/test";

import { regionReady } from "./phone-list";
import { checkHint, EDIT_HINT, hintOf, type HintCase } from "./support/goi-y-but-chi";
import { oCua } from "./support/mo-sua-o";

const WIDTHS = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

/** The three cells of AC-10: the role in the address (none: the sample's default, which may not edit). */
const CASES: { want: HintCase; role: string | null; dong: string }[] = [
  { want: "editable", role: "ListAgent", dong: "1202" },
  // 0606 is sold: its price is locked («Đã bán — giữ nguyên như lúc bán»).
  { want: "locked", role: "ListAgent", dong: "0606" },
  { want: "no-role", role: null, dong: "1202" },
];

async function open(page: Page, role: string | null): Promise<void> {
  await page.goto(role ? `/inventory?role=${role}` : "/inventory");
  await regionReady(page);
}

/** The count of cases measured: 2 widths × 3 cells. */
function checkCount(n: number): void {
  if (n !== WIDTHS.length * CASES.length)
    throw new Error(`measured ${n} of ${WIDTHS.length * CASES.length} cases`);
}

test.describe("AC-10 · pencil hint shows", () => {
  test("hovering an editable price shows the hint by the pencil; locked and read-only cells show none", async ({
    page,
  }) => {
    // Both widths run in one test, so the count below is of every case the criterion names.
    test.skip(test.info().project.name !== "1440", "the two widths run inside one test");
    // Six page loads in one test: more than the default 30 s when the dev server is busy.
    test.setTimeout(120_000);
    let measured = 0;
    for (const size of WIDTHS) {
      await page.setViewportSize(size);
      for (const c of CASES) {
        await open(page, c.role);
        const cell = await oCua(page, { dong: c.dong, cot: "Giá chào" });
        if (c.want === "locked")
          await expect(cell.locator('[data-slot="cell-lock-reason"]')).toContainText(
            "Đã bán — giữ nguyên như lúc bán",
          );
        checkHint(
          c.want,
          await hintOf(page, cell),
          "inventory",
          `${size.width} ${c.dong} ${c.role ?? "default role"}`,
        );
        measured += 1;
      }
    }
    checkCount(measured);
  });

  test("the check fails on a hint nobody sees, a hint on a locked cell and a hint to a reader", () => {
    // The old pencil: drawn, but its `title` never shows.
    expect(() =>
      checkHint("editable", { pencil: true, tooltip: null, gap: null }, "inventory"),
    ).toThrow("no visible hint after hover (inventory)");
    const shown = { pencil: false, tooltip: EDIT_HINT, gap: null };
    expect(() => checkHint("locked", shown, "inventory")).toThrow("hint shown on a locked cell");
    expect(() => checkHint("no-role", { ...shown, pencil: true }, "inventory")).toThrow(
      "hint shown to a role that cannot edit",
    );
    expect(() =>
      checkHint("editable", { pencil: true, tooltip: EDIT_HINT, gap: 40 }, "inventory"),
    ).toThrow("px from the pencil");
    expect(() => checkCount(5)).toThrow("measured 5 of 6 cases");
  });
});
