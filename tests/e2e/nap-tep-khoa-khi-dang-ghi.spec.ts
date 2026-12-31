// Record nap-tep-khoa-khi-dang-ghi, evals E10 (AC-8) and the pictures of E8, on the real import screen of
// /proto/nap-tep-chon-tep-ro with the API answered here: where «Tiếp», «Áp» and «Hoàn tác» stand, and that the second press
// of a double one, a press on a button that came up just now, and Enter held down write nothing and undo nothing.
//   KHOA_ANH=<folder> keeps the pictures.
import { join } from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";
import { markTable, type Choices } from "../../src/modules/imports";
import { IMPORT_COPY as C, STEP_WORDS } from "../../src/modules/imports/ui/copy";

import { pacedMouse } from "./hai-cu";
import { chupAnh, themKieu } from "./sua-trang";

/** What the eye reads there; the same words stand once more for a screen reader, outside the foot. */
const inFoot = (page: Page) => page.locator('[data-slot="frame-panel-footer"]');

const WROTE = "a second press wrote the file";
const UNDID = "a second press undid the import";
/** 768 is the narrowest the screen is drawn at; it has no project of its own and runs in that of 1024. */
const WIDTHS = [
  { width: 768, project: "1024" },
  { width: 1024, project: "1024" },
  { width: 1440, project: "1440" },
];
const ROWS = 3;
/** The time a double click leaves between its two, fast and slow. */
const GAPS = [80, 157];
const MEANT = OWN_PRESS_MS + 100;
const MOVED = "the main button moved as the words came";
/** The case itself went wrong: its press came after the time a new button is held, and says nothing of the screen. */
const LATE = "the press of the test came too late to measure anything";
const UNHEARD = "the test did not hear each of its own presses";
const ELSEWHERE = "the press of the test did not fall on the button it was meant for";

interface Server {
  opened: number;
  undone: number;
  /** How long the server takes to write or to undo. */
  delay: number;
  /** Set, a write waits for it instead. */
  gate: Promise<void> | null;
  fails: boolean;
}

async function open(page: Page, width: number, rows = ROWS): Promise<Server> {
  await page.setViewportSize({ width, height: 900 });
  const server: Server = { opened: 0, undone: 0, delay: 0, gate: null, fails: false };
  const takes = () => server.gate ?? new Promise<void>((done) => setTimeout(done, server.delay));
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = request.url();
    if (request.method() === "GET") return route.fulfill({ json: [] });
    const body = request.postDataJSON() as {
      headers: string[];
      rows: string[][];
      choices: Choices;
    };
    if (url.endsWith("/imports/preview"))
      return route.fulfill({
        json: markTable(
          body,
          {
            layer: { labels: [], fields: [], aliases: [], templates: [] },
            today: "2026-12-26",
            units: new Map(),
            listed: new Set(),
          },
          body.choices,
        ),
      });
    if (url.endsWith("/suggest")) return route.fulfill({ json: { suggestions: [] } });
    if (url.endsWith("/undo")) {
      server.undone += 1;
      await takes();
      return route.fulfill({ json: { keptCodes: [] } });
    }
    if (url.endsWith("/batches")) {
      await takes();
      return server.fails
        ? route.fulfill({ status: 500, json: { error: "server-error" } })
        : route.fulfill({ json: { created: body.rows.length, learned: [], leftOut: [] } });
    }
    server.opened += 1;
    return route.fulfill({ status: 201, json: { id: "run-1" } });
  });
  await page.goto("/proto/nap-tep-chon-tep-ro?role=ListAgent");
  await expect(page.locator('[data-slot="file-pick"][data-state="chua-chon"]')).toBeVisible();
  const csv = [
    `${label("Unit")},${label("ListPrice")}`,
    ...Array.from({ length: rows }, (_, i) => `LK1-${i + 1},5 tỷ`),
  ];
  await page.getByLabel(C.drop).setInputFiles({
    name: "bang-hang.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv.join("\n")),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible();
  for (const step of [2, 3]) {
    await next(page).click();
    await at(page, step);
  }
  return server;
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
const apply = (page: Page) => page.getByRole("button", { name: /^Áp / });
const writing = (page: Page) => page.getByRole("button", { name: C.writing });
const undo = (page: Page) => page.getByRole("button", { name: C.undo });
const at = (page: Page, step: number) =>
  expect(page.getByRole("tab", { selected: true })).toContainText(STEP_WORDS[step - 1]!);

type Spot = { x: number; y: number };
/** Near the right end of the button, where the four main buttons lie over each other: they stand at the right of the footer. */
async function spotOf(button: Locator): Promise<Spot> {
  await button.scrollIntoViewIfNeeded();
  const box = (await button.boundingBox())!;
  return { x: Math.round(box.x + box.width - 20), y: Math.round(box.y + box.height / 2) };
}
const click = (page: Page, { x, y }: Spot) => page.mouse.click(x, y);
const covers = (page: Page, { x, y }: Spot) =>
  page.evaluate(
    ([px, py]) => document.elementFromPoint(px!, py!)?.closest("button")?.textContent ?? "",
    [x, y],
  );
type Heard = { type: string; at: number; on: string };
/** Keeps when each press went down, and each click the browser made, by the clock of the page, and on which button. */
const watchPresses = (page: Page) =>
  page.evaluate(() => {
    const seen: Heard[] = [];
    Object.assign(window, { pressesSeen: seen });
    for (const type of ["pointerdown", "click"])
      window.addEventListener(
        type,
        (e) => {
          const on = (e.target as Element).closest("button")?.textContent ?? "";
          seen.push({ type, at: e.timeStamp, on });
        },
        true,
      );
  });
const heard = async (page: Page, type: "pointerdown" | "click") =>
  (await page.evaluate(() => (window as unknown as { pressesSeen: Heard[] }).pressesSeen)).filter(
    (e) => e.type === type,
  );
/**
 * When «Hoàn tác» came up, by the clock of the page, looked for at every frame. `toBeVisible` looks less and less often: after
 * a server that took 2 s it saw the button 350 ms late, and the press meant for 300 ms went down at 690 (31/12).
 */
const undoCameUp = async (page: Page) =>
  (
    await page.waitForFunction(
      (words) =>
        [...document.querySelectorAll("button")].some((b) => b.textContent === words) &&
        performance.now(),
      C.undo,
      { polling: "raf" },
    )
  ).jsonValue() as Promise<number>;
/**
 * Every step as tall as the others, so the main buttons come up at one place, under the finger that pressed the one before.
 * A short file moves the foot of the screen from step to step and a second press falls beside it; a low window or a long step
 * does not. Without this the presses below would hit nothing and prove nothing.
 */
const lineUp = (page: Page) =>
  themKieu(page, { content: '[role="tabpanel"] { height: 420px !important; overflow: auto; }' });
/** To the preview, by a press of its own, with the time to read it over. */
async function toPreview(page: Page): Promise<void> {
  await next(page).click();
  await at(page, 4);
  await page.waitForTimeout(MEANT);
}

for (const { width, project } of WIDTHS)
  test.describe(`nap-tep-khoa-khi-dang-ghi (E10) at ${width}`, () => {
    // eslint-disable-next-line no-empty-pattern -- Playwright reads the fixtures from an object pattern
    test.beforeEach(({}, info) =>
      test.skip(info.project.name !== project, `runs in the project ${project}`),
    );

    test("where the buttons stand", async ({ page }) => {
      await open(page, width);
      const first = await spotOf(next(page));
      await toPreview(page);
      const second = await covers(page, first);
      const spot = await spotOf(apply(page));
      await click(page, spot);
      await at(page, 5);
      const third = await covers(page, spot);
      console.log(
        `${width}: «Tiếp» at ${first.x},${first.y}, then «${second}» there; «Áp» at ${spot.x},${spot.y}, then «${third}» there`,
      );
    });

    test("lined up, each main button comes up where the one before was pressed", async ({
      page,
    }) => {
      await open(page, width);
      await lineUp(page);
      const spot = await spotOf(next(page));
      await toPreview(page);
      expect(await covers(page, spot), "«Áp» is not under the finger").toMatch(/^Áp /);
      await click(page, spot);
      await at(page, 5);
      expect(await covers(page, spot), "«Hoàn tác» is not under the finger").toBe(C.undo);
    });

    test("the button stays where it was as the words come beside it", async ({ page }) => {
      const server = await open(page, width);
      const isWhere = async (button: Locator, was: Spot) => {
        const is = await spotOf(button);
        expect([Math.abs(is.x - was.x) <= 1, Math.abs(is.y - was.y) <= 1], MOVED).toEqual([
          true,
          true,
        ]);
      };
      const held = () => {
        let letGo = () => {};
        server.gate = new Promise((done) => (letGo = done));
        return () => letGo();
      };
      await toPreview(page);
      const written = held();
      const spot = await spotOf(apply(page));
      await click(page, spot);
      await expect(inFoot(page).getByText(C.writingHolds)).toBeVisible();
      await isWhere(writing(page), spot);
      written();
      await at(page, 5);
      await page.waitForTimeout(MEANT);
      const undone = held();
      const last = await spotOf(undo(page));
      await click(page, last);
      await expect(inFoot(page).getByText(C.undoingHolds)).toBeVisible();
      await isWhere(page.getByRole("button", { name: C.undoing }), last);
      undone();
      await at(page, 1);
    });

    for (const gap of GAPS) {
      test(`two presses ${gap} ms apart on «Tiếp» stop at the preview`, async ({ page }) => {
        const server = await open(page, width);
        await lineUp(page);
        const spot = await spotOf(next(page));
        await click(page, spot);
        await page.waitForTimeout(gap);
        await click(page, spot);
        await at(page, 4);
        await page.waitForTimeout(MEANT);
        expect(server.opened, WROTE).toBe(0);
        await click(page, await spotOf(apply(page)));
        await at(page, 5);
      });

      for (const delay of [0, 80, 2000])
        test(`two presses ${gap} ms apart on «Áp», answered after ${delay} ms, leave the import`, async ({
          page,
        }) => {
          const server = await open(page, width);
          await lineUp(page);
          await toPreview(page);
          server.delay = delay;
          const spot = await spotOf(apply(page));
          await watchPresses(page);
          await click(page, spot);
          await page.waitForTimeout(gap);
          await click(page, spot);
          await at(page, 5);
          const downs = await heard(page, "pointerdown");
          expect(downs, UNHEARD).toHaveLength(2);
          // A slow server leaves the button that is turned off there: this one says that it takes no press. The locks of
          // «Hoàn tác» are measured below, where the second press waits for it.
          if (delay === 2000) expect(downs[1]!.on, ELSEWHERE).toContain(C.writing);
          else console.log(`${width}: the second press fell on «${downs[1]!.on}»`);
          await page.waitForTimeout(MEANT);
          expect(server.undone, UNDID).toBe(0);
          expect(server.opened).toBe(1);
          server.delay = 0;
          await undo(page).click();
          await expect(page.getByText(C.undone)).toBeVisible();
        });
    }

    test("two presses on «Áp», the second as soon as «Hoàn tác» stands there, leave the import", async ({
      page,
    }) => {
      const server = await open(page, width);
      await lineUp(page);
      await toPreview(page);
      const spot = await spotOf(apply(page));
      await watchPresses(page);
      const press = await pacedMouse(page);
      await press(spot);
      await undoCameUp(page);
      await press(spot, 157);
      const downs = await heard(page, "pointerdown");
      expect(downs, UNHEARD).toHaveLength(2);
      expect(downs[1]!.on, ELSEWHERE).toBe(C.undo);
      await page.waitForTimeout(MEANT);
      expect(server.undone, UNDID).toBe(0);
      await at(page, 5);
    });

    // Tried on Chromium, 31/12/2026: a finger that goes down on one button and up on the one that took its place presses
    // the new one, and a mouse presses nothing. With a mouse alone this case stayed green whatever the screen did, so the
    // finger is what measures the lock; the mouse below shows only that the browser still tells the two apart.
    test("a finger that goes down before «Hoàn tác» is there and up after it", async ({ page }) => {
      const server = await open(page, width);
      await lineUp(page);
      await toPreview(page);
      let letGo = () => {};
      server.gate = new Promise((done) => (letGo = done));
      const spot = await spotOf(apply(page));
      await click(page, spot);
      await expect(writing(page)).toBeVisible();
      await page.waitForTimeout(2000);
      await watchPresses(page);
      const cdp = await page.context().newCDPSession(page);
      const touch = "Input.dispatchTouchEvent";
      await cdp.send(touch, { type: "touchStart", touchPoints: [spot] });
      letGo();
      const cameUp = await undoCameUp(page);
      await page.waitForTimeout(100);
      await cdp.send(touch, { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(MEANT);
      const downs = await heard(page, "pointerdown");
      const clicks = await heard(page, "click");
      expect(downs, UNHEARD).toHaveLength(1);
      expect(downs[0]!.on, ELSEWHERE).toContain(C.writing);
      expect(clicks, "the browser made no click of this tap").toHaveLength(1);
      expect(clicks[0]!.on, ELSEWHERE).toBe(C.undo);
      const after = Math.round(clicks[0]!.at - cameUp);
      console.log(`${width}: the finger was let go ${after} ms after «Hoàn tác» came up`);
      expect(after, LATE).toBeLessThan(OWN_PRESS_MS - 100);
      expect(server.undone, UNDID).toBe(0);
    });

    test("a mouse that goes down before «Hoàn tác» is there and up after it presses nothing", async ({
      page,
    }) => {
      const server = await open(page, width);
      await lineUp(page);
      await toPreview(page);
      let letGo = () => {};
      server.gate = new Promise((done) => (letGo = done));
      const spot = await spotOf(apply(page));
      await click(page, spot);
      await expect(writing(page)).toBeVisible();
      await page.waitForTimeout(OWN_PRESS_MS + 100);
      await watchPresses(page);
      await page.mouse.move(spot.x, spot.y);
      await page.mouse.down();
      letGo();
      await undoCameUp(page);
      await page.mouse.up();
      await page.waitForTimeout(MEANT);
      expect(await heard(page, "pointerdown"), UNHEARD).toHaveLength(1);
      expect(await heard(page, "click"), "the browser made a click of this press").toHaveLength(0);
      expect(server.undone, UNDID).toBe(0);
    });

    test("a press 300 ms after «Hoàn tác» came up, the server having taken 2 s", async ({
      page,
    }) => {
      const server = await open(page, width);
      await lineUp(page);
      await toPreview(page);
      server.delay = 2000;
      await watchPresses(page);
      // Lined up, «Hoàn tác» comes up at the very place: nothing is left to look for once it is there.
      const spot = await spotOf(apply(page));
      await click(page, spot);
      const cameUp = await undoCameUp(page);
      await page.waitForTimeout(250);
      await click(page, spot);
      const downs = await heard(page, "pointerdown");
      expect(downs, UNHEARD).toHaveLength(2);
      const after = Math.round(downs[1]!.at - cameUp);
      console.log(`${width}: «Hoàn tác» up at ${Math.round(cameUp)} ms, pressed ${after} ms later`);
      expect(after, LATE).toBeLessThan(OWN_PRESS_MS - 100);
      await page.waitForTimeout(MEANT);
      expect(server.undone, UNDID).toBe(0);
      expect(await covers(page, spot), "«Hoàn tác» is not under the finger").toBe(C.undo);
    });

    test("whoever presses on and on at one place does not undo in the end", async ({ page }) => {
      const server = await open(page, width);
      await lineUp(page);
      await toPreview(page);
      let letGo = () => {};
      server.gate = new Promise((done) => (letGo = done));
      const spot = await spotOf(apply(page));
      await watchPresses(page);
      for (let i = 0; i < 4; i += 1) {
        await click(page, spot);
        await page.waitForTimeout(300);
      }
      letGo();
      await undoCameUp(page);
      // The last ones come later than a button that came up is held: what holds them is the chain of presses.
      for (let i = 0; i < 4; i += 1) {
        await click(page, spot);
        await page.waitForTimeout(300);
      }
      const downs = (await heard(page, "pointerdown")).map((e) => e.at);
      expect(downs, UNHEARD).toHaveLength(8);
      const longest = Math.max(...downs.slice(1).map((down, i) => down - downs[i]!));
      console.log(`${width}: eight presses, at most ${Math.round(longest)} ms apart`);
      expect(longest, LATE).toBeLessThan(OWN_PRESS_MS);
      expect(server.undone, UNDID).toBe(0);
      await at(page, 5);
    });

    test("Enter held down goes one step, writes once and undoes nothing", async ({ page }) => {
      const server = await open(page, width);
      await lineUp(page);
      /** Playwright marks each `down` after the first as a repeat, as a key that is held sends them. */
      const hold = async (ms: number) => {
        for (let i = 0; i < ms / 50; i += 1) {
          await page.keyboard.down("Enter");
          await page.waitForTimeout(50);
        }
        await page.keyboard.up("Enter");
      };
      await next(page).focus();
      await hold(1500);
      await at(page, 4);
      expect(server.opened, WROTE).toBe(0);
      server.delay = 500;
      await apply(page).focus();
      await hold(2000);
      await at(page, 5);
      expect(server.opened).toBe(1);
      expect(server.undone, UNDID).toBe(0);
    });
  });

test("pictures for E8: writing, stopped half way, undoing", async ({ page }, info) => {
  const folder = process.env["KHOA_ANH"];
  test.skip(!folder, "KHOA_ANH names no folder");
  test.skip(!["1024", "1440"].includes(info.project.name), "the screen is for a computer");
  test.setTimeout(90_000);
  const width = info.project.name === "1440" ? 1440 : 768;
  const server = await open(page, width, 450);
  // From the top of the page: scrolled, the bar with the search is drawn over the middle of a long picture.
  const shot = async (name: string) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    // Off the button that was pressed, or its colour under the mouse is in some of the pictures.
    await page.mouse.move(0, 0);
    await chupAnh(page, { path: join(folder!, `e8-${name}-${width}.png`), fullPage: true });
  };
  /** The page is no wider than its window, and the main button stands where it stood. */
  const isSound = async () =>
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
      "the page is wider than its window",
    ).toBeLessThanOrEqual(0);
  await toPreview(page);
  const before = await spotOf(apply(page));
  let letGo = () => {};
  server.gate = new Promise((done) => (letGo = done));
  await click(page, before);
  await expect(inFoot(page).getByText(C.writingHolds)).toBeVisible();
  await isSound();
  const during = await spotOf(writing(page));
  expect(Math.abs(during.x - before.x), "the main button moved").toBeLessThanOrEqual(1);
  await shot("dang-ghi");
  server.fails = true;
  letGo();
  await expect(page.getByText(C.stoppedHolds)).toBeVisible();
  await isSound();
  await shot("ghi-do");
  server.fails = false;
  server.gate = null;
  await page.waitForTimeout(MEANT);
  await page.getByRole("button", { name: C.retry }).click();
  await at(page, 5);
  await page.waitForTimeout(MEANT);
  server.gate = new Promise((done) => (letGo = done));
  await undo(page).click();
  await expect(inFoot(page).getByText(C.undoingHolds)).toBeVisible();
  await isSound();
  await shot("dang-hoan-tac");
  letGo();
  await expect(page.getByText(C.undone)).toBeVisible();
});
