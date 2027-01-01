// Record nap-tep-khoa-khi-dang-ghi, eval E7 (AC-7): the import screen on this lane's Postgres. The browser keeps back the
// request that writes a batch, or the undo, while every step of the bar is pressed; then the tables are read as their owner:
// one import, every row written once, or all of them taken away. A file left half written is loaded over and loaded again.
//   DB_LANE=d DB_PORT=5571 npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-khoa-khi-dang-ghi.spec.ts
import { expect, test, type Page, type TestInfo } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";
import { IMPORT_COPY as C, STEP_WORDS } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";

import { closeOwner, makeWorld, rows, signedIn, type World } from "./them-can-san";

/** What the eye reads there; the same words stand once more for a screen reader, outside the foot. */
const inFoot = (page: Page) => page.locator('[data-slot="frame-panel-footer"]');

test.afterAll(closeOwner);

const PRICE = "5,2 tỷ";
/** Three batches of 200 rows. */
const ROWS = 450;
const WRITING = "the step moved while rows were being written";
const UNDOING = "the step moved while the import was being undone";
const TWICE = "the import was opened twice";
const BATCHES = "**/api/v1/imports/*/batches";

const onComputer = (info: TestInfo) =>
  test.skip(
    !["1024", "1440"].includes(info.project.name),
    "1024 and 1440: narrower, the screen says to use a computer",
  );

/** Codes nobody else has: `count` rows of a file whose units the company does not know yet. */
function codes(world: World, letter: string, count: number): string[] {
  const mark = world.stamp
    .replaceAll(/[^a-z0-9]/gi, "")
    .slice(-8)
    .toUpperCase();
  return Array.from({ length: count }, (_, i) => `${letter}${mark}-${i + 1}`);
}

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const at = (page: Page) => page.getByRole("tab", { selected: true });
/** The button came up just now: a press meant for it comes after the time to read it. */
async function pressMeant(page: Page, name: string | RegExp): Promise<void> {
  await expect(button(page, name)).toBeVisible();
  await page.waitForTimeout(OWN_PRESS_MS + 100);
  await button(page, name).click();
}

/** Chooses the file and goes on to the preview. */
async function toPreview(page: Page, name: string, list: readonly string[]): Promise<void> {
  const csv = [`${label("Unit")},${label("ListPrice")}`, ...list.map((c) => `${c},"${PRICE}"`)];
  await page.getByLabel(C.drop).setInputFiles({
    name,
    mimeType: "text/csv",
    buffer: Buffer.from(csv.join("\n")),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible();
  for (const step of STEP_WORDS.slice(1, 4)) {
    await button(page, new RegExp(`^${C.next}`)).click();
    await expect(at(page)).toContainText(step);
  }
}

/** Presses every step, by the mouse and by Enter, and wants the screen where it was. */
async function pressEveryStep(page: Page, step: number, message: string): Promise<void> {
  for (const tab of await page.getByRole("tab").all()) {
    // `force`: a person can press a step that is drawn off, whatever it does.
    await tab.click({ force: true });
    await tab.dispatchEvent("keydown", { key: "Enter", bubbles: true });
  }
  await expect(at(page), message).toContainText(STEP_WORDS[step - 1]!);
  await expect(page.getByLabel(C.drop), message).toHaveCount(0);
}

/** Keeps the first request that `which` picks until the gate is opened. */
async function gate(page: Page, url: string, which: (batchNo?: number) => boolean) {
  let open = () => {};
  let reached = () => {};
  const opened = new Promise<void>((done) => (open = done));
  const asked = new Promise<void>((done) => (reached = done));
  await page.route(url, async (route) => {
    const { batchNo } = (route.request().postDataJSON() ?? {}) as { batchNo?: number };
    if (which(batchNo)) {
      reached();
      await opened;
    }
    await route.continue();
  });
  return { open: () => open(), asked };
}

interface Run {
  id: string;
  status: string;
  created: number;
  batches: number[];
}
const runs = (world: World, file: string) =>
  rows<Run>(
    `select id, status, created_count as created, batches_done as batches
       from import_runs where company_id = $1 and file_name = $2 order by created_at`,
    [world.companyId, file],
  );
/** The open listings on the units of these codes: how many there are, and on how many units. */
async function openOn(world: World, list: readonly string[]) {
  const [found] = await rows<{ listings: number; units: number }>(
    `select count(*)::int as listings, count(distinct p.id)::int as units
       from listing_pending_units l join company_pending_units p on p.id = l.pending_unit_id
      where l.company_id = $1 and l.open and p.raw_code = any($2)`,
    [world.companyId, list],
  );
  return found!;
}

async function start(browser: Parameters<typeof signedIn>[0], info: TestInfo, tag: string) {
  const world = await makeWorld(info, tag, ["ListAgent"]);
  const { context, page } = await signedIn(browser, info, world, "ListAgent");
  await page.goto("/nhap-tep");
  await waitReady(page);
  return { world, context, page };
}

test("every step pressed while the first batch waits, then while the undo waits: one import, each unit once, all taken away", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  onComputer(info);
  const { world, context, page } = await start(browser, info, "kg");
  const list = codes(world, "K", ROWS);
  await toPreview(page, "a.csv", list);

  const first = await gate(page, BATCHES, (n) => n === 0);
  await pressMeant(page, C.apply(ROWS, 0));
  await first.asked;
  await expect(inFoot(page).getByText(C.writingHolds)).toBeVisible();
  await pressEveryStep(page, 4, WRITING);
  first.open();
  await expect(page.getByText(C.done(ROWS))).toBeVisible({ timeout: 90_000 });
  const written = await runs(world, "a.csv");
  expect(written, TWICE).toHaveLength(1);
  expect(written[0]).toMatchObject({ status: "done", created: ROWS });
  expect(written[0]!.batches.toSorted((a, b) => a - b)).toEqual([0, 1, 2]);
  expect(await openOn(world, list)).toEqual({ listings: ROWS, units: ROWS });

  const undo = await gate(page, "**/api/v1/imports/*/undo", () => true);
  await pressMeant(page, C.undo);
  await undo.asked;
  await expect(inFoot(page).getByText(C.undoingHolds)).toBeVisible();
  await pressEveryStep(page, 5, UNDOING);
  undo.open();
  await expect(page.getByText(C.undone)).toBeVisible({ timeout: 90_000 });
  await expect(at(page)).toContainText(STEP_WORDS[0]!);
  expect((await runs(world, "a.csv")).map((r) => r.status)).toEqual(["undone"]);
  expect(await openOn(world, list)).toEqual({ listings: 0, units: 0 });
  await context.close();
});

test("a batch that fails is written again on the import that was opened", async ({
  browser,
}, info) => {
  test.setTimeout(240_000);
  onComputer(info);
  const { world, context, page } = await start(browser, info, "kd");
  const list = codes(world, "D", ROWS);
  await toPreview(page, "a.csv", list);
  // Asked of the screen too: the server refuses a second opening once the numbers of the preview no longer hold.
  let opened = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/v1/imports")
      opened += 1;
  });
  let isBroken = true;
  await page.route(BATCHES, (route) => {
    const { batchNo } = route.request().postDataJSON() as { batchNo: number };
    return isBroken && batchNo === 1
      ? route.fulfill({ status: 500, json: { error: "server-error" } })
      : route.continue();
  });
  await pressMeant(page, C.apply(ROWS, 0));
  // The button that goes on, by whichever name: one that forgot the import offers the whole file again.
  const goesOn = new RegExp(`^(${C.retry}|Áp .*)$`);
  await expect(button(page, goesOn)).toBeEnabled({ timeout: 60_000 });
  await pressEveryStep(page, 4, "a half-written import was left without a word");
  isBroken = false;
  await pressMeant(page, goesOn);
  await expect(page.locator('[data-state="xong"], [data-state^="banner-"]')).toBeVisible({
    timeout: 90_000,
  });
  expect(opened, TWICE).toBe(1);
  expect(await runs(world, "a.csv"), TWICE).toHaveLength(1);
  await expect(page.getByText(C.done(ROWS))).toBeVisible();
  expect(await openOn(world, list)).toEqual({ listings: ROWS, units: ROWS });
  await context.close();
});

test("file A left half way, the page loaded again: B is written whole, A keeps its rows, and A again adds no second listing", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  onComputer(info);
  const { world, context, page } = await start(browser, info, "kt");
  const [a, b] = [codes(world, "A", ROWS), codes(world, "B", 250)];
  await toPreview(page, "a.csv", a);
  await page.route(BATCHES, (route) => {
    const { batchNo } = route.request().postDataJSON() as { batchNo: number };
    return batchNo === 1 ? route.abort("internetdisconnected") : route.continue();
  });
  await pressMeant(page, C.apply(ROWS, 0));
  await expect(page.getByText(C.stoppedHolds)).toBeVisible({ timeout: 60_000 });
  await page.unroute(BATCHES);
  expect(await openOn(world, a)).toEqual({ listings: 200, units: 200 });

  // What the sentence tells the person to do.
  await page.reload();
  await waitReady(page);
  await toPreview(page, "b.csv", b);
  await pressMeant(page, C.apply(b.length, 0));
  await expect(page.getByText(C.done(b.length))).toBeVisible({ timeout: 90_000 });
  expect(await openOn(world, b)).toEqual({ listings: b.length, units: b.length });
  expect(await openOn(world, a), "the rows of A that were written are gone").toEqual({
    listings: 200,
    units: 200,
  });

  await page.reload();
  await waitReady(page);
  await toPreview(page, "a.csv", a);
  await pressMeant(page, /^Áp /);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 90_000 });
  const again = await openOn(world, a);
  expect(again.listings, "a unit with an open listing got a second one").toBe(again.units);
  expect(again.units).toBe(ROWS);
  await context.close();
});
