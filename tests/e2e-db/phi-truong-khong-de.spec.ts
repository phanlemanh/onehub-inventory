// Two admins save the fees, or one custom field, from what each saw (phi-va-truong-rieng-khong-de-len-nhau, AC-6; E7 and
// the pictures of E10), on this lane's Postgres:
//   DB_LANE=a2 DB_PORT=5584 npx playwright test -c playwright.db.config.ts tests/e2e-db/phi-truong-khong-de.spec.ts
// Q works on the screen; P, in a browser of their own, saves through the same API their screen uses. Every case makes its
// own company. What is in force is read from Postgres, never from the screen.
//   fees              — P adds an item: the note, what Q typed stays, a second press at the same place chooses nothing, a
//                       second «Lưu» is refused again, «Dùng bản mới»;
//                       «Giữ bản của tôi» when P added, when P saved once more, when P took out an item Q still holds,
//                       and when P took out the broker fee.
//   many fees         — six items, «Lưu» pressed at the foot of the screen: the note, its two buttons and «Lưu» all stand
//                       clear of the bottom bar.
//   hurried           — «Lưu» tapped again and again, and Enter held on it, from five heights of the screen: neither
//                       button of the note is chosen, nothing is written.
//   field             — the same in the dialog «Sửa» of a custom field.
//   long list         — thirty options, the most a list may hold: the note, its two buttons and «Lưu» all stay on the
//                       screen, at 360×640 too.
//   pictures for E10  — only with KHONG_DE_ANH=1: both notes at 360 and 1440, light and dark, into the record.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { feeVersionSeen, type FeeScheduleView } from "../../src/modules/company-config/fee-types";
import type { CompanyLayer } from "../../src/modules/company-config/layer-types";
import { CONFLICT_COPY, LAYER_COPY } from "../../src/modules/company-config/ui/copy";
import { chupAnh, pageReady, suaTrang } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { pressAnswer } from "../e2e/dung-yen";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const FEES = "/api/v1/company/fee-schedule";
const LAYER = "/api/v1/company-layer";
const EXTRA = "Phí hồ sơ";

async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

let contexts: BrowserContext[] = [];
test.afterEach(async () => {
  for (const c of contexts) await c.close().catch(() => {});
  contexts = [];
});

interface Two {
  company: string;
  /** The name of the one who saves first, as the note says it. */
  first: string;
  p: Page;
  q: Page;
}

/** A company with two admins, each signed in in a browser of their own. */
async function two(browser: Browser, info: TestInfo, tag: string): Promise<Two> {
  const key = `${tag}-${info.project.name}-${info.retry}-${RUN}`;
  const company = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử ${key}]`,
    ])
  )[0]!.id;
  const page = async (who: "P" | "Q") => {
    const email = `khong-de-${who.toLowerCase()}-${key}@example.test`;
    const user = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, `[Tên] ${who}`],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{CompanyAdmin}')",
      [company, user, `[Tên] ${who}`],
    );
    const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
    const context = await browser.newContext({ viewport });
    contexts.push(context);
    const it = await context.newPage();
    await signInWithCode(it, email);
    return it;
  };
  return { company, first: "[Tên] P", p: await page("P"), q: await page("Q") };
}

/** The pointer leaves the page first: a filled button under it shows its hover colour, which is not what is read here. */
async function axeClean(page: Page, where: string) {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(
      violations.map(
        (v) => `${where} ${colorScheme} ${v.id} ${v.nodes.map((n) => n.target.join(" "))}`,
      ),
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const note = (page: Page) => page.locator('[data-slot="conflict-note"]');
const button = (page: Page, name: string) => note(page).getByRole("button", { name, exact: true });

/** Longer than the note leaves its buttons alone after it opens, or after a press it did not take. */
const SETTLED = 700;
/** Chooses as a person does who has read the note first. */
async function choose(page: Page, name: string) {
  await pressAnswer(button(page, name));
}

/** Presses what sends the save and gives the status the server answered. */
async function answer(page: Page, method: string, part: string, press: () => Promise<void>) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === method && r.url().includes(part)),
    press(),
  ]);
  // One that fell over wrote nothing either: it must not pass for a save that was refused, or for one that kept nothing.
  if (res.status() >= 500) throw new Error(`the product fell over: ${res.status()}`);
  return res.status();
}

/**
 * Saves, is refused, and presses twice more at the very same place, at once as a hurried hand does and again a moment
 * later: the note has moved the screen meanwhile, and neither of its two buttons may have come under the finger.
 */
async function refusedThenPressedAgain(page: Page, save: Locator, press: () => Promise<number>) {
  await save.scrollIntoViewIfNeeded();
  const box = (await save.boundingBox())!;
  expect(await press()).toBe(409);
  await expect(note(page), "không nói người khác vừa sửa").toBeVisible();
  for (const wait of [SETTLED, 500]) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(wait);
  }
  await expect(note(page), "chạm lại đúng chỗ cũ đã chọn thay người").toBeVisible();
}

// ---- fees -------------------------------------------------------------------------------------------------------------

type Item = { code: string; name?: string; rateBasisPoints: number };
/** The schedule in force, from Postgres: each item's name (its code when it carries none) and rate. */
async function inForce(company: string): Promise<Record<string, number>> {
  const rows = await owner<{ items: Item[] }>(
    "select items from company_fee_schedule_versions where company_id = $1 order by valid_from desc nulls last, id desc limit 1",
    [company],
  );
  return Object.fromEntries(
    (rows[0]?.items ?? []).map((i) => [i.name ?? i.code, i.rateBasisPoints]),
  );
}
type Draft = { code?: string; name?: string; rateBasisPoints: number; included: boolean };
/** P saves the schedule in force with one change. */
async function pSaves(p: Page, change: (items: Draft[]) => Draft[]) {
  const now = (await (await p.request.get(FEES)).json()) as FeeScheduleView;
  const items = now.items.map(({ code, kind, name, rateBasisPoints, included }) => ({
    code,
    ...(kind === "Own" ? { name } : {}),
    rateBasisPoints,
    included,
  }));
  const res = await p.request.put(FEES, {
    data: { items: change(items), seenVersion: feeVersionSeen(now) },
  });
  expect(res.status(), await res.text()).toBe(200);
}
const adds = (name: string) => (items: Draft[]) => [
  ...items,
  { name, rateBasisPoints: 30, included: true },
];
const drops = (name: string) => (items: Draft[]) => items.filter((i) => i.name !== name);

async function openFees(page: Page) {
  await page.goto("/settings/fee-schedule");
  await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
  await pageReady(page);
}
const rate = (page: Page, code: string) =>
  page.locator(`[data-fee="${code}"] [data-slot="fee-rate"]`);
const saveFees = (page: Page) =>
  answer(page, "PUT", FEES, () => page.locator('[data-slot="fee-save"]').click());

test("fees", async ({ browser }, info) => {
  test.setTimeout(180_000);
  const { company, first, p, q } = await two(browser, info, "phi");

  await openFees(q);
  await rate(q, "brokerage").fill("1,5");
  await pSaves(p, adds(EXTRA));
  const theirs = await inForce(company);
  expect(theirs).toMatchObject({ [EXTRA]: 30, brokerage: 100 });

  await refusedThenPressedAgain(q, q.locator('[data-slot="fee-save"]'), () => saveFees(q));
  await expect(note(q)).toContainText(
    new RegExp(
      `^${first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} vừa sửa ${label("FeeSchedule")} lúc \\d{2}:\\d{2}\\. Nếu giữ bản`,
    ),
  );
  await expect(rate(q, "brokerage")).toHaveValue("1,5");
  await axeClean(q, "fees");

  // Nothing chosen: pressing again is refused again.
  const again = await saveFees(q);
  expect(await inForce(company), "lưu lại lần hai đã đè").toEqual(theirs);
  expect(again).toBe(409);
  await expect(note(q)).toBeVisible();

  // Theirs: what P added is there, and Q's change goes on top of it.
  await choose(q, CONFLICT_COPY.useTheirs);
  await expect(note(q)).toHaveCount(0);
  await expect(q.locator('[data-slot="fee-frame"]').getByText(EXTRA)).toBeVisible();
  await expect(rate(q, "brokerage")).toHaveValue("1");
  await rate(q, "brokerage").fill("1,5");
  expect(await saveFees(q)).toBe(200);
  expect(await inForce(company)).toMatchObject({ [EXTRA]: 30, brokerage: 150 });

  // Mine, over an item P added; and P saves once more before Q does.
  await rate(q, "brokerage").fill("2");
  await pSaves(p, adds("Phí công chứng"));
  expect(await saveFees(q)).toBe(409);
  await choose(q, CONFLICT_COPY.keepMine);
  await expect(note(q)).toHaveCount(0);
  await expect(rate(q, "brokerage")).toHaveValue("2");
  await pSaves(p, adds("Phí đo vẽ"));
  expect(await saveFees(q)).toBe(409);
  expect(await inForce(company)).toMatchObject({
    "Phí công chứng": 30,
    "Phí đo vẽ": 30,
    brokerage: 150,
  });
  await choose(q, CONFLICT_COPY.keepMine);
  expect(await saveFees(q)).toBe(200);
  expect(await inForce(company)).toEqual({
    pit: 200,
    registration: 50,
    brokerage: 200,
    [EXTRA]: 30,
  });

  // Mine, though P took the item out: it goes in again with Q's name and rate. The broker fee too, and as itself: the
  // call calculator knows it by its code.
  const kept = "giữ bản của tôi mà không lưu được";
  const extra = q.locator('[data-slot="fee-frame"] [role="listitem"]').filter({ hasText: EXTRA });
  await extra.locator('[data-slot="fee-rate"]').fill("0,4");
  await pSaves(p, drops(EXTRA));
  expect(await saveFees(q)).toBe(409);
  await choose(q, CONFLICT_COPY.keepMine);
  await saveFees(q);
  expect(await inForce(company), kept).toEqual({
    pit: 200,
    registration: 50,
    brokerage: 200,
    [EXTRA]: 40,
  });

  await rate(q, "brokerage").fill("2,5");
  await pSaves(p, drops(label("BrokerageFee")));
  expect(await saveFees(q)).toBe(409);
  await choose(q, CONFLICT_COPY.keepMine);
  expect(await saveFees(q), kept).toBe(200);
  expect(await inForce(company), "phí môi giới vào lại dưới mã khác").toEqual({
    pit: 200,
    registration: 50,
    brokerage: 250,
    [EXTRA]: 40,
  });
});

// ---- a custom field ---------------------------------------------------------------------------------------------------

const FIELD = "Hướng view";
const LIST = ["Hồ", "Phố"];

async function makeField(p: Page, list: readonly string[] = LIST): Promise<string> {
  const res = await p.request.post(`${LAYER}/fields`, {
    data: { name: FIELD, kind: "single_select", options: list },
  });
  expect(res.status()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}
async function pLists(p: Page, id: string, change: (options: string[]) => string[]) {
  const layer = (await (await p.request.get(LAYER)).json()) as CompanyLayer;
  const seenOptions = layer.fields.find((f) => f.code === id)!.options;
  const res = await p.request.patch(`${LAYER}/fields/${id}`, {
    data: { options: change(seenOptions), seenOptions },
  });
  expect(res.status(), await res.text()).toBe(200);
}
const stored = async (company: string) =>
  (
    await owner<{ options: string[] }>("select options from company_fields where company_id = $1", [
      company,
    ])
  )[0]!.options;
const dialog = (page: Page) => page.locator('[data-slot="field-dialog"]');
const options = (page: Page) => dialog(page).getByLabel(LAYER_COPY.optionsLabel);
const saveField = (page: Page) =>
  answer(page, "PATCH", `${LAYER}/fields/`, () =>
    dialog(page).locator('button[type="submit"]').click(),
  );
async function openField(page: Page, id: string) {
  await page.goto("/settings/fields");
  await expect(page.locator('[data-part="fields"][data-state="ready"]')).toBeVisible();
  await pageReady(page);
  await editField(page, id);
}
async function editField(page: Page, id: string) {
  await page.locator(`[data-row-actions-for="${id}"] [data-slot="row-actions"]`).click();
  await page.getByRole("menuitem", { name: label("Edit"), exact: true }).click();
  await expect(options(page)).toBeVisible();
}

test("field", async ({ browser }, info) => {
  test.setTimeout(180_000);
  const { company, p, q } = await two(browser, info, "truong");
  const id = await makeField(p);

  await openField(q, id);
  await options(q).fill("Hồ\nPhố\nVườn");
  await pLists(p, id, (o) => [...o, "Biển"]);
  await refusedThenPressedAgain(q, dialog(q).locator('button[type="submit"]'), () => saveField(q));
  await expect(note(q)).toContainText(CONFLICT_COPY.options(FIELD));
  await expect(options(q)).toHaveValue("Hồ\nPhố\nVườn");
  await axeClean(q, "field");

  const again = await saveField(q);
  expect(await stored(company), "lưu lại lần hai đã đè").toEqual(["Hồ", "Phố", "Biển"]);
  expect(again).toBe(409);

  await choose(q, CONFLICT_COPY.useTheirs);
  await expect(note(q)).toHaveCount(0);
  await expect(options(q)).toHaveValue("Hồ\nPhố\nBiển");
  await options(q).fill("Hồ\nPhố\nBiển\nVườn");
  expect(await saveField(q)).toBe(200);
  await expect(dialog(q)).toHaveCount(0);
  expect(await stored(company)).toEqual(["Hồ", "Phố", "Biển", "Vườn"]);

  // Mine, over an option P added; and P saves once more before Q does. The page is not opened again: the dialog starts
  // from the list as it was reloaded after Q's own save.
  await openField(q, id);
  await options(q).fill("Hồ\nPhố");
  await pLists(p, id, (o) => [...o, "Núi"]);
  expect(await saveField(q)).toBe(409);
  await choose(q, CONFLICT_COPY.keepMine);
  await expect(options(q)).toHaveValue("Hồ\nPhố");
  await pLists(p, id, (o) => [...o, "Sông"]);
  expect(await saveField(q)).toBe(409);
  expect(await stored(company)).toEqual(["Hồ", "Phố", "Biển", "Vườn", "Núi", "Sông"]);
  await choose(q, CONFLICT_COPY.keepMine);
  expect(await saveField(q)).toBe(200);
  expect(await stored(company)).toEqual(LIST);

  // Closed without a save after a refusal: the next «Sửa» opens on the field as it is now.
  await openField(q, id);
  await options(q).fill("Hồ");
  await pLists(p, id, (o) => [...o, "Đồi"]);
  expect(await saveField(q)).toBe(409);
  // The refusal is on the screen before the box is left: a box left while its save is on the way closes without asking.
  await expect(note(q)).toBeVisible();
  await q.keyboard.press("Escape");
  const discard = q.locator('[data-slot="discard-changes"]');
  await expect(discard).toBeVisible();
  await pressAnswer(discard.getByRole("button", { name: FRAME_COPY.discard.discard }));
  await expect(dialog(q)).toHaveCount(0);
  // The list is read again now, and a row menu opened before it comes closes when it does (on main too, after any save):
  // wait for what P added to stand in the row, then open the menu.
  await expect(q.locator('[data-part="fields"]')).toContainText("Hồ, Phố, Đồi");
  await editField(q, id);
  await expect(options(q)).toHaveValue("Hồ\nPhố\nĐồi");
});

/** What stands over the middle of each of these, none of them hidden by the bar at the foot of a phone. */
async function hidden(page: Page, parts: Record<string, Locator>): Promise<string[]> {
  const under: string[] = [];
  for (const [name, part] of Object.entries(parts)) {
    const seen = await part.evaluate((el) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      return [top + 2, bottom - 2].every((y) =>
        el.contains(document.elementFromPoint((left + right) / 2, y)),
      );
    });
    if (!seen) under.push(name);
  }
  return under;
}

/** Scrolls no further than a person has to: «Lưu» just above the bar, or at the foot of a wide screen, or `up` higher. */
const standAt = (save: Locator, up: number) =>
  save.evaluate((el, higher) => {
    const bar = document.querySelector('[data-slot="app-shell-bottom-bar"]');
    const foot = bar?.getBoundingClientRect().top || innerHeight;
    const scrolls = (box: Element) =>
      box.scrollHeight > box.clientHeight + 4 &&
      /auto|scroll/.test(getComputedStyle(box).overflowY);
    let box = el.parentElement;
    while (box && !scrolls(box)) box = box.parentElement;
    (box ?? document.scrollingElement!).scrollTop +=
      el.getBoundingClientRect().bottom - (foot - 6 - higher);
  }, up);

test("many fees", async ({ browser }, info) => {
  test.setTimeout(120_000);
  const { p, q } = await two(browser, info, "nhieu");
  for (const name of ["Phí A", "Phí B", "Phí C"]) await pSaves(p, adds(name));
  await openFees(q);
  await rate(q, "brokerage").fill("1,5");
  await pSaves(p, adds(EXTRA));
  const save = q.locator('[data-slot="fee-save"]');
  await standAt(save, 0);
  await refusedThenPressedAgain(q, save, () => saveFees(q));
  const under = await hidden(q, {
    "câu báo": note(q).locator("p"),
    [`«${CONFLICT_COPY.keepMine}»`]: button(q, CONFLICT_COPY.keepMine),
    [`«${CONFLICT_COPY.useTheirs}»`]: button(q, CONFLICT_COPY.useTheirs),
    "«Lưu»": save,
  });
  expect(under, "câu báo khuất dưới thanh dưới").toEqual([]);
  await expect(rate(q, "brokerage")).toHaveValue("1,5");
});

/** How far above the foot of the screen «Lưu» stands: the note scrolls by another length at each. */
const HEIGHTS = [0, 30, 60, 90, 130];

test("hurried", async ({ browser }, info) => {
  test.setTimeout(180_000);
  const { company, p, q } = await two(browser, info, "voi");
  for (const name of ["Phí A", "Phí B", "Phí C"]) await pSaves(p, adds(name));
  await openFees(q);
  const save = q.locator('[data-slot="fee-save"]');
  const choices = [CONFLICT_COPY.keepMine, CONFLICT_COPY.useTheirs];
  let near = 0;
  for (const hand of ["taps", "taps a little beside", "holds Enter"] as const) {
    for (const [i, up] of HEIGHTS.entries()) {
      await rate(q, "brokerage").fill("1,5");
      await pSaves(p, (items) =>
        items.map((d) =>
          d.name === "Phí A" ? { ...d, rateBasisPoints: d.rateBasisPoints + 10 } : d,
        ),
      );
      const theirs = await inForce(company);
      await standAt(save, up);
      const { x, y, width, height } = (await save.boundingBox())!;
      // A finger does not land on the same spot twice: the first tap on the edge of «Lưu», the next ones 10 pixels left.
      const beside = hand === "taps a little beside";
      const first = { x: beside ? x + 4 : x + width / 2, y: y + height / 2 };
      const at = beside ? { x: first.x - 10, y: first.y } : first;
      const where = `${hand}, «Lưu» cao ${up}`;
      if (hand !== "holds Enter") {
        // Six taps within the time a hurried hand takes; the answer comes between two of them.
        for (let tap = 0; tap < 6; tap++) {
          const spot = tap === 0 ? first : at;
          await q.mouse.click(spot.x, spot.y);
          await q.waitForTimeout(90);
        }
      } else {
        await save.focus();
        for (let n = 0; n < 20; n++) {
          await q.keyboard.down("Enter");
          await q.waitForTimeout(30);
        }
        await q.keyboard.up("Enter");
      }
      await expect(note(q), `bấm vội đã chọn thay người: ${where}`).toBeVisible();
      await expect(rate(q, "brokerage"), `bấm vội đã bỏ chữ đang gõ: ${where}`).toHaveValue("1,5");
      expect(await inForce(company), `bấm vội đã ghi: ${where}`).toEqual(theirs);
      for (const name of choices) {
        const b = (await button(q, name).boundingBox())!;
        if (at.x >= b.x && at.x <= b.x + b.width && at.y >= b.y && at.y <= b.y + b.height) near++;
      }
      await choose(q, CONFLICT_COPY.useTheirs);
      await expect(note(q), `lần ${i + 1}: hai nút không còn bấm được`).toHaveCount(0);
    }
  }
  // Without one such height the case would pass on any code.
  if (info.project.name === "360")
    expect(near, "không vị trí nào đặt nút dưới ngón tay").toBeGreaterThan(0);
  console.log("NEAR", info.project.name, near);
});

/** The most options a list may hold (the door's own limit, PROBLEM_COPY["options-count"]). */
const MOST = 30;
/** All of it on the screen; a hair less, since a box may end between two pixels. */
const WHOLE = { ratio: 0.99 };

test("long list", async ({ browser }, info) => {
  test.setTimeout(180_000);
  const { company, p, q } = await two(browser, info, "dai");
  const list = Array.from({ length: MOST - 1 }, (_, i) => `Lựa chọn ${i + 1}`);
  const id = await makeField(p, list);
  const { width, height } = q.viewportSize()!;
  const save = dialog(q).locator('button[type="submit"]');
  const typed = [...list, "Vườn"].join("\n");
  // The smallest screen first, where a long list has the least room.
  await q.setViewportSize({ width, height: Math.min(height, 640) });
  await openField(q, id);
  await options(q).fill(typed);
  await pLists(p, id, (o) => [...o.slice(1), "Biển"]);
  const theirs = await stored(company);
  for (const at of [Math.min(height, 640), height]) {
    await q.setViewportSize({ width, height: at });
    const pushed = (what: string) => `danh sách dài đẩy ${what} ra khỏi màn ${width}×${at}`;
    await expect(save, pushed("«Lưu»")).toBeInViewport(WHOLE);
    await refusedThenPressedAgain(q, save, () => saveField(q));
    await expect(note(q).getByText(CONFLICT_COPY.options(FIELD)), pushed("câu báo")).toBeInViewport(
      WHOLE,
    );
    for (const name of [CONFLICT_COPY.useTheirs, CONFLICT_COPY.keepMine])
      await expect(button(q, name), pushed(`«${name}»`)).toBeInViewport(WHOLE);
    await expect(save, pushed("«Lưu»")).toBeInViewport(WHOLE);
    await expect(options(q)).toHaveValue(typed);
  }
  expect(await stored(company)).toEqual(theirs);
});

// ---- the pictures of E10 ----------------------------------------------------------------------------------------------

test("pictures for E10", async ({ browser }, info) => {
  test.skip(process.env["KHONG_DE_ANH"] !== "1", "only with KHONG_DE_ANH=1");
  test.skip(!["360", "1440"].includes(info.project.name), "the pictures are taken at 360 and 1440");
  test.setTimeout(180_000);
  const { p, q } = await two(browser, info, "anh");
  const dir = join(process.cwd(), "_acceptance/phi-va-truong-rieng-khong-de-len-nhau/evidence");
  mkdirSync(dir, { recursive: true });
  const shots = async (name: string) => {
    await suaTrang(q, () => document.querySelectorAll("nextjs-portal").forEach((n) => n.remove()));
    await note(q).scrollIntoViewIfNeeded();
    for (const [colorScheme, tone] of [
      ["light", "sang"],
      ["dark", "toi"],
    ] as const) {
      await q.emulateMedia({ colorScheme });
      await q.waitForTimeout(400);
      const over = await q.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `${name} ${tone} overflows sideways`).toBeLessThanOrEqual(0);
      await chupAnh(q, { path: join(dir, `${name}-${info.project.name}-${tone}.png`) });
    }
    await q.emulateMedia({ colorScheme: "light" });
  };
  await openFees(q);
  await rate(q, "brokerage").fill("1,5");
  await pSaves(p, adds(EXTRA));
  expect(await saveFees(q)).toBe(409);
  await shots("phi");
  const id = await makeField(p);
  await openField(q, id);
  await options(q).fill("Hồ\nPhố\nVườn");
  await pLists(p, id, (o) => [...o, "Biển"]);
  expect(await saveField(q)).toBe(409);
  await shots("truong");
});
