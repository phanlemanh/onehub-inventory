// Row 16a (chep-cho-khach) in the browser, on the sample company at the four widths. The «Gửi cho khách» panel copies
// the public part of each unit, or — where the device shares files — opens the share sheet with its «Gửi được» photos;
// it makes no link. Four suites, one per eval:
//   «chép» (E4, 1440): «Chép tất cả» puts on the clipboard the message and each unit's text, in the order ticked.
//   «không link» (E6, 360): the whole flow sends no write and draws no link field.
//   «trạng thái» (E9, four widths): the seven states of the design doc's state table, their words, axe light and dark;
//     with CHEP_CHUP set, one picture per state at 360 and 1440 (e9-<state>-<size>.png), the record's evidence.
//   «đo máy» (E11, four widths): the same states measured by the machine — words, no link field, no text out of its
//     box, and on a phone every «Gửi», «Chép» and «Chép tất cả» at least 44 px high.
// The device (clipboard, share sheet, the photos' bytes) is a stand-in put on the page before it loads; the sample
// photos are data addresses, so the stand-in holds or fails them in the page's own fetch.
// decision:wcag-aa
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { COPY_COPY, copyAllText } from "../../src/modules/sharing/ui/copy-text";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";

import { dungYen } from "./dung-yen";
import { stripOf, tickShown } from "./gui-link-chon";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady } from "./sua-trang";

const UNIT = label("Unit").toLocaleLowerCase("vi");
const CHUP = process.env["CHEP_CHUP"];
const CHUP_AT = new Set(["360", "1440"]);

// Units of the sample company (src/modules/listings/ui/photos/sample-source.ts, inventory-sample-data): 0703 may go and
// has three «Gửi được» photos, 1101 and 0901 may go with none yet, 0905 may not go. Each code is held by one unit only.
const WITH_PHOTOS = "0703";
const NO_PHOTOS = "1101";
const THIRD = "0901";
const STAYS = "0905";

type Photos = "ok" | "hold" | "fail";

/** The stand-in device. `share` says whether it shares files; sessionStorage «chep-share» overrides it after a reload. */
async function standIn(page: Page, share: boolean): Promise<void> {
  await page.addInitScript((share) => {
    const w = window as unknown as Record<string, unknown>;
    const on = sessionStorage.getItem("chep-share");
    const sharing = on === null ? share : on === "1";
    w["__clip"] = [] as string[];
    w["__shared"] = [] as { text: string; files: number }[];
    w["__answer"] = "share";
    w["__clipFail"] = false;
    w["__photos"] = "ok";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (w["__clipFail"]) throw new DOMException("blocked", "NotAllowedError");
          (w["__clip"] as string[]).push(text);
        },
      },
    });
    if (sharing) {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: { text?: string; files?: File[] }) => {
          (w["__shared"] as { text: string; files: number }[]).push({
            text: data.text ?? "",
            files: data.files?.length ?? 0,
          });
          if (w["__answer"] === "cancel") throw new DOMException("closed", "AbortError");
        },
      });
      Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
    } else {
      Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    }
    let release: () => void = () => {};
    const held = new Promise<void>((done) => (release = done));
    w["__release"] = () => release();
    const real = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.startsWith("data:image")) {
        if (w["__photos"] === "hold") await held;
        if (w["__photos"] === "fail") throw new TypeError("the photo did not load");
      }
      return real(input, init);
    };
  }, share);
}

const setPhotos = (page: Page, how: Photos) =>
  page.evaluate(
    (how) => void ((window as unknown as Record<string, unknown>)["__photos"] = how),
    how,
  );
const clipboardOf = (page: Page) =>
  page.evaluate(() => (window as unknown as { __clip: string[] }).__clip);
const panelOf = (page: Page) => page.locator('[data-slot="copy-panel"]').filter({ visible: true });
const cardOf = (page: Page, code: string) =>
  panelOf(page).locator('[data-slot="copy-unit"]').filter({ hasText: code });
const noticeOf = (page: Page) => panelOf(page).locator('[data-slot="copy-notice"]');
const copyAllOf = (page: Page) => page.locator('[data-slot="copy-all"]').filter({ visible: true });

/** Opens Inventory as the sample company's buyer agent, ticks `codes` in that order and opens the panel. */
async function openPanel(page: Page, codes: readonly string[], sendable: number): Promise<void> {
  const phone = (page.viewportSize()?.width ?? 1440) < 768;
  await page.goto("/inventory?role=BuyerAgent");
  await pageReady(page);
  await regionReady(page);
  for (const code of codes) await tickShown(page, code);
  await stripOf(page, phone)
    .getByRole("button", { name: SEND_COPY.sendToCustomer(sendable) })
    .click();
  await expect(panelOf(page)).toBeVisible();
}

// ── The measures, each with the words its red direction names ──────────────────────────────────────────────────────

/** «Chép tất cả» must copy exactly what the panel shows: the message, then each unit's text, numbered. */
export function clipboardProblems(clip: readonly string[], expected: string): string[] {
  return clip.at(-1) === expected ? [] : ["clipboard differs from preview"];
}

/** The panel makes no link: no write of a share link leaves the page. */
export function writeProblems(requests: readonly { method: string; url: string }[]): string[] {
  return requests.some(
    (r) => r.url.includes("/api/v1/share-links") || (r.method !== "GET" && r.method !== "HEAD"),
  )
    ? ["panel wrote a share link"]
    : [];
}

/** No link field and no «Tạo link» anywhere in the panel. */
export function linkProblems(found: { linkFields: number; createButtons: number }): string[] {
  return found.linkFields + found.createButtons > 0 ? ["link field still in the panel"] : [];
}

/**
 * On a phone every «Gửi», «Chép» and «Chép tất cả» fits a finger. Round 3 t11: a list that found no button proves
 * nothing, so every unit box on screen must have given at least one button of its own to measure.
 */
export function phoneButtonProblems(
  buttons: readonly { name: string; height: number }[],
  boxes: number,
): string[] {
  const perUnit = buttons.filter((b) => b.name !== COPY_COPY.copyAll).length;
  return [
    ...(perUnit < boxes ? [`phone buttons measured for ${perUnit} of ${boxes} unit boxes`] : []),
    ...buttons
      .filter((b) => b.height < 44)
      .map((b) => `phone button under 44 px: ${b.name} ${Math.round(b.height)}`),
  ];
}

/** Long text (a long project name, a long message) wraps inside its box: nothing in the panel scrolls sideways. */
export function overflowProblems(boxes: readonly { slot: string; over: number }[]): string[] {
  return boxes
    .filter((b) => b.over > 1)
    .map((b) => `text overflows its box: ${b.slot} ${b.over} px`);
}

async function overflowIn(page: Page): Promise<{ slot: string; over: number }[]> {
  return panelOf(page)
    .locator('[data-slot="copy-unit-text"], [data-slot="copy-unit"], [data-slot="copy-manual"]')
    .evaluateAll((els) =>
      els.map((e) => ({
        slot: e.getAttribute("data-slot") ?? "",
        over: Math.round(e.scrollWidth - e.clientWidth),
      })),
    );
}

/** The picture of a state shows its own words: the hand-copy block, else the panel's notice, scrolled into view. */
async function showStateWords(page: Page) {
  for (const slot of ["copy-manual", "copy-notice"]) {
    const el = panelOf(page).locator(`[data-slot="${slot}"]`).first();
    if (await el.isVisible()) {
      await el.scrollIntoViewIfNeeded();
      await dungYen(page);
      return;
    }
  }
}

async function linksIn(page: Page) {
  return {
    linkFields: await page.locator('[data-slot="send-link"]').count(),
    createButtons: await page.getByRole("button", { name: "Tạo link" }).count(),
  };
}

async function phoneButtons(page: Page): Promise<{ name: string; height: number }[]> {
  const out: { name: string; height: number }[] = [];
  for (const name of [COPY_COPY.share, COPY_COPY.copyOne, COPY_COPY.copyAll]) {
    for (const b of await page
      .getByRole("button", { name, exact: true })
      .filter({ visible: true })
      .all()) {
      const box = await b.boundingBox();
      if (box) out.push({ name, height: box.height });
    }
  }
  return out;
}

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

// ── The seven states of the state table, reached with the stand-in device ─────────────────────────────────────────

/**
 * Walks the seven states of the panel and calls `at` in each, panel open, words checked. The copy states run on the
 * device of the width (a phone shares files, a computer does not); the share states on a device that shares files, at
 * every width, since a computer's browser may share files too.
 */
async function walkStates(
  page: Page,
  phone: boolean,
  at: (state: string) => Promise<void>,
): Promise<void> {
  // ST-inventory-copy-ready and ST-inventory-excluded: two units that may go, one that may not.
  await page.evaluate(() => sessionStorage.removeItem("chep-share")).catch(() => undefined);
  await openPanel(page, [WITH_PHOTOS, NO_PHOTOS, STAYS], 2);
  await expect(panelOf(page).locator('[data-slot="copy-unit"]')).toHaveCount(2);
  await expect(panelOf(page).getByText(COPY_COPY.preview).first()).toBeVisible();
  await expect(copyAllOf(page)).toBeVisible();
  await expect(cardOf(page, NO_PHOTOS).locator('[data-slot="copy-unit-no-photos"]')).toHaveText(
    COPY_COPY.noPhotosYet(UNIT),
  );
  await at("copy-ready");
  await expect(panelOf(page).locator('[data-slot="send-excluded"]')).toHaveText(
    new RegExp(`^Đã bỏ ${STAYS} \\(.+\\) — không gửi được\\.$`),
  );
  await at("excluded");

  // ST-inventory-copy-done: copied; each unit copied carries its mark.
  await copyAllOf(page).click();
  await expect(noticeOf(page)).toHaveText(COPY_COPY.copied);
  await expect(panelOf(page).locator('[data-slot="copy-unit-done"]')).toHaveCount(2);
  await at("copy-done");

  // ST-inventory-copy-blocked: the clipboard refuses; the text is shown, ready to select.
  await page.evaluate(
    () => void ((window as unknown as Record<string, unknown>)["__clipFail"] = true),
  );
  await copyAllOf(page).click();
  await expect(noticeOf(page)).toHaveText(COPY_COPY.copyBlocked);
  await expect(panelOf(page).locator('[data-slot="copy-manual"]')).toBeVisible();
  await at("copy-blocked");

  // ST-inventory-share-loading: on a device that shares files, «Gửi» waits while the photos are prepared.
  if (!phone) await page.evaluate(() => sessionStorage.setItem("chep-share", "1"));
  await page.goto("about:blank");
  await page.goto("/inventory?role=BuyerAgent");
  await pageReady(page);
  await setPhotos(page, "hold");
  await openPanelHere(page, [WITH_PHOTOS, NO_PHOTOS], 2);
  const waiting = cardOf(page, WITH_PHOTOS).getByRole("button", {
    name: COPY_COPY.preparingPhotos,
  });
  await expect(waiting).toBeDisabled();
  await at("share-loading");

  // ST-inventory-share-cancelled: the share sheet is closed without sending; the panel is as before the press.
  await page.evaluate(() => (window as unknown as { __release(): void }).__release());
  const send = cardOf(page, WITH_PHOTOS).getByRole("button", {
    name: COPY_COPY.share,
    exact: true,
  });
  await expect(send).toBeEnabled();
  await page.evaluate(
    () => void ((window as unknown as Record<string, unknown>)["__answer"] = "cancel"),
  );
  await send.click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __shared: unknown[] }).__shared.length))
    .toBe(1);
  await expect(noticeOf(page)).toHaveCount(0);
  await expect(panelOf(page).locator('[data-slot="copy-unit-done"]')).toHaveCount(0);
  await at("share-cancelled");

  // ST-inventory-share-no-photo: the photos did not load; the text goes first, and the panel says so.
  await page.goto("about:blank");
  await page.goto("/inventory?role=BuyerAgent");
  await pageReady(page);
  await setPhotos(page, "fail");
  await openPanelHere(page, [WITH_PHOTOS, NO_PHOTOS], 2);
  await expect(cardOf(page, WITH_PHOTOS).getByText(COPY_COPY.noPhotos)).toBeVisible();
  await cardOf(page, WITH_PHOTOS)
    .getByRole("button", { name: COPY_COPY.share, exact: true })
    .click();
  await expect(noticeOf(page)).toHaveText(COPY_COPY.noPhotos);
  await at("share-no-photo");
  await page.evaluate(() => sessionStorage.removeItem("chep-share"));
}

/** Ticks and opens the panel on the Inventory page already loaded (the stand-in flags set on this load). */
async function openPanelHere(page: Page, codes: readonly string[], sendable: number) {
  const phone = (page.viewportSize()?.width ?? 1440) < 768;
  await regionReady(page);
  for (const code of codes) await tickShown(page, code);
  await stripOf(page, phone)
    .getByRole("button", { name: SEND_COPY.sendToCustomer(sendable) })
    .click();
  await expect(panelOf(page)).toBeVisible();
}

// ── The suites ─────────────────────────────────────────────────────────────────────────────────────────────────────

test.describe("chep-cho-khach · chép", () => {
  test("chép tất cả bằng chữ xem trước", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "measured at 1440");
    test.setTimeout(120_000);
    await standIn(page, false);
    // Ticked in the order 3, 1, 2 of the three units: the panel and the clipboard keep that order.
    const order = [THIRD, WITH_PHOTOS, NO_PHOTOS];
    await openPanel(page, order, 3);
    const cards = panelOf(page).locator('[data-slot="copy-unit"]');
    await expect(cards).toHaveCount(3);
    for (const [i, code] of order.entries()) await expect(cards.nth(i)).toContainText(code);
    const texts = await panelOf(page)
      .locator('[data-slot="copy-unit-text"]')
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText));
    const greeting = await page.locator("#copy-message").inputValue();
    await copyAllOf(page).click();
    await expect(noticeOf(page)).toHaveText(COPY_COPY.copied);
    const clip = await clipboardOf(page);
    expect(clipboardProblems(clip, copyAllText(greeting, texts))).toEqual([]);

    // One unit's «Chép chữ» copies that unit alone; only it carries the mark.
    await page.reload();
    await pageReady(page);
    await openPanelHere(page, order, 3);
    await cardOf(page, WITH_PHOTOS).getByRole("button", { name: COPY_COPY.copyText }).click();
    await expect(noticeOf(page)).toHaveText(COPY_COPY.copied);
    expect((await clipboardOf(page)).at(-1)).toBe(texts[1]);
    await expect(cardOf(page, WITH_PHOTOS).locator('[data-slot="copy-unit-done"]')).toBeVisible();
    await expect(cardOf(page, THIRD).locator('[data-slot="copy-unit-done"]')).toHaveCount(0);
  });

  test("break: a message without the units is named", () => {
    const expected = copyAllText("Em gửi anh/chị 1 căn phù hợp:", ["[Tên] · 2 phòng ngủ"]);
    expect(clipboardProblems(["Em gửi anh/chị 1 căn phù hợp:"], expected)).toEqual([
      "clipboard differs from preview",
    ]);
  });
});

test.describe("chep-cho-khach · không link", () => {
  test("không ghi gì, không ô link", async ({ page }, info) => {
    test.skip(info.project.name !== "360", "measured at 360");
    test.setTimeout(120_000);
    await standIn(page, true);
    const requests: { method: string; url: string }[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      // The page's own reads and the development build's channels are not writes of the product.
      if (req.method() === "GET" || req.method() === "HEAD") return;
      if (url.includes("/__nextjs") || url.includes("_next/")) return;
      requests.push({ method: req.method(), url });
    });
    await openPanel(page, [WITH_PHOTOS, NO_PHOTOS], 2);
    expect(linkProblems(await linksIn(page))).toEqual([]);
    await copyAllOf(page).click();
    await expect(noticeOf(page)).toHaveText(COPY_COPY.copied);
    const send = cardOf(page, WITH_PHOTOS).getByRole("button", {
      name: COPY_COPY.share,
      exact: true,
    });
    await expect(send).toBeEnabled();
    await send.click();
    await cardOf(page, NO_PHOTOS)
      .getByRole("button", { name: COPY_COPY.removeLabel(NO_PHOTOS, UNIT) })
      .click();
    await expect(panelOf(page).locator('[data-slot="copy-unit"]')).toHaveCount(1);
    expect(linkProblems(await linksIn(page))).toEqual([]);
    expect(writeProblems(requests)).toEqual([]);
  });

  test("break: a write of a share link is named", () => {
    expect(writeProblems([{ method: "POST", url: "http://localhost/api/v1/share-links" }])).toEqual(
      ["panel wrote a share link"],
    );
    expect(linkProblems({ linkFields: 1, createButtons: 0 })).toEqual([
      "link field still in the panel",
    ]);
  });
});

test.describe("chep-cho-khach · trạng thái", () => {
  test("bảy trạng thái của ngăn", { tag: "@cho" }, async ({ page }, info) => {
    test.setTimeout(400_000);
    const size = info.project.name;
    const phone = Number(size) < 768;
    await standIn(page, phone);
    const found: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await walkStates(page, phone, async (state) => {
        expect(linkProblems(await linksIn(page)), state).toEqual([]);
        await page.mouse.move(0, 0);
        await dungYen(page);
        const ids = await seriousViolations(page);
        if (ids.length > 0) found[`${state} ${colorScheme}`] = ids;
        if (CHUP && CHUP_AT.has(size) && colorScheme === "light") {
          await showStateWords(page);
          await chupAnh(page, { path: join(CHUP, `e9-${state}-${size}.png`), fullPage: false });
        }
      });
    }
    expect(found).toEqual({});
  });
});

test.describe("chep-cho-khach · đo máy", () => {
  test("chữ, ô link và cỡ nút ở mỗi trạng thái", { tag: "@cho" }, async ({ page }, info) => {
    test.setTimeout(400_000);
    const size = info.project.name;
    const phone = Number(size) < 768;
    await standIn(page, phone);
    const problems: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await walkStates(page, phone, async (state) => {
        const here = [...linkProblems(await linksIn(page))];
        if (phone)
          here.push(
            ...phoneButtonProblems(
              await phoneButtons(page),
              await page.locator("[data-slot=copy-unit]").filter({ visible: true }).count(),
            ),
          );
        here.push(...overflowProblems(await overflowIn(page)));
        await page.mouse.move(0, 0);
        await dungYen(page);
        here.push(...(await seriousViolations(page)));
        if (here.length > 0) problems[`${state} ${colorScheme}`] = here;
      });
    }
    expect(problems).toEqual({});
  });

  test("break: a phone button 32 px high, a link field and text out of its box are named", () => {
    expect(overflowProblems([{ slot: "copy-unit-text", over: 40 }])).toEqual([
      "text overflows its box: copy-unit-text 40 px",
    ]);
    expect(phoneButtonProblems([{ name: COPY_COPY.share, height: 32 }], 1)).toEqual([
      `phone button under 44 px: ${COPY_COPY.share} 32`,
    ]);
    // A locator that finds nothing is named, not passed.
    expect(phoneButtonProblems([], 2)).toEqual(["phone buttons measured for 0 of 2 unit boxes"]);
    expect(linkProblems({ linkFields: 0, createButtons: 1 })).toEqual([
      "link field still in the panel",
    ]);
  });
});
