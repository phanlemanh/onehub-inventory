// Row VP12 (may-giu-nut), AC-2: the page reader of the button keeper. Reads every button showing on a drawn page —
// its box and touch box, how it is painted, its name, visible text and hover hint, the place of the map it stands in —
// and walks a screen: as opened, each dialog and menu its openers open, the record panel of the first row and that
// panel's own openers. It opens and closes; it never presses a button that writes, and the lane counts every write
// request to prove it (`gacGhi`).
import type { Locator, Page, Request } from "@playwright/test";

import { CHO } from "./nut-cho-ban-do";
import type { NutDo } from "./nut-cho-luat";
import { suaTrang } from "./sua-trang";

/** What a lane says about the page it reads. */
export interface Ngu {
  man: string;
  vai: string;
  kho: string;
}

/** Raw reading of one button in the page, before the lane adds who and where. */
interface Doc {
  /** The mark the reader leaves on the element (`data-vp12`), so the lane finds the same element again. */
  k: string;
  khung: string;
  ten: string;
  chu: string;
  title: string | null;
  cho: string | null;
  rong: number;
  cao: number;
  rong_cham: number;
  cao_cham: number;
  to: NutDo["to"];
  popup: string | null;
  ba_cham: boolean;
  thao_tac: string | null;
}

/**
 * What counts as a button. A select box is a form field that happens to be drawn as a button: it is not measured.
 */
const BUTTONS =
  ':is(button, [role="button"], a[data-slot="button"]):not([data-slot="select-trigger"], [role="combobox"])';
/** The layers an opener opens, portaled to the end of the body. */
const LAYER =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"]';
/** The places a «…» stands in. */
const BA_CHAM_CHO = new Set([
  "viec-tren-dong",
  "dau-ho-so",
  "cuoi-dong-khung",
  "the-dien-thoai",
  "hang-cong-cu-dien-thoai",
]);
const PLACES = CHO.map((c) => ({ id: c.id, chon: c.chon }));
const DESKTOP = new Set(["1024", "1440"]);

/** Read the buttons showing under `scope` (a CSS selector; the whole page when absent). Runs in the page. */
async function docTrang(page: Page, scope: string | null): Promise<Doc[]> {
  return suaTrang(
    page,
    ({ BUTTONS, PLACES, scope, BA }) => {
      // Any CSS colour (rgb, oklch, a keyword) to its sRGB bytes, through a one-pixel canvas.
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const rgba = (c: string): [number, number, number, number] => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "rgba(0, 0, 0, 0)";
        ctx.fillStyle = c;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
      };
      const alpha = (c: string) => rgba(c)[3];
      const lum = (c: string) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        const [r, g, b] = rgba(c);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      /** The ground a button stands on: the nearest ancestor with a painted background. */
      const ground = (el: Element) => {
        for (let p = el.parentElement; p; p = p.parentElement) {
          const bg = getComputedStyle(p).backgroundColor;
          if (alpha(bg) > 0) return bg;
        }
        return getComputedStyle(document.body).backgroundColor;
      };
      const depth = (el: Element) => {
        let d = 0;
        for (let p: Element | null = el; p; p = p.parentElement) d++;
        return d;
      };
      /** Visible text: text nodes whose box is more than one pixel (a screen-reader-only label is not visible). */
      const visibleText = (el: Element) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const parts: string[] = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = n.textContent?.trim();
          const parent = n.parentElement;
          if (!text || !parent) continue;
          const r = parent.getBoundingClientRect();
          if (r.width > 1 && r.height > 1 && getComputedStyle(parent).visibility !== "hidden")
            parts.push(text);
        }
        return parts.join(" ").replace(/\s+/g, " ").trim();
      };
      const accessibleName = (el: Element) => {
        const by = el.getAttribute("aria-labelledby");
        if (by) {
          const text = by
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent ?? "")
            .join(" ")
            .trim();
          if (text) return text.replace(/\s+/g, " ");
        }
        const label = el.getAttribute("aria-label")?.trim();
        if (label) return label;
        const text = (el as HTMLElement).innerText?.replace(/\s+/g, " ").trim();
        if (text) return text;
        return el.getAttribute("title")?.trim() ?? "";
      };
      const root = scope ? [...document.querySelectorAll(scope)] : [document.body];
      const seen = new Set<Element>();
      const out = [];
      const w = window as unknown as { __vp12?: number };
      for (const r of root)
        for (const el of r.querySelectorAll(BUTTONS)) {
          if (seen.has(el)) continue;
          seen.add(el);
          const box = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          if (
            box.width === 0 ||
            box.height === 0 ||
            cs.visibility === "hidden" ||
            el.closest("[inert], [aria-hidden='true']")
          )
            continue;
          let cho: string | null = null;
          let best = -1;
          for (const p of PLACES) {
            const c = el.closest(p.chon);
            if (c && depth(c) > best) {
              best = depth(c);
              cho = p.id;
            }
          }
          const touch = el.closest('[data-slot="touch-target"]')?.getBoundingClientRect();
          const bg = cs.backgroundColor;
          const same = (a: string, b: string) => rgba(a).join() === rgba(b).join();
          const border =
            parseFloat(cs.borderTopWidth) > 0 &&
            alpha(cs.borderTopColor) > 0 &&
            !same(cs.borderTopColor, bg);
          const g = ground(el);
          const [hi, lo] = [lum(bg), lum(g)].sort((a, b) => b - a);
          const solid = alpha(bg) > 0.5 && (hi! + 0.05) / (lo! + 0.05) >= 1.5;
          const chu = visibleText(el);
          const popup = el.getAttribute("aria-haspopup");
          const k = String((w.__vp12 = (w.__vp12 ?? 0) + 1));
          el.setAttribute("data-vp12", k);
          out.push({
            k,
            khung: el.closest('[data-slot="record-panel"]')
              ? "ho-so"
              : el.closest('[role="dialog"], [role="alertdialog"]')
                ? "hop"
                : "trang",
            ten: accessibleName(el),
            chu,
            title: el.getAttribute("title"),
            cho,
            rong: Math.round(box.width),
            cao: Math.round(box.height),
            rong_cham: Math.round(Math.max(box.width, touch?.width ?? 0)),
            cao_cham: Math.round(Math.max(box.height, touch?.height ?? 0)),
            to: (border ? "vien" : solid ? "dac" : "khong-vien") as "vien" | "dac" | "khong-vien",
            popup: popup && popup !== "false" ? popup : null,
            ba_cham: chu === "" && popup === "menu" && cho !== null && BA.includes(cho),
            thao_tac: el.closest("[data-action]")?.getAttribute("data-action") ?? null,
          });
        }
      return out;
    },
    { BUTTONS, PLACES, scope, BA: [...BA_CHAM_CHO] },
  );
}

/** The hover hint of an icon-only button: its title, or the tooltip that shows when the pointer rests on it. */
async function goiY(page: Page, button: Locator, title: string | null): Promise<string | null> {
  if (title) return title;
  await button.hover({ timeout: 2_000 }).catch(() => undefined);
  const tip = page.locator('[role="tooltip"], [data-slot="tooltip-content"]').last();
  const text = await tip
    .waitFor({ state: "visible", timeout: 900 })
    .then(() => tip.innerText())
    .catch(() => null);
  await page.mouse.move(0, 0);
  return text?.replace(/\s+/g, " ").trim() ?? null;
}

/** Measure the buttons showing under `scope` in the state `trang_thai`. */
/**
 * Wait until no CSS transition or animation runs on the page: buttons ease their size and colour, and popovers zoom in
 * as they open, so a reading taken mid-way gives a size or a fill the button never settles at. Endless animations are
 * left out; after two seconds the page is read as it is.
 */
async function choDung(page: Page): Promise<void> {
  await page
    .waitForFunction(
      () =>
        document
          .getAnimations()
          // A spinner or a loading shimmer runs forever: it never settles, and moves no button.
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
          .every((a) => a.playState !== "running"),
      undefined,
      { timeout: 2_000, polling: 50 },
    )
    .catch(() => undefined);
}

export async function doNut(
  page: Page,
  ngu: Ngu,
  trang_thai: string,
  scope: string | null = null,
): Promise<NutDo[]> {
  await choDung(page);
  const docs = await docTrang(page, scope);
  const out: NutDo[] = [];
  for (const d of docs) {
    let goi_y: string | null = null;
    if (DESKTOP.has(ngu.kho) && d.chu === "")
      goi_y = await goiY(page, page.locator(`[data-vp12="${d.k}"]`), d.title);
    out.push({
      ...ngu,
      trang_thai,
      khung: d.khung,
      ten: d.ten,
      chu: d.chu,
      goi_y,
      cho: d.cho,
      rong: d.rong,
      cao: d.cao,
      rong_cham: d.rong_cham,
      cao_cham: d.cao_cham,
      to: d.to,
      ba_cham: d.ba_cham ? { ten_ban_ghi: "" } : null,
      mo_hop: null,
      thao_tac: d.thao_tac,
    });
  }
  return out;
}

/** The openers showing under `scope`: buttons with a popup, by index among the visible buttons. */
async function moiNutMo(
  page: Page,
  scope: string | null,
): Promise<{ k: string; ten: string; popup: string; cho: string | null }[]> {
  return (await docTrang(page, scope))
    .filter((d) => d.popup !== null)
    .map((d) => ({ k: d.k, ten: d.ten, popup: d.popup!, cho: d.cho }));
}

/**
 * Close the layer an opener opened: Esc, then Esc again if it is still there, and wait for it to go. `before` is the
 * number of layers that stood before the opener was pressed: they are not this opener's to close. The record panel is
 * itself a `role="dialog"` that stays open through the walk of its own openers, so waiting for the first layer to hide
 * waited out the whole 3 s for each opener inside a record (12-07: one such wait on main 52dd741a, two on 9539bd77,
 * where the owner part of so-chu-nha gives the record a second opener; read from the traces of «inventory × ListAgent»
 * at 1440).
 */
async function dongLop(page: Page, before: number): Promise<void> {
  await page.keyboard.press("Escape");
  const layer = page.locator(LAYER).filter({ visible: true });
  if ((await layer.count()) > before) {
    await page.keyboard.press("Escape");
    await layer
      .nth(before)
      .waitFor({ state: "hidden", timeout: 3_000 })
      .catch(() => undefined);
  }
}

/** Open each opener under `scope` in turn, measure what it opened, close it; mark dialog openers with their submit. */
async function moVaDo(
  page: Page,
  ngu: Ngu,
  base: NutDo[],
  scope: string | null,
  ten_scope: string,
): Promise<NutDo[]> {
  const out: NutDo[] = [];
  for (const opener of await moiNutMo(page, scope)) {
    const button = page.locator(`[data-vp12="${opener.k}"]`).filter({ visible: true });
    if ((await button.count()) === 0) continue;
    const before = await page.locator(LAYER).filter({ visible: true }).count();
    await button.click({ timeout: 3_000 }).catch(() => undefined);
    const layer = page.locator(LAYER).filter({ visible: true });
    const opened = await layer
      .nth(before)
      .waitFor({ state: "visible", timeout: 2_000 })
      .then(() => true)
      .catch(() => false);
    if (opened) {
      if (opener.cho)
        await suaTrang(
          layer.nth(before),
          (el, cho) => el.setAttribute("data-vp12-mo-tu", cho),
          opener.cho,
        ).catch(() => undefined);
      const kind = opener.popup === "dialog" ? "hop" : "trinh-don";
      const state = `${kind}:${ten_scope}${opener.ten}`;
      const inside = await doNut(page, ngu, state, LAYER);
      out.push(...inside);
      if (kind === "hop") {
        const gui = inside.find((n) => n.to === "dac" && n.cho === "chan-hop-thoai");
        const record = base.find(
          (n) => n.ten === opener.ten && n.cho === opener.cho && n.mo_hop === null,
        );
        if (record && gui) record.mo_hop = { gui: gui.chu || gui.ten };
      }
    }
    await dongLop(page, before);
  }
  return out;
}

/** Walk one screen as it stands: as opened, its openers, then the record panel of the first row and its openers. */
export async function diMan(page: Page, ngu: Ngu): Promise<NutDo[]> {
  await page.mouse.move(0, 0);
  const opened = await doNut(page, ngu, "mo-man");
  const layers = await moVaDo(page, ngu, opened, null, "");
  const out = [...opened, ...layers];
  const row = page.locator("[data-record-open]").filter({ visible: true }).first();
  if ((await row.count()) > 0) {
    await row.click({ timeout: 3_000 }).catch(() => undefined);
    const panel = page.locator('[data-slot="record-panel"]').filter({ visible: true });
    const shown = await panel
      .first()
      .waitFor({ state: "visible", timeout: 5_000 })
      .then(() => true)
      .catch(() => false);
    if (shown) {
      await page.waitForTimeout(300);
      const inPanel = await doNut(page, ngu, "ho-so", '[data-slot="record-panel"]');
      out.push(
        ...inPanel,
        ...(await moVaDo(page, ngu, inPanel, '[data-slot="record-panel"]', "ho-so ")),
      );
      await page.keyboard.press("Escape");
      await panel
        .first()
        .waitFor({ state: "hidden", timeout: 3_000 })
        .catch(() => undefined);
    }
  }
  return out;
}

/** Every request to the write door that is not a read, from now on (AC-2: the walk presses no write button). */
export function gacGhi(page: Page): string[] {
  const writes: string[] = [];
  page.on("request", (r: Request) => {
    const url = new URL(r.url());
    if (url.pathname.startsWith("/api/v1") && r.method() !== "GET" && r.method() !== "HEAD")
      writes.push(`${r.method()} ${url.pathname}`);
  });
  return writes;
}
