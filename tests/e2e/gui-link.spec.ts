// Row 16 (gui-link) on the sample company, at the four widths. E7 «trang thai»: the five states of Sent in the words of
// the design doc's state table (docs/superpowers/specs/2026-12-08-gui-link-design.md §3), each with no serious axe
// violation in light and in dark. With GUI_LINK_CHUP set, the run also writes one picture per state at 360 and 1440 into
// that folder (the record's evidence); without it nothing lands in _acceptance/. «trang thai · bang hang» walks the
// selection states of Inventory and the send panel states the sample company reaches (it writes no link, so «đang tạo
// link» and «tạo link lỗi» are taken on this lane's Postgres, tests/e2e-db/gui-link.spec.ts, as is «quá 30 căn»: the
// sample has 16 units that may go). E2 «khong gui ra ngoai»: no request leaves the page's own origin while a link is made
// and sent. The device's share sheet and clipboard are stand-ins put on the page before it loads.
// decision:wcag-aa
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { label } from "../../src/modules/company-config";
import { notSendableWhy } from "../../src/modules/sharing";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";
import {
  PICK_PREFIX,
  answer,
  panelOf,
  seen,
  shownCodes,
  standInDevice,
  stripOf,
  tickOf,
} from "./gui-link-chon";
import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady } from "./sua-trang";

const UNIT = label("Unit").toLocaleLowerCase("vi");
const CHUP = process.env["GUI_LINK_CHUP"];
// 1024 too: the number column at the narrowest computer width (the owner looked at it there, 08/12).
const CHUP_AT = new Set(["360", "1024", "1440"]);

const region = (page: Page) => page.locator('[data-slot="data-region"]:visible');
const stateBlock = (page: Page, kind: string) =>
  region(page).locator(`[data-slot="region-state"][data-kind="${kind}"]`);

interface SentState {
  /** The row of the state table. */
  id: string;
  open(page: Page): Promise<void>;
  /** What the state shows, as the state table words it. */
  shown(page: Page): Locator[];
}

/** Opens a Sent address as the sample company's buyer agent (its stand-in role, ?role=, as on Inventory). */
async function openAt(page: Page, href: string): Promise<void> {
  await page.goto(`${href}${href.includes("?") ? "&" : "?"}role=BuyerAgent`);
  await pageReady(page);
  await expect(page.locator("h1")).toBeVisible();
}

const SENT_STATES: SentState[] = [
  {
    id: "ST-sent-loading",
    open: (page) => openAt(page, "/sent?state=loading"),
    shown: (page) => [region(page).locator('[data-slot="region-loading"]')],
  },
  {
    id: "ST-sent-empty",
    open: (page) => openAt(page, "/sent?state=empty"),
    shown: (page) => [
      stateBlock(page, "empty").getByText("Bạn chưa gửi link nào cho khách"),
      // The store's Button drawn as a link keeps the button role (Base UI, nativeButton={false}).
      stateBlock(page, "empty").getByRole("button", { name: SEND_COPY.title(UNIT) }),
    ],
  },
  {
    id: "ST-sent-error",
    open: (page) => openAt(page, "/sent?state=error"),
    shown: (page) => [stateBlock(page, "error")],
  },
  {
    id: "ST-sent-no-results",
    open: async (page) => {
      await openAt(page, "/sent");
      await regionReady(page);
      await region(page)
        .getByRole("textbox", { name: `Lọc cột ${label("RecipientName")}` })
        .fill("không có người nhận nào như thế");
    },
    shown: (page) => [stateBlock(page, "no-match").getByText(GRID_COPY.noMatch.title)],
  },
  {
    id: "ST-sent-denied",
    open: (page) => openAt(page, "/sent?state=forbidden"),
    shown: (page) => [stateBlock(page, "forbidden")],
  },
];

async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test.describe("gui-link · states on the sample company", () => {
  test("trang thai", { tag: "@cho" }, async ({ page }, info) => {
    test.setTimeout(180_000);
    const size = info.project.name;
    const found: Record<string, string[]> = {};
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      for (const state of SENT_STATES) {
        await state.open(page);
        for (const part of state.shown(page)) await expect(part, state.id).toBeVisible();
        const ids = await seriousViolations(page);
        if (ids.length > 0) found[`${state.id} ${colorScheme}`] = ids;
        if (CHUP && CHUP_AT.has(size) && colorScheme === "light") {
          const name = `e7-sent-${state.id.replace("ST-sent-", "")}-${size}.png`;
          await chupAnh(page, { path: join(CHUP, name), fullPage: false });
        }
      }
    }
    expect(found).toEqual({});
  });
});

// ---- Inventory: ticking units and the send panel (Phase B) --------------------------------------------------------

const SENT = label("Sent");
const SAMPLE = sampleInventoryData().current;
const codes = (sendable: boolean) =>
  new Set(
    SAMPLE.filter((l) => (notSendableWhy(l) === null) === sendable).map((l) =>
      String(l.unitNumber),
    ),
  );
// A code held by a unit that may go and by one that may not says neither: it is left out of both.
const SENDABLE_CODES = codes(true);
const NOT_SENDABLE_CODES = codes(false);
const only = (a: Set<string>, b: Set<string>) => new Set([...a].filter((c) => !b.has(c)));
const CAN_GO = only(SENDABLE_CODES, NOT_SENDABLE_CODES);
const CANNOT_GO = only(NOT_SENDABLE_CODES, SENDABLE_CODES);

/** The opacity of the tick box in the row of `code`, on a computer: 0 hidden, 1 shown. */
const tickOpacity = (page: Page, code: string) =>
  tickOf(page, code)
    .first()
    .evaluate((el) => getComputedStyle(el.closest('[data-slot="row-tick"]')!).opacity);

/** The toast times out by itself after 4 s and is taken out of the page once it has faded; 15 s is many times that. */
const TOAST_GONE_MS = 15_000;

/** Resolves when no toast is on the screen. */
async function toastsGone(page: Page): Promise<void> {
  const toasts = page.locator("[data-sonner-toast]");
  await expect(toasts, "the toast of the send has gone").toHaveCount(0, { timeout: TOAST_GONE_MS });
}

async function openInventory(page: Page): Promise<void> {
  await page.goto("/inventory?role=BuyerAgent");
  await pageReady(page);
  await regionReady(page);
}

/** What is wrong with the phone's bar and the card's tick at this width; empty when both fit a finger (E7). */
async function phoneProblems(page: Page, code: string): Promise<string[]> {
  const problems: string[] = [];
  const bar = await stripOf(page, true).boundingBox();
  const nav = await page.locator('[data-slot="app-shell-bottom-bar"]').boundingBox();
  if (!bar || !nav) return ["the bar or the bottom bar is not on the screen"];
  if (bar.y + bar.height > nav.y + 0.5) problems.push("the bar covers the bottom bar");
  for (const t of await stripOf(page, true).locator('[data-slot="touch-target"]').all()) {
    const box = await t.boundingBox();
    if (!box || box.height < 44 || box.width < 44) problems.push("a bar button is under 44 px");
  }
  const tile = await page
    .locator('[data-slot="phone-card-select"]')
    .filter({ has: tickOf(page, code) })
    .boundingBox();
  if (!tile || tile.width < 44 || tile.height < 44) problems.push("the card's tick is under 44 px");
  return problems;
}

test.describe("gui-link · Inventory on the sample company", () => {
  test("trang thai · bang hang", { tag: "@cho" }, async ({ page }, info) => {
    test.setTimeout(300_000);
    const size = info.project.name;
    const phone = Number(size) < 768;
    await standInDevice(page);
    const found: Record<string, string[]> = {};
    // Each state is measured at rest: its entrances finished (a toast fades in), the pointer off the button just
    // pressed (a button drawn where it was shows its hover colour) — except the hover state itself. A toast is on the
    // screen for 4 s and then fades out in 0.2–0.4 s, which no animation running at this moment announces; a state
    // that is not the toast's own is measured once the toast has gone (the one «inventory-open» light of 1440, red once
    // in a 27-minute run on the button of the toast of the send, green three times alone).
    const at = async (id: string, colorScheme: string) => {
      if (id !== "inventory-hover") await page.mouse.move(0, 0);
      if (id !== "inventory-sent") await toastsGone(page);
      await dungYen(page);
      const ids = await seriousViolations(page);
      if (ids.length > 0) found[`${id} ${colorScheme}`] = ids;
      if (CHUP && CHUP_AT.has(size) && colorScheme === "light")
        await chupAnh(page, { path: join(CHUP, `e7-${id}-${size}.png`), fullPage: false });
    };
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await openInventory(page);
      const shown = await shownCodes(page);
      const go = shown.filter((c) => CAN_GO.has(c)).slice(0, 2);
      // The unit that may not go is taken near the second one: ticking that one scrolls it into view, and the grid
      // drops rows far above it.
      const second = shown.indexOf(go[1] ?? "");
      const stay =
        shown.slice(second).find((c) => CANNOT_GO.has(c)) ?? shown.find((c) => CANNOT_GO.has(c));
      expect(go, "two units that may go are shown").toHaveLength(2);
      expect(stay, "a unit that may not go is shown").toBeDefined();
      const [a, b] = go as [string, string];

      // ST-inv-none: numbers, no strip; on a computer the boxes hide until a row is hovered.
      await expect(page.locator('[data-slot="send-strip"]')).toHaveCount(0);
      if (!phone) {
        expect(await tickOpacity(page, a)).toBe("0");
        await expect(
          page.locator('[data-slot="row-number"]').filter({ visible: true }).first(),
        ).toBeVisible();
        await expect(page.locator('[data-slot="row-number-sign"]')).toBeVisible();
      }
      await at("inventory-none", colorScheme);

      // ST-inv-hover (computer): the hovered row shows its box where its number was.
      if (!phone) {
        const row = page.locator("tr[data-row-id]").filter({ has: tickOf(page, a) });
        // The pointer rests on the code cell, pinned so nothing scrolls: the row's open button covers its number (VP11-2).
        await row.locator("td").nth(1).hover();
        await expect.poll(() => tickOpacity(page, a)).toBe("1");
        await expect(row.locator('[data-slot="row-number"]')).toHaveCSS("visibility", "hidden");
        await at("inventory-hover", colorScheme);
      }

      // ST-inv-selecting: two units ticked, the strip counts them, every row shows its box.
      await tickOf(page, a).click();
      await tickOf(page, b).click();
      const strip = stripOf(page, phone);
      await expect(strip.getByRole("status")).toContainText(SEND_COPY.stripPicked(2, UNIT));
      await expect(strip.getByRole("button", { name: SEND_COPY.sendToCustomer(2) })).toBeVisible();
      await expect(strip.getByRole("button", { name: SEND_COPY.clear })).toBeVisible();
      // The grid draws only the rows near the view: ticking b scrolled a's row out of it. Bring it back to read its box,
      // then return, so the unit taken near b below is still drawn.
      const scroller = page
        .locator('[data-slot="data-grid-scroll-area"] [data-slot="scroll-area-viewport"]')
        .filter({ visible: true })
        .first();
      const scrolledTo = phone ? 0 : await scroller.evaluate((el) => el.scrollTop);
      if (!phone) await scroller.evaluate((el) => el.scrollTo({ top: 0 }));
      await expect(tickOf(page, a)).toHaveAttribute("aria-checked", "true");
      if (!phone) {
        // The boxes take the numbers' place (AC-7): no row shows its number, the header shows its box and no «#».
        await expect(
          page.locator('[data-slot="row-number"]').filter({ visible: true }),
        ).toHaveCount(0);
        await expect(
          page.locator('[data-slot="row-number-sign"]').filter({ visible: true }),
        ).toHaveCount(0);
        await expect(
          page.locator('[data-slot="row-tick-all"]').filter({ visible: true }),
        ).toHaveCount(1);
        // Any row not ticked shows its box now (ticking may have scrolled the first rows away).
        await page.mouse.move(0, 0);
        const unticked = page
          .getByRole("checkbox", { name: new RegExp(`^${PICK_PREFIX}`), checked: false })
          .filter({ visible: true })
          .first();
        expect(
          await unticked.evaluate(
            (el) => getComputedStyle(el.closest('[data-slot="row-tick"]')!).opacity,
          ),
        ).toBe("1");
        // One column of boxes: the header's box stands on the same line as the rows' boxes (the owner 08/12 saw the
        // header's box 4 px to the right of the rows').
        const left = (el: Element) => el.getBoundingClientRect().left;
        const headerLeft = await page
          .locator('[data-slot="row-tick-all"]')
          .filter({ visible: true })
          .evaluate(left);
        const rowLeft = await tickOf(page, a).evaluate(left);
        expect(
          Math.abs(headerLeft - rowLeft),
          `header box at ${headerLeft}, row box at ${rowLeft}`,
        ).toBeLessThan(1);
      } else {
        expect(await phoneProblems(page, a)).toEqual([]);
      }
      if (!phone) await scroller.evaluate((el, top) => el.scrollTo({ top }), scrolledTo);
      await at("inventory-selecting", colorScheme);

      // ST-inv-not-sendable: a unit that may not go is ticked too; it is counted apart and left out of the button.
      await tickOf(page, stay!).click();
      await expect(strip.getByRole("status")).toContainText(SEND_COPY.stripPicked(3, UNIT));
      await expect(strip.getByRole("status")).toContainText(SEND_COPY.stripNotSendable(1, UNIT));
      await at("inventory-not-sendable", colorScheme);

      // ST-send-ready: the panel lists the two units and says why the third does not go.
      await strip.getByRole("button", { name: SEND_COPY.sendToCustomer(2) }).click();
      const panel = panelOf(page);
      await expect(panel).toBeVisible();
      await expect(panel.locator('[data-slot="send-unit"]')).toHaveCount(2);
      await expect(panel.locator('[data-slot="send-excluded"]')).toHaveText(
        new RegExp(`^${stay} không gửi được vì `),
      );
      await expect(page.getByRole("button", { name: SEND_COPY.create })).toBeVisible();
      await at("send-ready", colorScheme);

      // ST-send-created: the link of the sample company, «Gửi» the main button.
      await page.getByLabel(SEND_COPY.recipient).fill("[Tên]");
      await page.getByRole("button", { name: SEND_COPY.create }).click();
      const link = panel.locator('[data-slot="send-link"]');
      await expect(link).toHaveValue(/\/s\/MAU[A-Za-z0-9]{19}$/);
      await expect(page.getByRole("button", { name: SEND_COPY.send, exact: true })).toBeVisible();
      await at("send-created", colorScheme);

      // ST-send-cancelled: the share sheet closed; «Gửi lại».
      await answer(page, "cancel");
      await page.getByRole("button", { name: SEND_COPY.send, exact: true }).click();
      await expect(page.getByRole("button", { name: SEND_COPY.resend })).toBeVisible();
      await at("send-cancelled", colorScheme);

      // ST-send-copied: no share sheet; the message and link are copied, the panel stays and says to paste them.
      await answer(page, "copy");
      await page.getByRole("button", { name: SEND_COPY.resend }).click();
      await expect(panel.locator('[data-slot="send-notice"]')).toHaveText(SEND_COPY.copied);
      await at("send-copied", colorScheme);

      // ST-inv-sent: sent from the share sheet; the panel closes, no tick is left, the toast leads to Sent.
      const url = await link.inputValue();
      await answer(page, "share");
      // «Gửi» sits in the panel's footer, outside its body.
      await page.locator('[data-slot="send-share"]').filter({ visible: true }).click();
      await expect(panel).toHaveCount(0);
      await expect(page.getByText(SEND_COPY.sent(SENT, 2, UNIT, "[Tên]"))).toBeVisible();
      await expect(page.getByRole("button", { name: SEND_COPY.viewSent(SENT) })).toBeVisible();
      await expect(page.locator('[data-slot="send-strip"]')).toHaveCount(0);
      const shares = (await seen(page)).filter((s) => s.kind === "share");
      expect(shares.length).toBeGreaterThanOrEqual(2);
      expect([...new Set(shares.map((s) => s.url))], "one link shared").toEqual([url]);
      await at("inventory-sent", colorScheme);

      // The open record's row (the owner 08/12 15:32 «Làm dấu rõ hơn»): opened from its code, it keeps its number and
      // is drawn apart, its tint and its 4 px edge; no open button stands in the number column.
      if (!phone) {
        // a's row went out of the drawn rows again while b, then stay, were ticked: bring it back to open it.
        await scroller.evaluate((el) => el.scrollTo({ top: 0 }));
        await page
          .locator(`[data-record-open]`, { hasText: new RegExp(`^${a}$`) })
          .first()
          .click();
        await expect(page.locator('[data-slot="record-panel"]')).toBeVisible();
        await expect(page.locator("[data-record-open-row]")).toHaveCount(1);
        await expect(page.locator('[data-slot="row-open"]')).toHaveCount(0);
        await at("inventory-open", colorScheme);
        await page.keyboard.press("Escape");
        await expect(page.locator('[data-slot="record-panel"]')).toHaveCount(0);
      }
    }
    expect(found).toEqual({});
  });
});

// The proof of the Sent screen sets it beside its reference screen, Inventory, at the grid family's widths, on the same
// sample data (design/patterns/luoi.md, «Khổ so»). Taken only with the capture flag.
test.describe("gui-link · Sent beside its reference screen", () => {
  test("anh canh man mau", async ({ page }, info) => {
    test.skip(!CHUP, "pictures are taken with GUI_LINK_CHUP");
    const size = info.project.name;
    for (const [id, path] of [
      ["sent", "/sent?role=BuyerAgent"],
      ["inventory", "/inventory?role=BuyerAgent"],
    ] as const) {
      await page.goto(path);
      await pageReady(page);
      await regionReady(page);
      await page.mouse.move(0, 0);
      await dungYen(page);
      await chupAnh(page, { path: join(CHUP!, `${id}-${size}.png`), fullPage: false });
    }
  });
});

test.describe("gui-link · nothing leaves the page", () => {
  test("khong gui ra ngoai", async ({ page }, info) => {
    test.skip(info.project.name !== "360", "measured at 360");
    test.setTimeout(120_000);
    await standInDevice(page);
    const origin = new URL(info.project.use.baseURL!).origin;
    const away: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      if (new URL(url).origin !== origin) away.push(url);
    });
    await openInventory(page);
    const [a] = (await shownCodes(page)).filter((c) => CAN_GO.has(c));
    await tickOf(page, a!).click();
    await stripOf(page, true)
      .getByRole("button", { name: SEND_COPY.sendToCustomer(1) })
      .click();
    await page.getByRole("button", { name: SEND_COPY.create }).click();
    await page.getByRole("button", { name: SEND_COPY.send, exact: true }).click();
    await expect(page.getByText(SEND_COPY.sent(SENT, 1, UNIT))).toBeVisible();
    expect(away).toEqual([]);
  });
});
