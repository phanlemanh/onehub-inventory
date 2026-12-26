// Row ZL-4, measured by lane U, not a file of the branch: a double press whose first half closes or opens something, at the
// places where the buttons really stand, with the real clock, by mouse and by finger, at 360, 768, 1024 and 1440.
//   nen-gui        the backdrop of the drawer or of the search, right over «Gửi» of a conversation
//   nen-tim        the backdrop of the search, right over «Gửi lời mời»
//   nen-hoi        the backdrop of the question, right over «Gửi lời mời»
//   thoi           «Thôi» twice: is «Bỏ thay đổi» under the second press, and are the words still there
//   noi-lai        the connection comes back and «Gửi lời mời» returns where «Thôi» stood: one press, just as it comes back
//   bao-noi        a notice with a button («Hoàn tác») over «Gửi lời mời» of a unit
//   chieu-nguoc    away from what sends out, two quick presses at one place both count: two filters taken off in a row
// The first three scenes and noi-lai are those of the review of this row; the last two came with its fix. Sample company, no database, test data only.
// Run: npx playwright test tests/e2e/bam-dup-u.spec.ts --project=1440 --workers=4
import { expect, test, type Locator, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { dungYen } from "./dung-yen";
import { doors as inboxDoors, said, type Said } from "./hop-thu-du-lieu";
import {
  CANCEL,
  inboxIn,
  INVITE,
  press,
  SEND,
  SILENT_PATH,
  type Doors,
  type Place,
} from "./ket-ban-trang-thai";
import { regionReady } from "./phone-list";
import { pageReady, suaTrang, themKieu } from "./sua-trang";

/** Written by hand, not read from the product: past this, two presses are no double press and the try says nothing. */
const DOUBLE_MS = 600;
/** Added to every wait, to see the measure itself go red when two presses are no double press: DUP_THEM=500. */
const EXTRA_MS = Number(process.env["DUP_THEM"] ?? 0);
const SIZES = [
  { width: 360, height: 800 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];
const PLACES: Place[] = ["inventory", "contacts", "inbox"];
/** A unit the stand-in agent keeps, with two owners. */
const UNIT = "4d415500-0001-4000-8000-000000000015";
const RECORD: Record<Place, string> = {
  inventory: '[data-slot="record-owner"]',
  contacts: '[data-slot="record-panel"]',
  inbox: '[data-slot="fill-frame"] section[tabindex="-1"]',
};
const WORDS = "Em chào chị, em là";
const LEFT = "Dạ để em hỏi lại";
const INVITED: Doors = { "POST /invitations": { taskId: "i" }, "GET /tasks/i": { state: "going" } };
type Call = { door: string; body: unknown };
type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };

async function answer(page: Page, doors: Doors, inbox?: Said): Promise<Call[]> {
  const got: Call[] = [];
  if (inbox) await inboxDoors(page, inbox);
  await page.route("**/api/v1/messaging/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/v1/messaging", "");
    const door = `${request.method()} ${path}`;
    if (inbox && /^\/(inbox|find|tasks\/k$)/.test(path) && !(door in doors))
      return route.fallback();
    if (path === "/channel") return route.fulfill({ status: 404, json: { error: "not-found" } });
    got.push({ door, body: request.method() === "GET" ? undefined : request.postDataJSON() });
    const says = doors[door] ?? doors[door.replace(/\/relations\/.*/, "/relations/*")] ?? 503;
    if (says === "never") return;
    if (typeof says === "number") return route.fulfill({ status: says, json: { error: "x" } });
    return route.fulfill({ json: says });
  });
  return got;
}
async function openInbox(page: Page, path: string, inbox: Said, doors: Doors = {}) {
  const got = await answer(page, doors, inbox);
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=ListAgent`);
  await pageReady(page);
  await expect(page.locator('[data-slot="fill-frame"]')).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  await dungYen(page);
  return got;
}
/** The owner found and not a friend, the greeting open and read. */
async function greet(page: Page, place: Place, words?: string): Promise<[Call[], Locator]> {
  let got: Call[];
  if (place === "inbox")
    got = await openInbox(page, SILENT_PATH, inboxIn({ zalo: "found-before" }), INVITED);
  else {
    got = await answer(page, INVITED);
    await page.goto(
      place === "inventory"
        ? `/inventory?role=ListAgent&record=${UNIT}&zalo=found-before`
        : "/contacts?role=ListAgent&zalo=found-before",
    );
    await regionReady(page);
    await pageReady(page);
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    if (place === "contacts")
      await page
        .getByText(`[Tên] ${label("Seller")} 01 · MAU`, { exact: true })
        .locator("visible=true")
        .first()
        .click();
    await expect(page.locator(RECORD[place])).toBeVisible();
    await page.locator(RECORD[place]).scrollIntoViewIfNeeded();
    await dungYen(page);
  }
  const here = page.locator(RECORD[place]).locator('[data-slot="zalo-result"]').first();
  await press(here, INVITE);
  await expect(greeting(page)).toBeVisible();
  if (words) await greeting(page).fill(words);
  await dungYen(page);
  await page.waitForTimeout(DOUBLE_MS + 300);
  return [got, here];
}
const greeting = (page: Page) => page.getByRole("textbox", { name: "Lời chào" });
const invited = (got: Call[]) => got.filter((c) => c.door === "POST /invitations").length;
const button = (where: Page | Locator, name: string) =>
  where.getByRole("button", { name, exact: true });
const mid = (b: Box): Point => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
const boxOf = async (l: Locator) => (await l.boundingBox())!;
/** What a press at this point presses, by its word, or by its slot. */
const under = (page: Page, p: Point) =>
  page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    const b = el?.closest("button, a, [role=menuitem]");
    return b ? `«${(b.textContent ?? "").trim()}»` : (el?.dataset["slot"] ?? el?.tagName ?? "");
  }, p);
const BACKDROP = /overlay|backdrop/;
/** Lays a button under a point, as the scroll or a longer page would; the layer above it stays above. */
const layUnder = (l: Locator, p: Point) =>
  suaTrang(
    l,
    (el, { x, y }) => {
      for (let up = el.parentElement; up; up = up.parentElement)
        Object.assign(up.style, {
          overflow: "visible",
          contain: "none",
          contentVisibility: "visible",
        });
      const b = el.getBoundingClientRect();
      Object.assign(el.style, {
        transition: "none",
        position: "relative",
        zIndex: "999",
        transform: `translate(${x - b.x - b.width / 2}px, ${y - b.y - b.height / 2}px)`,
      });
    },
    p,
  );
/** A notice counts down only while the page is looked at: held, it stays for as long as the scene is being set. */
const holdNotices = (page: Page, held: boolean) =>
  suaTrang(
    page,
    (hidden) => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
      document.dispatchEvent(new Event("visibilitychange"));
    },
    held,
  );
const undoOf = (page: Page) =>
  page.locator("[data-sonner-toast]").getByRole("button", { name: "Hoàn tác" });
/** One detail of the open unit changed and saved: the notice of it offers «Hoàn tác». */
async function changeUnit(page: Page) {
  await page.locator('[data-slot="record-edit"]').first().click();
  await page.locator('input[data-edit-field="financing"]').fill("Vay 50% [MAU]");
  await holdNotices(page, true);
  await page.locator('[data-slot="record-edit-save"]').click();
  await expect(undoOf(page)).toBeVisible();
}

for (const { width, height } of SIZES)
  for (const touch of [false, true])
    test.describe(`${width} ${touch ? "ngón tay" : "chuột"}`, () => {
      test.use({ viewport: { width, height }, hasTouch: touch });
      const tap = (page: Page, p: Point) =>
        touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y);
      /**
       * Two presses `wait` apart, at `p` and `then`: how far apart the page itself says they went down, and what each one
       * landed on. Nothing is asked of the page between them and the second does not wait for the first to be dealt with: a
       * page still drawing takes the second late, as it does from a hand, but keeps the time at which it was made.
       */
      async function twice(page: Page, p: Point, wait: number, then: Point = p) {
        await suaTrang(page, () => {
          const at: { t: number; on: string }[] = [];
          Object.assign(window, { __downs: at });
          addEventListener(
            "pointerdown",
            (e) => {
              const el = e.target as HTMLElement;
              const b = el.closest("button, a, [role=menuitem]");
              at.push({
                t: e.timeStamp,
                on: b ? `«${(b.textContent ?? "").trim()}»` : (el.dataset["slot"] ?? el.tagName),
              });
            },
            true,
          );
        });
        const one = tap(page, p);
        await page.waitForTimeout(wait);
        if (touch || then !== p) await tap(page, then);
        else {
          await page.mouse.down({ clickCount: 2 });
          await page.mouse.up({ clickCount: 2 });
        }
        await one;
        const downs = await page.evaluate(
          () => (window as unknown as { __downs: { t: number; on: string }[] }).__downs,
        );
        expect(downs, "two presses went down").toHaveLength(2);
        const [a, b] = downs as [{ t: number; on: string }, { t: number; on: string }];
        await page.waitForTimeout(900);
        return { first: a.on, second: b.on, gap: Math.round(b.t - a.t) };
      }
      const tell = (scene: string, more: object) =>
        console.log(`DO ${JSON.stringify({ scene, width, touch, ...more })}`);
      /** Too far apart is a fault of the measure, never one of the product, and is said first. */
      const isDouble = (gap: number) =>
        expect(gap, `NOT A DOUBLE PRESS: ${gap} ms apart, the try says nothing`).toBeLessThan(
          DOUBLE_MS,
        );

      for (const layer of ["ngăn điều hướng", "hộp tìm"])
        for (const wait of [150, 250, 400])
          test(`nen-gui ${layer} ${wait} ms`, async ({ page }) => {
            test.skip(
              layer === "ngăn điều hướng" && width >= 768,
              "no drawer: the navigation stands beside the page",
            );
            await openInbox(page, "/inbox", said());
            const posts: string[] = [];
            page.on("request", (r) => {
              if (r.method() === "POST" && r.url().endsWith("/messages"))
                posts.push((r.postDataJSON() as { text: string }).text);
            });
            await page.locator('[data-conversation="t1"]').click();
            await page.getByRole("textbox", { name: "Tin nhắn" }).fill(LEFT);
            await dungYen(page);
            const p = mid(await boxOf(button(page, "Gửi")));
            await page.waitForTimeout(DOUBLE_MS + 300);
            if (layer === "hộp tìm") await page.keyboard.press("ControlOrMeta+k");
            else
              await tap(
                page,
                mid(await boxOf(page.getByRole("button", { name: "Mở hoặc đóng thanh bên" }))),
              );
            await expect
              .poll(() => under(page, p), "the scene: a backdrop over «Gửi»")
              .toMatch(BACKDROP);
            await page.waitForTimeout(900);
            const r = await twice(page, p, wait);
            tell("nen-gui", { layer, wait, ...r, sent: posts.length });
            isDouble(r.gap);
            expect(posts, "sent by the press that closed the layer over it").toEqual([]);
            await tap(page, p);
            await expect.poll(() => posts.length, "control: a press of its own sends").toBe(1);
          });

      for (const place of PLACES)
        for (const words of [undefined, WORDS])
          test(`nen-tim ${place} ${words ? "đã sửa" : "nguyên câu"}`, async ({ page }) => {
            const [got, here] = await greet(page, place, words);
            const p = mid(await boxOf(button(here, SEND)));
            await page.keyboard.press("ControlOrMeta+k");
            await expect
              .poll(() => under(page, p), "the scene: a backdrop over «Gửi lời mời»")
              .toMatch(BACKDROP);
            await page.waitForTimeout(900);
            const r = await twice(page, p, 250);
            tell("nen-tim", { place, edited: !!words, ...r, sent: invited(got) });
            isDouble(r.gap);
            expect(invited(got), "sent by the press that closed the search over it").toBe(0);
            await tap(page, p);
            await expect.poll(() => invited(got), "control: a press of its own sends").toBe(1);
          });

      for (const place of PLACES)
        test(`nen-hoi ${place}`, async ({ page }) => {
          const [got, here] = await greet(page, place, WORDS);
          const p = mid(await boxOf(button(here, SEND)));
          await tap(page, mid(await boxOf(button(here, CANCEL))));
          await expect(page.locator('[data-slot="record-leave"]')).toBeVisible();
          await dungYen(page);
          await page.waitForTimeout(900);
          const over = await under(page, p);
          if (!BACKDROP.test(over)) {
            tell("nen-hoi", { place, khong_toi_duoc: over });
            test.skip(true, `the question itself stands over «Gửi lời mời»: ${over}`);
          }
          const r = await twice(page, p, 250);
          tell("nen-hoi", { place, ...r, sent: invited(got) });
          isDouble(r.gap);
          expect(invited(got), "sent by the press that closed the question over it").toBe(0);
          await expect(greeting(page)).toHaveValue(WORDS);
          await tap(page, p);
          await expect.poll(() => invited(got), "control: a press of its own sends").toBe(1);
        });

      for (const place of PLACES)
        test(`thoi ${place}`, async ({ page }) => {
          const [got, here] = await greet(page, place, WORDS);
          const cancel = button(here, CANCEL);
          const drop = page.locator('[data-slot="record-leave-drop"]');
          const stay = page.locator('[data-slot="record-leave-stay"]');
          const settle = async () => {
            await dungYen(page);
            await page.waitForTimeout(900);
          };
          // Where the two stand: the question once, then «Thôi» brought as near to «Bỏ thay đổi» as its place scrolls.
          await tap(page, mid(await boxOf(cancel)));
          await expect(drop).toBeVisible();
          await settle();
          const d = await boxOf(drop);
          const c0 = await boxOf(cancel);
          await tap(page, mid(await boxOf(stay)));
          await expect(drop).toHaveCount(0);
          await cancel.evaluate(
            (node, to) => {
              for (let up = node.parentElement; up; up = up.parentElement) {
                const r = node.getBoundingClientRect();
                if (/auto|scroll/.test(getComputedStyle(up).overflowY))
                  up.scrollTop += r.y + r.height / 2 - to;
              }
            },
            d.y + d.height / 2,
          );
          await settle();
          const c = await boxOf(cancel);
          const share = (a: Box, b: Box) => ({
            x: Math.round(Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)),
            y: Math.round(Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)),
          });
          const [asOpened, scrolled] = [share(c0, d), share(c, d)];
          const meets = (s: Point) => s.x > 0 && s.y > 0;
          // The same point when they share one; otherwise «Thôi», then «Bỏ thay đổi» where it stands, as a quick hand would.
          const both = meets(scrolled)
            ? { x: Math.max(c.x, d.x) + scrolled.x / 2, y: Math.max(c.y, d.y) + scrolled.y / 2 }
            : null;
          const r = await twice(page, both ?? mid(c), 150, both ?? mid(d));
          const kept = (await greeting(page).count()) ? await greeting(page).inputValue() : null;
          tell("thoi", {
            place,
            chong_luc_mo: meets(asOpened),
            chong_khi_cuon: meets(scrolled),
            phan_chung: { asOpened, scrolled },
            thoi: c0,
            bo: d,
            ...r,
            chu_con: kept === WORDS,
          });
          expect(r.first, "the scene: the first press is on «Thôi»").toBe(`«${CANCEL}»`);
          expect(r.second, "the scene: the second is on «Bỏ thay đổi»").toBe("«Bỏ thay đổi»");
          isDouble(r.gap);
          expect(kept, "dropped by the press that asked").toBe(WORDS);
          expect(invited(got)).toBe(0);
          await tap(page, mid(d));
          await expect(greeting(page), "control: an answer after reading drops them").toHaveCount(
            0,
          );
        });

      test("noi-lai inbox", async ({ page }) => {
        // The list is read every 15 seconds: the loss, then the return.
        test.setTimeout(120_000);
        const all = inboxIn({ zalo: "found-before" });
        const got = await openInbox(page, SILENT_PATH, all, INVITED);
        const here = page.locator(RECORD.inbox).locator('[data-slot="zalo-result"]').first();
        await press(here, INVITE);
        await greeting(page).fill(WORDS);
        const back = structuredClone(all);
        Object.assign(all, inboxIn({ zalo: "found-before", lost: true }));
        const send = button(here, SEND);
        await expect(send).toHaveCount(0, { timeout: 25_000 });
        await dungYen(page);
        const p = mid(await boxOf(button(here, CANCEL)));
        await suaTrang(page, () => {
          const w = window as unknown as { __back?: number; __down?: number };
          new MutationObserver((_, o) => {
            if (
              ![...document.querySelectorAll("button")].some((b) => b.textContent === "Gửi lời mời")
            )
              return;
            w.__back = performance.now();
            o.disconnect();
          }).observe(document.body, { childList: true, subtree: true });
          addEventListener("pointerdown", (e) => void (w.__down = e.timeStamp), {
            capture: true,
            once: true,
          });
        });
        Object.assign(all, back);
        await page.waitForFunction(
          () => (window as unknown as { __back?: number }).__back !== undefined,
          undefined,
          {
            polling: "raf",
            timeout: 25_000,
          },
        );
        if (EXTRA_MS) await page.waitForTimeout(DOUBLE_MS);
        const at = await under(page, p);
        await tap(page, p);
        const gap = await page.evaluate(() => {
          const w = window as unknown as { __back: number; __down: number };
          return Math.round(w.__down - w.__back);
        });
        await page.waitForTimeout(900);
        tell("noi-lai", { place: "inbox", under: at, gap, sent: invited(got) });
        expect(at, "the scene: «Gửi lời mời» stands where «Thôi» stood").toBe(`«${SEND}»`);
        expect(
          gap,
          `TOO LATE: ${gap} ms after the button came back, the try says nothing`,
        ).toBeLessThan(DOUBLE_MS);
        expect(invited(got), "sent by a press meant for «Thôi»").toBe(0);
        await expect(greeting(page)).toHaveValue(WORDS);
        await tap(page, mid(await boxOf(send)));
        await expect.poll(() => invited(got), "control: a press of its own sends").toBe(1);
      });

      test("bao-noi inventory", async ({ page }) => {
        const [got, here] = await greet(page, "inventory");
        await press(here, CANCEL);
        await changeUnit(page);
        await press(here, INVITE);
        await greeting(page).fill(WORDS);
        await dungYen(page);
        const p = mid(await boxOf(undoOf(page)));
        await layUnder(button(here, SEND), p);
        // The notice of the undo comes up at the same place and would cover «Gửi lời mời»: without it, as after a notice that
        // leaves no other behind, the button is free as soon as the first one is pressed.
        await themKieu(page, {
          content:
            '[data-sonner-toast]:not(:has(button)), [data-sonner-toast][data-removed="true"] { display: none !important; }',
        });
        await page.waitForTimeout(DOUBLE_MS + 300);
        await holdNotices(page, false);
        const r = await twice(page, p, 150);
        tell("bao-noi", { place: "inventory", ...r, sent: invited(got) });
        expect(r.first, "the scene: the first press is on the notice").toBe("«Hoàn tác»");
        expect(r.second, "the scene: the second is on «Gửi lời mời»").toBe(`«${SEND}»`);
        isDouble(r.gap);
        expect(invited(got), "sent by the press on the notice over it").toBe(0);
      });

      test("chieu-nguoc hai điều kiện lọc", async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto("/inventory?role=ListAgent");
        await regionReady(page);
        await pageReady(page);
        for (const [column, rule] of [
          ["Giá chào", "<=9"],
          ["Căn", "1"],
        ] as const) {
          await page.getByLabel(`Lọc cột ${column}`, { exact: true }).fill(rule);
          await page.keyboard.press("Enter");
        }
        // Chips of one width: the second one's button comes to the very place of the first one's.
        await themKieu(page, {
          content:
            '[data-slot="filter-chip"] { width: 150px !important; justify-content: space-between !important; }',
        });
        await page.setViewportSize({ width, height });
        const off = page
          .locator('[data-slot="filter-strip"]')
          .filter({ visible: true })
          .getByRole("button", { name: /^Bỏ lọc / });
        await expect(off).toHaveCount(2);
        await dungYen(page);
        await page.waitForTimeout(DOUBLE_MS + 300);
        const r = await twice(page, mid(await boxOf(off.first())), 150);
        tell("chieu-nguoc", { place: "inventory", ...r, con_lai: await off.count(), sent: 0 });
        isDouble(r.gap);
        await expect(
          off,
          "a quick second press away from what sends out was swallowed",
        ).toHaveCount(0);
      });
    });
