// Row BH-7 (_acceptance/luoi-mot-kieu-dong-cong-cu), AC-6 on the sample company: with a record open beside the grid the
// toolbar keeps its one line and stays clear of the record, and in full screen the screen's main button moves onto it.
// The settings tables are measured by tests/e2e-db/luoi-mot-kieu.spec.ts. Every check throws a message pinned in
// evals.yaml, and each has its red twin on the same page broken through suaTrang.
import { expect, test, type Page } from "@playwright/test";

import {
  buttonsNamed,
  displayOf,
  enterFullScreen,
  fullScreenProblems,
  GRID_LIST,
  lineProblems,
  openGrid,
  readLine,
  WIDTHS,
  type Grid,
} from "./luoi-mot-kieu-buoc";
import { suaTrang, themKieu } from "./sua-trang";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "the widths are walked inside the test");
});
test.use({ actionTimeout: 30_000 });

const gridAt = (path: string): Grid => GRID_LIST.find((g) => g.path === path)!;
const WITH_RECORD = ["/contacts", "/sent"].map(gridAt);
const ON_SAMPLE = ["/inventory", "/contacts", "/sent"].map(gridAt);

/** Opens the first row's record: floating over the grid, or pinned as a column of its own. */
async function openWithRecord(page: Page, grid: Grid, width: number, pinned: boolean) {
  await page.context().clearCookies({ name: "app_shell_cot2" });
  // Below 1200 px the second column leaves the region too narrow to pin a record (row 3a, D-1411-5).
  if (pinned && width < 1200)
    await page
      .context()
      .addCookies([{ name: "app_shell_cot2", value: "0", url: "http://127.0.0.1" }]);
  await openGrid(page, grid.path, width);
  await page.locator('[data-slot="data-region-body"] [data-record-open]:visible').first().click();
  await page.locator('[data-slot="record-panel"]').waitFor();
  if (pinned) await page.locator('[data-slot="record-pin"]').first().click();
  await expect(page.locator("[data-record-beside]")).toHaveCount(1);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
}

/** AC-6: no button of the toolbar is under the record, by place and by what a press at its middle would reach. */
async function coveredProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const bar = document.querySelector('[data-slot="region-toolbar"]')!;
    const panel = document.querySelector('[data-slot="record-panel"]')!.getBoundingClientRect();
    const tools = [...bar.querySelectorAll<HTMLElement>("button, a[href]")].filter((el) =>
      el.checkVisibility(),
    );
    if (tools.length === 0) return ["no button of the toolbar was read"];
    return tools
      .filter((el) => {
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(
          (box.left + box.right) / 2,
          (box.top + box.bottom) / 2,
        );
        return box.right > panel.left || !hit || !el.contains(hit);
      })
      .map(
        (el) =>
          `the record covers «${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim()}»`,
      );
  });
}

test("AC-6 · record and full screen: an open record covers no button of the toolbar", async ({
  page,
}) => {
  test.setTimeout(240_000);
  let measured = 0;
  for (const grid of WITH_RECORD)
    for (const width of WIDTHS)
      for (const pinned of [false, true]) {
        await openWithRecord(page, grid, width, pinned);
        await expect(async () => {
          expect(lineProblems(grid, await readLine(page), width, { beside: true })).toEqual([]);
          expect(await coveredProblems(page)).toEqual([]);
        }).toPass({ timeout: 5_000 });
        const line = await readLine(page);
        console.log(
          `${grid.path} at ${width}, ${pinned ? "pinned" : "floating"}: last button ends at ${Math.round(line.tools.at(-1)!.right)}`,
        );
        measured += 1;
      }
  expect(measured).toBe(8);

  // Red: the toolbar no longer steps aside for the floating record.
  await openWithRecord(page, gridAt("/contacts"), 1440, false);
  await themKieu(page, {
    content: '[data-slot="region-toolbar"] { margin-right: 0 !important; }',
  });
  expect(await coveredProblems(page)).toContainEqual(
    expect.stringMatching(/^the record covers «.+»$/),
  );
  // Red: the words come back while the record stands beside the grid.
  await suaTrang(page, () => {
    document.querySelector('[data-slot="display-menu"] span')!.className = "";
  });
  expect(lineProblems(gridAt("/contacts"), await readLine(page), 1440, { beside: true })).toContain(
    "/contacts: display button shows words at 1440, wanted its icon",
  );
});

test("AC-6 · record and full screen: the main button stands once, on the toolbar", async ({
  page,
}) => {
  test.setTimeout(240_000);
  for (const grid of ON_SAMPLE)
    for (const width of WIDTHS) {
      // Row ZL-8: «Đã gửi» is for who sends to buyers.
      const role = grid.path === "/sent" ? "BuyerAgent" : "ListAgent";
      await openGrid(page, `${grid.path}?role=${role}`, width);
      await enterFullScreen(page);
      await expect(async () =>
        expect(await fullScreenProblems(page, grid, width)).toEqual([]),
      ).toPass({ timeout: 5_000 });
    }
  // A role that may not do it has the button in neither place.
  for (const grid of ON_SAMPLE) {
    const role = grid.path === "/inventory" ? "BuyerAgent" : "CompanyAdmin";
    if (grid.path === "/contacts") continue; // it reads «not allowed» there: no grid to fill the screen
    if (grid.path === "/sent") {
      // Row ZL-8: the sample refuses this role as a real company does. No grid to fill the screen, and no button in the refusal.
      await page.goto(`${grid.path}?role=${role}`);
      await expect(page.locator('[data-slot="page-state"][data-kind="forbidden"]')).toBeVisible();
      await expect(buttonsNamed(page, grid.head!.words)).toHaveCount(0);
      // Red: the button of the screen shown to a role that may not use it.
      await suaTrang(
        page.locator('[data-slot="page-state"]'),
        (el, words) => {
          const button = document.createElement("a");
          button.href = "/inventory";
          button.textContent = words;
          el.append(button);
        },
        grid.head!.words,
      );
      await expect(buttonsNamed(page, grid.head!.words)).toHaveCount(1);
      continue;
    }
    await openGrid(page, `${grid.path}?role=${role}`, 1440);
    await expect(buttonsNamed(page, grid.head!.words)).toHaveCount(0);
    await enterFullScreen(page);
    await expect(buttonsNamed(page, grid.head!.words)).toHaveCount(0);
    expect(displayOf(await readLine(page))).toBeDefined();
  }
});

test("AC-6 · red: a main button that is gone, doubled, or stands after the display group", async ({
  page,
}) => {
  const grid = gridAt("/sent");
  await openGrid(page, "/sent?role=BuyerAgent", 1440);
  await enterFullScreen(page);
  expect(await fullScreenProblems(page, grid, 1440)).toEqual([]);
  const words = grid.head!.words;
  const head = page.locator('[data-slot="region-toolbar"] a', { hasText: words });
  await suaTrang(head, (el) => {
    el.closest('[data-slot="region-toolbar"]')!.append(el);
  });
  expect(await fullScreenProblems(page, grid, 1440)).toContainEqual(
    expect.stringMatching(/^\/sent: order is display-menu, full-screen-toggle, «.+», wanted «/),
  );
  await suaTrang(head, (el) => el.after(el.cloneNode(true)));
  expect(await fullScreenProblems(page, grid, 1440)).toEqual(["two head actions in full screen"]);
  await suaTrang(
    page,
    (name) => {
      for (const el of document.querySelectorAll('[data-slot="region-toolbar"] a'))
        if (el.textContent === name) (el as HTMLElement).style.display = "none";
    },
    words,
  );
  expect(await fullScreenProblems(page, grid, 1440)).toEqual([
    "/sent: no head action in full screen",
  ]);
});
