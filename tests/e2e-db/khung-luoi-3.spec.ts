// decision:record-panel
// Row VP10-3 (record _acceptance/khung-luoi-va-ngan-chi-tiet-3), the signed-in lane on this lane's Postgres:
//   AC-5 · busy save      — E5: every save button of rule (e) is off and reads «Đang lưu…» while its write is held,
//                           a second press sends nothing, and it is back to its words once the write returns; one 500.
//   AC-7 · save row       — E8: on a phone a changed saved view puts «Lưu thay đổi» and «Lưu thành mới» on a row of
//                           their own under the tool row (Hỏi-9).
//   AC-2b · toolbar order — AC-2's two changed-view cases (1024, 1440); not picked by E2's `-g "AC-2 · "`.
// Every measure returns what is wrong; each one has a red case on the real page with its message pinned, and every test
// counts its cases against the list written here. Test data only: «[Tên]» and 0900 000 0xx.
import {
  expect,
  test,
  type Browser,
  type ElementHandle,
  type Locator,
  type Page,
  type Route,
  type TestInfo,
} from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { label } from "../../src/modules/company-config";
import { LAYER_COPY, layerPartHref } from "../../src/modules/company-config/ui/copy";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";
import { ASK_COPY } from "../../src/modules/listings/ui/ask-copy";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";
import { HISTORY_COPY } from "../../src/modules/listings/ui/history-copy";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { answerable } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { pageReady, suaTrang, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { DISPLAY, tickDisplay } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";

// A press that finds nothing fails in 30 s, not when the test's own budget runs out.
test.use({ actionTimeout: 30_000 });

/** Rule (e): the one busy wording, with the one-character ellipsis. */
const BUSY = "Đang lưu…";
const HEIGHT = { 360: 800, 414: 896, 1024: 768, 1440: 900 } as const;
type Width = keyof typeof HEIGHT;
const PHONE_BELOW = 768;
/** How long a press gets to turn its button busy, and a held write gets to come back to the page. */
const BUSY_WAIT_MS = 3_000;
const AFTER_WAIT_MS = 20_000;
/** A second press that sends a write sends it within this time; nothing to wait for otherwise. */
const SECOND_PRESS_WAIT_MS = 500;

const DATA = sampleInventoryData();
const OPEN_STATUSES = ["Incomplete", "Active", "Pending", "Hold"];

// Every test walks its own widths, so it runs once, in the 1440 project.
test.beforeEach(({ page }, info) => {
  void page;
  test.skip(info.project.name !== "1440", "the matrix sets its own widths");
});

function assertCount(measured: number, wanted: number, what: string): void {
  if (measured !== wanted) throw new Error(`measured ${measured} of ${wanted} ${what}`);
}

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ─── the company ─────────────────────────────────────────────────────────────────────────────────────────────────────

interface Person {
  id: string;
  email: string;
}

interface World {
  company: string;
  /** P, a list agent keeping the sample's «viewer» units. */
  agent: Person;
  /** A, the company admin. */
  admin: Person;
  /** W, a list agent whose roles A changes. */
  witness: Person;
  /** P's units on offer with a price, by id: every one of them is on P's Today. */
  mine: string[];
  /** An open listing someone else keeps. */
  other: string;
  /** A contact P made. */
  contact: string;
  /** A saved view of P's on the inventory. */
  view: string;
}

async function member(company: string, tag: string, role: string, stamp: string): Promise<Person> {
  const email = `kl3-${tag}-${stamp}@example.test`;
  const id = (
    await owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, `[Tên] ${tag.toUpperCase()}`],
    )
  ).rows[0]!.id;
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company, id, `[Tên] ${tag.toUpperCase()}`, [role]],
  );
  return { id, email };
}

async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU khung lưới ${stamp}]`,
    ])
  ).rows[0]!.id;
  const agent = await member(company, "p", "ListAgent", stamp);
  const admin = await member(company, "a", "CompanyAdmin", stamp);
  const witness = await member(company, "w", "ListAgent", stamp);
  await seedSampleInventory(owner, company, { id: agent.id, name: "[Tên] P" });
  // As tests/e2e-db/hom-nay.spec.ts: every unit P keeps has a price that stood still for 20 days, so it is on Today.
  await owner.query("alter table listings disable trigger listings_price_set_at");
  try {
    await owner.query(
      `update listings set list_price = 3000000000
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active' and list_price is null`,
      [company, agent.id],
    );
    await owner.query(
      `update listings set price_set_at = now() - interval '20 days', last_confirmed_at = null
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'`,
      [company, agent.id],
    );
  } finally {
    await owner.query("alter table listings enable trigger listings_price_set_at");
  }
  const mine = (
    await owner.query<{ id: string }>(
      `select id from listings where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'
        order by id`,
      [company, agent.id],
    )
  ).rows.map((r) => r.id);
  if (mine.length < 4) throw new Error(`P keeps ${mine.length} units on offer, the cases need 4`);
  const kept = DATA.current.find(
    (l) => OPEN_STATUSES.includes(l.standardStatus) && DATA.keepers[l.id]?.kind === "other",
  )!;
  const contact = crypto.randomUUID();
  await owner.query(
    `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
     values ($1, $2, '[Tên] Khách E5', '{Buyer}', '0900000045', '0900000045', $3, $3)`,
    [contact, company, agent.id],
  );
  const view = (
    await owner.query<{ id: string }>(
      `insert into saved_view (company_id, user_id, screen, name, view)
       values ($1, $2, 'inventory', '[MAU] Góc nhìn E5', $3) returning id`,
      [company, agent.id, JSON.stringify({ filters: {}, sort: [], grouped: false, hidden: [] })],
    )
  ).rows[0]!.id;
  return {
    company,
    agent,
    admin,
    witness,
    mine,
    other: companyListingId(company, kept.id),
    contact,
    view,
  };
}

/** The unit code of one of the company's listings, read from the sample it was loaded from. */
function unitNumberOf(w: World, id: string): string {
  const sample = DATA.current.find((l) => companyListingId(w.company, l.id) === id)!;
  const upi = DATA.listingUnits.find((x) => x.listingId === sample.id)!.upi;
  return DATA.units.find((u) => u.upi === upi)!.unitNumber;
}

// ─── pages ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The dev server's «N» badge sits over the buttons at the bottom right; a production build draws none. Hidden as
 * tests/e2e-db/hom-nay.spec.ts hides it: a style in the head, which changes no node React hydrates.
 */
async function hideDevBadge(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const add = () => {
      const style = document.createElement("style");
      style.textContent = "nextjs-portal { display: none !important; }";
      document.head.append(style);
    };
    if (document.head) add();
    else document.addEventListener("DOMContentLoaded", add, { once: true });
  });
}

async function size(page: Page, width: Width): Promise<void> {
  await page.setViewportSize({ width, height: HEIGHT[width] });
}

async function gotoReady(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  if (await page.locator('[data-slot="data-region"]').count()) await regionReady(page);
  await pageReady(page);
}

async function openRecord(page: Page, id: string): Promise<void> {
  await gotoReady(page, `/inventory?record=${encodeURIComponent(id)}`);
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute("data-record-id", id);
}

const visible = (l: Locator) => l.filter({ visible: true }).first();
let typed = 0;
/** A different value at each call, so every save has something to write. */
const next = () => (typed += 1);

/** Types into a box until it stays: the grid may draw its filter row again once it has measured itself. */
async function fillStays(page: Page, box: Locator, value: string): Promise<void> {
  await expect(async () => {
    await box.fill(value);
    await page.waitForTimeout(300);
    await expect(box).toHaveValue(value, { timeout: 100 });
  }).toPass();
}

// ─── AC-5 · busy save ────────────────────────────────────────────────────────────────────────────────────────────────

/** A write held until the test lets it go, and how many such writes the page sent. */
interface Hold {
  sent(): Promise<number>;
  release(answer?: "pass" | 500): Promise<void>;
  stop(): Promise<void>;
}

/** Holds every `methods` request to `url` (a Playwright glob) until released; then they go on, or answer 500. */
async function holdRoute(page: Page, url: string, methods: readonly string[]): Promise<Hold> {
  let sent = 0;
  let open: (answer: "pass" | 500) => void = () => {};
  const gate = new Promise<"pass" | 500>((resolve) => (open = resolve));
  const handler = async (route: Route) => {
    if (!methods.includes(route.request().method())) return route.fallback();
    sent += 1;
    if ((await gate) === 500)
      return route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "fault" }),
      });
    return route.continue();
  };
  await page.route(url, handler);
  return {
    sent: async () => sent,
    release: async (answer = "pass") => open(answer),
    stop: () => page.unroute(url, handler),
  };
}

/** The device's share sheet, held open until released (the report's «write»); installed before the page loads. */
async function holdShares(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __shares: number; __shareGate?: () => void };
    w.__shares = 0;
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: () => {
        w.__shares += 1;
        return new Promise<void>((resolve) => (w.__shareGate = resolve));
      },
    });
  });
}

async function shareHold(page: Page): Promise<Hold> {
  return {
    sent: () => page.evaluate(() => (window as unknown as { __shares: number }).__shares),
    release: async () => {
      await page.evaluate(() =>
        (window as unknown as { __shareGate?: () => void }).__shareGate?.(),
      );
    },
    stop: async () => {},
  };
}

interface ButtonState {
  gone: boolean;
  disabled: boolean;
  name: string;
}

async function readButton(h: ElementHandle<HTMLElement | SVGElement>): Promise<ButtonState> {
  return h
    .evaluate((el) => {
      const b = el.getBoundingClientRect();
      return {
        gone: !el.isConnected || b.width === 0 || b.height === 0,
        disabled: el.hasAttribute("disabled"),
        name: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " "),
      };
    })
    .catch(() => ({ gone: true, disabled: false, name: "" }));
}

/** What is wrong with a save button while its write is held. */
function heldProblems(name: string, s: ButtonState): string[] {
  if (s.gone) return [`«${name}» left the page while saving`];
  const out: string[] = [];
  if (!s.disabled) out.push(`«${name}» stays enabled while saving`);
  if (s.name !== BUSY)
    out.push(
      s.disabled
        ? `«${name}» is disabled but reads «${s.name}», wanted «${BUSY}»`
        : `«${name}» reads «${s.name}» while saving, wanted «${BUSY}»`,
    );
  return out;
}

/** What is wrong once the write came back: the button is back to its words and on, or left with its surface. */
function afterProblems(name: string, words: string, s: ButtonState, mayClose: boolean): string[] {
  if (s.gone) return mayClose ? [] : [`«${name}» is gone after the write returned`];
  const out: string[] = [];
  if (s.disabled) out.push(`«${name}» stays disabled after the write returned`);
  if (s.name !== words)
    out.push(`«${name}» reads «${s.name}» after the write returned, wanted «${words}»`);
  return out;
}

async function until(page: Page, ok: () => Promise<boolean>, timeout: number): Promise<void> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline && !(await ok())) await page.waitForTimeout(50);
}

type Pressed = Locator | { press: Locator; waits: Locator };

interface BusyCase {
  /** The button, as the messages name it: its words, then where it is. */
  name: string;
  widths: readonly Width[];
  who: "agent" | "admin";
  /** Opens the surface and makes the change; returns the button, ready to press, or that and the button that then waits. */
  open: (page: Page, w: World, width: Width) => Promise<Pressed>;
  /** Starts holding the button's write. */
  hold: (page: Page) => Promise<Hold>;
  /** Whether the surface closes once the write went through (a dialog, a sheet, an edit state). */
  closes: boolean;
}

interface Press {
  /** Runs while the write is held, before the button is read (the red cases change the page here). */
  whileHeld?: () => Promise<void>;
  answer?: "pass" | 500;
}

/** Presses the button, reads it while its write is held, presses again, lets the write go and reads it again. */
async function busyProblems(page: Page, c: BusyCase, button: Pressed, how: Press = {}) {
  const { press, waits } = "waits" in button ? button : { press: button, waits: button };
  await expect(press).toBeEnabled();
  const h = (await waits.elementHandle())!;
  const words = (await readButton(h)).name;
  const hold = await c.hold(page);
  const out: string[] = [];
  try {
    await press.click();
    await until(page, async () => (await hold.sent()) >= 1, AFTER_WAIT_MS);
    if ((await hold.sent()) === 0) return [`«${c.name}» sent no write`];
    await until(
      page,
      async () => {
        const s = await readButton(h);
        return s.disabled && s.name === BUSY;
      },
      BUSY_WAIT_MS,
    );
    await how.whileHeld?.();
    out.push(...heldProblems(c.name, await readButton(h)));
    // A second press on the same spot: a disabled button takes no click, so nothing more is sent.
    await h.click({ force: true, timeout: BUSY_WAIT_MS }).catch(() => {});
    await page.waitForTimeout(SECOND_PRESS_WAIT_MS);
    const sent = await hold.sent();
    if (sent !== 1) out.push(`«${c.name}» sent ${sent} writes for two presses, wanted 1`);
    await hold.release(how.answer ?? "pass");
    await until(
      page,
      async () => {
        const s = await readButton(h);
        return s.gone || s.name !== BUSY;
      },
      AFTER_WAIT_MS,
    );
    out.push(...afterProblems(c.name, words, await readButton(h), c.closes && !how.answer));
    return out;
  } finally {
    await hold.release("pass");
    await hold.stop();
  }
}

const listingWrites = (page: Page) => holdRoute(page, "**/api/v1/listings/*", ["PATCH"]);
/** What holds the results of a call: the record's frame on a computer, a sheet of its own on a phone. */
const panelOf = (page: Page) =>
  page
    .locator('[role="dialog"], [data-slot="record-panel"]')
    .filter({ has: page.locator('[data-slot="call-result"]') })
    .last();

/** «Ghi cuộc gọi» opens the call: from Today in the record's frame on a computer, from the record's foot in a sheet on a phone. */
async function openCallResult(page: Page, w: World, width: Width, phoneListing: string) {
  if (width >= PHONE_BELOW) {
    await gotoReady(page, "/");
    const card = visible(page.locator('[data-slot="today-list"] [data-listing]'));
    const id = (await card.getAttribute("data-listing"))!;
    await card.getByRole("button", { name: /^Ghi cuộc gọi · / }).click();
    await expect(panelOf(page)).toBeVisible();
    return id;
  }
  await openRecord(page, phoneListing);
  await visible(page.locator('[data-slot="record-call-open"]')).click();
  await expect(panelOf(page)).toBeVisible();
  return phoneListing;
}

/** The button that saves the open call. */
const callSave = (page: Page, width: Width) =>
  width >= PHONE_BELOW
    ? page.locator('[data-slot="call-save"]')
    : panelOf(page).getByRole("button", { name: CALL_COPY.save, exact: true });

async function priceOf(id: string): Promise<number> {
  return Number(
    (
      await owner.query<{ p: string }>("select list_price::text as p from listings where id = $1", [
        id,
      ])
    ).rows[0]!.p,
  );
}

/**
 * One of P's units on offer that P has not told of this outcome yet: the same call on the same unit within minutes is asked
 * about, and its save would not close.
 */
async function notCalled(w: World, outcome: "PriceKept" | "PriceLowered"): Promise<string> {
  const { rows } = await owner.query<{ id: string }>(
    `select l.id from listings l
      where l.id = any($1::uuid[]) and l.standard_status = 'Active'
        and not exists (select 1 from owner_calls c where c.listing_id = l.id and c.outcome = $2)
      order by l.id limit 1`,
    [w.mine, outcome],
  );
  if (!rows[0]) throw new Error(`every unit of P has a call «${outcome}» already`);
  return rows[0].id;
}

const money = (value: number) => new Intl.NumberFormat("vi-VN").format(value);

/**
 * The fourteen save buttons of AC-5: the eight of design.md «Nút lưu theo luật (e)», the five already right and
 * «Lưu cuộc gọi» of row 14a (merged on this branch, src/modules/listings/ui/record-parts/call-mode.tsx). A button that a
 * width does not have is measured on the width that has it: quick edit is a phone's (row 3d), the call mode needs a work
 * area of 800 (row 14a); on a phone the same «Ghi cuộc gọi» opens the call result panel, measured as its own case.
 */
const CASES: readonly BusyCase[] = [
  {
    name: "Lưu · chi tiết hồ sơ",
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: listingWrites,
    open: async (page, w) => {
      await openRecord(page, w.mine[0]!);
      const edit = visible(page.locator('[data-slot="record-edit"]'));
      await edit.scrollIntoViewIfNeeded();
      await edit.click();
      await visible(page.locator('input[data-edit-field="financing"]')).fill(`[MAU] Vay ${next()}`);
      return visible(page.locator('[data-slot="record-edit-save"]'));
    },
  },
  {
    name: `${CALL_COPY.save} · kết quả cuộc gọi`,
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: listingWrites,
    open: async (page, w, width) => {
      await openCallResult(page, w, width, await notCalled(w, "PriceKept"));
      await panelOf(page)
        .getByRole("button", { name: /Giữ giá/ })
        .click();
      return callSave(page, width);
    },
  },
  {
    name: `${CALL_COPY.confirmPrice} · kết quả cuộc gọi`,
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: listingWrites,
    open: async (page, w, width) => {
      const id = await openCallResult(page, w, width, await notCalled(w, "PriceLowered"));
      const panel = panelOf(page);
      await panel.getByRole("button", { name: /Hạ giá/ }).click();
      // Half the price: more than 20 %, so the panel asks once more before it writes.
      await panel.getByLabel(CALL_COPY.newPrice).fill(String(Math.round((await priceOf(id)) / 2)));
      await callSave(page, width).click();
      const confirm = panel.getByRole("button", { name: CALL_COPY.confirmPrice });
      // A press right after the question came up is not its answer (row NQ-C): this one is made after reading it.
      await answerable(confirm);
      // In the frame the question goes as it is answered, and the save button beside it is the one that waits.
      return width >= PHONE_BELOW ? { press: confirm, waits: callSave(page, width) } : confirm;
    },
  },
  {
    name: "Lưu · sửa nhanh",
    widths: [360],
    who: "agent",
    closes: true,
    hold: listingWrites,
    open: async (page, w) => {
      await openRecord(page, w.mine[0]!);
      await visible(page.locator('[data-slot="quick-edit-price-tap"]')).click();
      const input = page.locator('[data-slot="quick-edit-price-input"]');
      await expect(input).toBeFocused();
      const was = Number((await input.inputValue()).replace(/\D/g, ""));
      await input.fill(money(was + 100_000_000));
      return page.locator('[data-slot="quick-edit-save"]');
    },
  },
  {
    name: "Đổi trạng thái · ô sửa tại chỗ",
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: listingWrites,
    open: async (page, w, width) => {
      // A move to Closed asks for the close price and date in row 4's dialog; one unit per width, Closed is final.
      const id = width >= PHONE_BELOW ? w.mine[2]! : w.mine[3]!;
      if (width >= PHONE_BELOW) {
        // As tests/e2e-db/lich-su-cua-can.spec.ts: the unit's address puts its row on screen; its record is closed.
        await page.goto(`/inventory?unit=${encodeURIComponent(unitNumberOf(w, id))}`);
        await page.waitForLoadState("networkidle");
        const record = page.locator('[data-slot="record-panel"]');
        if (
          await record.waitFor({ timeout: 3_000 }).then(
            () => true,
            () => false,
          )
        ) {
          await page.keyboard.press("Escape");
          await expect(record).toHaveCount(0);
        }
        await regionReady(page);
        await pageReady(page);
        const cell = page.locator(
          `[data-slot="data-region-body"] tbody tr[data-row-id="${id}"] td[data-col-id="Listing.standardStatus"]`,
        );
        await cell.scrollIntoViewIfNeeded();
        await cell.click({ position: { x: 3, y: 3 } });
        await page.keyboard.press("F2");
        await page.locator('[data-slot="cell-editor"] [data-status-option="Closed"]').click();
      } else {
        await openRecord(page, id);
        await visible(page.locator('[data-slot="quick-edit-status-tap"]')).click();
        await page.locator('[data-status-option="Closed"]').click();
      }
      const dialog = page.locator('[data-slot="status-dialog"]');
      await expect(dialog).toBeVisible();
      await answerable(dialog.locator('button[type="submit"]'));
      return dialog.locator('button[type="submit"]');
    },
  },
  {
    name: `${ASK_COPY.report.submit} · ${label("ReportUnitError")}`,
    widths: [1440, 360],
    who: "agent",
    closes: false,
    hold: shareHold,
    open: async (page, w) => {
      await openRecord(page, w.other);
      await visible(page.getByRole("button", { name: label("ReportUnitError") })).click();
      const dialog = page.locator('[data-slot="report-unit-error"]');
      await dialog.getByLabel(ASK_COPY.report.right).fill("72 m²");
      return dialog.locator('button[type="submit"]');
    },
  },
  {
    name: "Lưu · Thành viên",
    widths: [1440, 360],
    who: "admin",
    closes: true,
    hold: (page) => holdRoute(page, "**/api/v1/members/*/roles", ["PUT", "PATCH", "POST"]),
    open: async (page, w) => {
      await gotoReady(page, "/settings/members");
      await expect(page.locator('[data-state="ready"]')).toBeVisible();
      await page
        .locator(`[data-member="${w.witness.email}"]`)
        .getByRole("button", { name: /^Việc với / })
        .click();
      // Row 18c (option B): «Đổi vai» is an item of the row's «…».
      await page.getByRole("menuitem", { name: label("ChangeRoles"), exact: true }).click();
      const dialog = page.locator('[data-slot="roles-dialog"]');
      await dialog.getByRole("checkbox", { name: label("TeamLead"), exact: true }).click();
      return dialog.locator('button[type="submit"]');
    },
  },
  {
    name: `${label("SaveCompanyLabel")} · Cấu hình công ty`,
    widths: [1440, 360],
    who: "admin",
    closes: true,
    hold: (page) => holdRoute(page, "**/api/v1/company-layer/labels", ["POST"]),
    open: async (page, _w, width) => {
      await gotoReady(page, layerPartHref("labels"));
      await expect(page.locator('[data-part="labels"][data-state="ready"]')).toBeVisible();
      await visible(page.getByRole("button", { name: label("AddCompanyLabel") })).click();
      const dialog = page.locator('[data-slot="label-dialog"]');
      // One concept per width: a concept has one company label, a second would be refused.
      const concept = width >= PHONE_BELOW ? "LastConfirmedAt" : "LivingArea";
      await dialog.getByLabel(LAYER_COPY.conceptLabel, { exact: true }).click();
      await page.getByRole("option", { name: label(concept), exact: true }).click();
      await dialog.getByLabel(LAYER_COPY.wordsLabel).fill(`[MAU] Nhãn ${next()}`);
      return dialog.locator('button[type="submit"]');
    },
  },
  {
    name: `${label("SaveViewChanges")} · góc nhìn`,
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: (page) => holdRoute(page, "**/api/v1/saved-views/*", ["PATCH"]),
    open: async (page, w, width) => {
      await gotoReady(page, `/inventory?view=${encodeURIComponent(w.view)}`);
      // A value of its own per width: the first width's save stored its own.
      await filterBuildings(page, width, width >= PHONE_BELOW ? "S1.01" : "S1.02");
      const button = visible(page.locator('[data-slot="save-view-changes"]'));
      await expect(button).toBeVisible();
      return button;
    },
  },
  {
    name: `${HISTORY_COPY.confirm} · khe hồ sơ`,
    widths: [1440, 360],
    who: "agent",
    closes: false,
    hold: listingWrites,
    open: async (page, w) => {
      await openRecord(page, w.mine[0]!);
      const button = visible(page.locator('[data-action-key="confirm"]'));
      await button.scrollIntoViewIfNeeded();
      return button;
    },
  },
  {
    name: label("SaveContact"),
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: (page) => holdRoute(page, "**/api/v1/contacts/*", ["PATCH"]),
    open: async (page, w) => {
      await gotoReady(page, `/contacts?record=${encodeURIComponent(w.contact)}`);
      const record = page.locator('[data-slot="contact-record"]');
      await record.getByRole("button", { name: label("Edit") }).click();
      await expect(record).toHaveAttribute("data-record-mode", "edit");
      await record
        .getByLabel(label("ContactNotes"), { exact: true })
        .fill(`[Tên] ghi chú ${next()}`);
      return visible(page.locator('[data-slot="record-edit-save"]'));
    },
  },
  {
    name: `${OWNER_COPY.save} · chủ nhà`,
    widths: [1440, 360],
    who: "agent",
    closes: true,
    hold: (page) => holdRoute(page, "**/api/v1/listings/*/owners", ["POST"]),
    open: async (page, w) => {
      await openRecord(page, w.mine[0]!);
      const head = page.locator('[data-slot="record-owner"] [data-slot="record-section-header"]');
      await head.getByRole("button", { name: label("AddListingOwner") }).click();
      const n = next();
      await page.getByLabel(label("OwnerName"), { exact: true }).fill(`[Tên] Chủ ${n}`);
      await page
        .getByLabel(label("OwnerPhone"), { exact: true })
        .fill(`0900 000 0${String(40 + (n % 10)).padStart(2, "0")}`);
      return head.getByRole("button", { name: OWNER_COPY.save, exact: true });
    },
  },
  {
    name: "Lưu · thuế phí",
    widths: [1440, 360],
    who: "admin",
    closes: false,
    hold: (page) => holdRoute(page, "**/api/v1/company/fee-schedule", ["PUT"]),
    open: async (page, _w, width) => {
      await gotoReady(page, "/settings/fee-schedule");
      await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
      // A rate of its own per width: the same schedule again has nothing to save and sends nothing.
      await page
        .locator('[data-fee="brokerage"]')
        .getByRole("textbox")
        .fill(width >= PHONE_BELOW ? "1,6" : "1,7");
      return page.locator('[data-slot="fee-save"]');
    },
  },
  {
    name: "Lưu cuộc gọi",
    widths: [1440],
    who: "agent",
    closes: true,
    hold: listingWrites,
    open: async (page, w) => {
      await openRecord(page, await notCalled(w, "PriceKept"));
      await visible(page.locator('[data-slot="record-call-open"]')).click();
      await expect(page.locator('[data-record-mode="call"]')).toBeVisible();
      await expect(page.locator('[data-slot="call-result"]')).toBeFocused();
      await page.keyboard.press("g");
      return page.locator('[data-slot="call-save"]');
    },
  },
];

/**
 * Left out by name (E5's fallback when the row's area is not widened). The supervisor widened it to the members screen
 * and the company layer (their copy files are in the row's area, fixed in 51b25f4d), so nothing is left out and all 14
 * buttons are measured. A name put here would be skipped and printed, with the row that measures it instead.
 */
const LOAI_CO_TEN: readonly string[] = [];

/** On a phone through the filter sheet, from 768 in the filter row: the building filter of the region. */
async function filterBuildings(page: Page, width: Width, value: string): Promise<void> {
  if (width >= PHONE_BELOW) {
    const box = visible(
      page.locator('[data-slot="data-region"]').getByLabel(`Lọc cột ${label("Building")}`),
    );
    await fillStays(page, box, value);
    return;
  }
  await visible(page.locator('[data-slot="phone-filter-button"]')).click();
  const box = page
    .locator('[data-slot="phone-filters"] [data-field="Listing.buildingName"] input')
    .first();
  await fillStays(page, box, value);
  // A filter box keeps Escape for itself (column-filter-cell), so leave the box before Escape closes the sheet.
  await box.blur();
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-slot="phone-filters"]')).toBeHidden();
}

async function signedIn(browser: Browser, info: TestInfo, email: string): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: { width: 1440, height: HEIGHT[1440] },
  });
  const page = await context.newPage();
  await hideDevBadge(page);
  await signInWithCode(page, email);
  return page;
}

test.describe("AC-5 · busy save", () => {
  test("AC-5 · busy save: every save button is off and reads «Đang lưu…» until its write returns", async ({
    page,
    browser,
  }, info) => {
    test.setTimeout(1_200_000);
    expect(CASES.map((c) => c.name)).toHaveLength(14);
    const w = await world(info, "e5");
    await hideDevBadge(page);
    await holdShares(page);
    await size(page, 1440);
    await signInWithCode(page, w.agent.email);
    const admin = await signedIn(browser, info, w.admin.email);
    const problems: string[] = [];
    const done = new Map<string, number>();
    for (const width of [1440, 360] as const) {
      await size(page, width);
      await size(admin, width);
      for (const c of CASES) {
        if (LOAI_CO_TEN.includes(c.name) || !c.widths.includes(width)) continue;
        const on = c.who === "agent" ? page : admin;
        try {
          const button = await c.open(on, w, width);
          problems.push(...(await busyProblems(on, c, button)).map((p) => `${p} at ${width}`));
          done.set(c.name, (done.get(c.name) ?? 0) + 1);
        } catch (err) {
          const why = String(err instanceof Error ? err.message : err).split("\n")[0];
          problems.push(`«${c.name}» could not be pressed at ${width}: ${why}`);
        }
      }
    }
    // The one failed write: the record's details answered 500, the button is back to «Lưu» and on.
    await size(page, 1440);
    const details = CASES[0]!;
    const button = await details.open(page, w, 1440);
    problems.push(...(await busyProblems(page, details, button, { answer: 500 })));
    await admin.context().close();

    console.log(`left out by name (LOAI_CO_TEN): ${LOAI_CO_TEN.map((n) => `«${n}»`).join(", ")}`);
    expect(problems).toEqual([]);
    const measured = CASES.filter((c) => done.get(c.name) === c.widths.length).length;
    assertCount(measured, 14 - LOAI_CO_TEN.length, "save buttons");
  });

  test("AC-5 · red: the same measure fails on a broken save button", async ({ page }, info) => {
    test.setTimeout(300_000);
    const w = await world(info, "e5-do");
    await hideDevBadge(page);
    await size(page, 1440);
    await signInWithCode(page, w.agent.email);
    const details = CASES[0]!;
    const isShownBox = () => visible(page.locator('[data-slot="record-edit-save"]'));
    let wordsKept: string[] = [];
    let enabled: string[] = [];
    await busyProblems(page, details, await details.open(page, w, 1440), {
      whileHeld: async () => {
        // Off, but the words never changed.
        await suaTrang(isShownBox(), (el) => el.setAttribute("aria-label", "Lưu"));
        wordsKept = heldProblems(
          details.name,
          await readButton((await isShownBox().elementHandle())!),
        );
        // And on while its write is out.
        await suaTrang(isShownBox(), (el) => el.removeAttribute("disabled"));
        enabled = heldProblems(
          details.name,
          await readButton((await isShownBox().elementHandle())!),
        );
      },
    });
    expect(wordsKept).toContain(`«${details.name}» is disabled but reads «Lưu», wanted «${BUSY}»`);
    expect(enabled).toContain(`«${details.name}» stays enabled while saving`);
    expect(() => assertCount(13, 14, "save buttons")).toThrow("measured 13 of 14 save buttons");
  });
});

// ─── the button that answered a question (row cham-hai-lan-khong-doi-gia, E7) ───────────────────────────────────────

test.describe("busy answer", () => {
  // Quick edit is a phone's, and its question is not one of the fourteen buttons above: measured on its own.
  test("busy answer · the price sheet keeps the button that answered, off, until its write returns", async ({
    page,
  }, info) => {
    test.setTimeout(300_000);
    const w = await world(info, "tra-loi");
    const id = w.mine[0]!;
    const half = Math.round((await priceOf(id)) / 2);
    await hideDevBadge(page);
    await size(page, 1440);
    await signInWithCode(page, w.agent.email);
    await size(page, 360);
    const answer: BusyCase = {
      name: "Đổi giá · sửa nhanh",
      widths: [360],
      who: "agent",
      closes: true,
      hold: listingWrites,
      open: async (on) => {
        await openRecord(on, id);
        await visible(on.locator('[data-slot="quick-edit-price-tap"]')).click();
        const input = on.locator('[data-slot="quick-edit-price-input"]');
        await expect(input).toBeFocused();
        // Half the price: more than 20 %, so the sheet asks once more before it writes.
        await input.fill(money(half));
        await on.locator('[data-slot="quick-edit-save"]').click();
        const confirm = on.locator('[data-slot="quick-edit-ask-confirm"]');
        await answerable(confirm);
        return confirm;
      },
    };
    expect(await busyProblems(page, answer, await answer.open(page, w, 360))).toEqual([]);
    await expect.poll(() => priceOf(id)).toBe(half);
  });
});

// ─── AC-7 · two save buttons row ─────────────────────────────────────────────────────────────────────────────────────

const CHANGES_WORDS = label("SaveViewChanges");
const AS_NEW_WORDS = label("SaveAsNewView");
const SAVE_SLOTS: Readonly<Record<string, string>> = {
  "save-view-changes": CHANGES_WORDS,
  "save-view-as-new": AS_NEW_WORDS,
};
/** A finger's area, and the height a save shows (owner 2026-12-13, «Lối 1 gọn, nút 36»): 36 to the eye, 44 to touch. */
const TARGET_PX = 44;
const SHOWN_PX = 36;

interface SaveRowRead {
  width: number;
  barBottom: number | null;
  barButtons: { name: string; slot: string }[];
  rows: {
    top: number;
    buttons: {
      name: string;
      top: number;
      height: number;
      width: number;
      tapHeight: number;
      tapWidth: number;
    }[];
  }[];
}

async function readSaveRow(page: Page): Promise<SaveRowRead> {
  return page.evaluate(() => {
    const isShownBox = (e: Element) => {
      const b = e.getBoundingClientRect();
      return b.width > 0 && b.height > 0;
    };
    const name = (b: Element) =>
      (b.getAttribute("aria-label") ?? b.textContent ?? "").trim().replace(/\s+/g, " ");
    const bar = [...document.querySelectorAll('[data-slot="phone-toolbar"]')].find(isShownBox);
    const rows = [...document.querySelectorAll('[data-slot="save-view-row"]')].filter(isShownBox);
    return {
      width: innerWidth,
      barBottom: bar ? bar.getBoundingClientRect().bottom : null,
      barButtons: bar
        ? [...bar.querySelectorAll("button")]
            .filter(isShownBox)
            .map((b) => ({ name: name(b), slot: b.getAttribute("data-slot") ?? "" }))
        : [],
      rows: rows.map((r) => ({
        top: r.getBoundingClientRect().top,
        buttons: [...r.querySelectorAll("button")].filter(isShownBox).map((b) => {
          const box = b.getBoundingClientRect();
          // The finger area: the button's own box, or the 44 px area its touch target spills around it.
          const target = b.closest('[data-slot="touch-target"]');
          const spill = target ? getComputedStyle(target, "::before") : null;
          const spilled = spill && spill.display !== "none" ? parseFloat(spill.height) || 0 : 0;
          return {
            name: name(b),
            top: box.top,
            height: box.height,
            width: box.width,
            tapHeight: Math.max(box.height, spilled),
            tapWidth: Math.max(box.width, target ? target.getBoundingClientRect().width : 0),
          };
        }),
      })),
    };
  });
}

/** What is wrong with the phone's tool row and the save row under it, for a view changed or not. */
function saveRowProblems(read: SaveRowRead, changed: boolean): string[] {
  const w = read.width;
  if (read.barBottom === null) return [`no tool row at ${w}`];
  const out: string[] = [];
  for (const b of read.barButtons) {
    const words =
      SAVE_SLOTS[b.slot] ?? ([CHANGES_WORDS, AS_NEW_WORDS].includes(b.name) ? b.name : null);
    if (words) out.push(`«${words}» is in the tool row, wanted its own row`);
  }
  if (!changed) {
    if (read.rows.length > 0) out.push(`save row shows on an unchanged view at ${w}`);
    if (!read.barButtons.some((b) => b.slot === "save-view"))
      out.push(`tool row has no «${label("AddSavedView")}» on an unchanged view at ${w}`);
    return out;
  }
  if (read.rows.length !== 1) return [...out, `${read.rows.length} save rows at ${w}, wanted 1`];
  const row = read.rows[0]!;
  if (row.top < read.barBottom - 0.5)
    out.push(
      `save row starts ${Math.round(read.barBottom - row.top)} px above the tool row's bottom at ${w}`,
    );
  const names = row.buttons.map((b) => b.name);
  if (names.join("|") !== [CHANGES_WORDS, AS_NEW_WORDS].join("|"))
    out.push(
      `save row holds ${names.map((n) => `«${n}»`).join(", ") || "nothing"}, wanted «${CHANGES_WORDS}», «${AS_NEW_WORDS}»`,
    );
  const [first, second] = row.buttons;
  if (first && second && Math.abs(first.top - second.top) > 1)
    out.push(
      `«${second.name}» sits ${Math.round(Math.abs(first.top - second.top))} px off «${first.name}»'s top at ${w}`,
    );
  for (const b of row.buttons) {
    if (Math.abs(b.height - SHOWN_PX) > 0.5)
      out.push(`«${b.name}» shows ${Math.round(b.height)} px high, wanted ${SHOWN_PX}`);
    if (b.tapHeight < TARGET_PX - 0.5)
      out.push(`«${b.name}» takes a finger on ${Math.round(b.tapHeight)} px, wanted ${TARGET_PX}`);
    if (b.tapWidth < TARGET_PX - 0.5)
      out.push(`«${b.name}» is ${Math.round(b.tapWidth)} px wide to a finger, wanted ${TARGET_PX}`);
  }
  return out;
}

const VIEW_CHANGES = ["filter", "sort", "column"] as const;
type ViewChange = (typeof VIEW_CHANGES)[number];

/**
 * The three ways to change a view. A filter and a sort are changed on the phone, in its filter sheet. A phone has no
 * columns to hide (cards, row 2b), so a column is hidden from 1024 up, in «Hiển thị» (the «Cột» menu before row BH-4), and the page then goes back to
 * the phone's width: the region keeps its arrangement across widths.
 */
async function changeView(page: Page, change: ViewChange, width: Width): Promise<void> {
  if (change === "filter") return filterBuildings(page, width, "S1.0");
  if (change === "sort") {
    await visible(page.locator('[data-slot="phone-filter-button"]')).click();
    await page.locator('[data-slot="phone-sort"] button[aria-pressed="false"]').first().click();
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="phone-sort"]')).toBeHidden();
    return;
  }
  // Load the page again at 1440: a region first drawn at a phone width never reads its scroll viewport once widened in
  // place, so it never marks itself ready (data-region.tsx, the width read runs once at mount; reported, not this row's).
  await size(page, 1440);
  await gotoReady(page, page.url());
  const region = page.locator('[data-slot="data-region"]');
  await expect(region.locator('table[data-slot="data-grid-table"]').first()).toBeVisible();
  await tickDisplay(page, label("Subdivision"));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await size(page, width);
  await regionReady(page);
  await expect(visible(page.locator('[data-slot="phone-toolbar"]'))).toBeVisible();
}

/** Saves the phone's arrangement as a view through «Thêm góc nhìn», so the view opens unchanged; returns its address. */
async function saveViewOnPhone(page: Page, name: string): Promise<string> {
  await size(page, 360);
  await gotoReady(page, "/inventory");
  await visible(page.locator('[data-slot="phone-toolbar"] [data-slot="save-view"]')).click();
  const dialog = page.locator('[data-slot="view-name-dialog"]');
  await dialog.getByLabel("Tên").fill(name);
  await dialog.getByLabel("Tên").press("Enter");
  await expect(dialog).toBeHidden();
  await page.waitForURL((u) => u.searchParams.has("view"));
  const url = new URL(page.url());
  return url.pathname + url.search;
}

async function openPhoneView(page: Page, href: string, width: Width): Promise<void> {
  await size(page, width);
  await gotoReady(page, href);
  await expect(visible(page.locator('[data-slot="phone-toolbar"]'))).toBeVisible();
}

async function changedRowShown(page: Page): Promise<void> {
  await page
    .locator('[data-slot="save-view-row"]')
    .first()
    .waitFor({ timeout: 10_000 })
    .catch(() => {});
}

test.describe("AC-7 · two save buttons row", () => {
  test("AC-7 · two save buttons row: a changed view on a phone gets a row of its own", async ({
    page,
  }, info) => {
    test.setTimeout(600_000);
    const w = await world(info, "h9");
    await hideDevBadge(page);
    await size(page, 360);
    await signInWithCode(page, w.agent.email);
    const href = await saveViewOnPhone(page, "[MAU] Hỏi-9");
    let measured = 0;
    for (const width of [360, 414] as const)
      for (const change of VIEW_CHANGES) {
        await openPhoneView(page, href, width);
        expect(saveRowProblems(await readSaveRow(page), false)).toEqual([]);
        await changeView(page, change, width);
        await changedRowShown(page);
        expect(saveRowProblems(await readSaveRow(page), true)).toEqual([]);
        measured += 1;
      }
    assertCount(measured, 6, "cases");
  });

  test("AC-7 · red: the same measure fails on a broken save row", async ({ page }, info) => {
    test.setTimeout(300_000);
    const w = await world(info, "h9-do");
    await hideDevBadge(page);
    await size(page, 360);
    await signInWithCode(page, w.agent.email);
    const href = await saveViewOnPhone(page, "[MAU] Hỏi-9 đỏ");

    await openPhoneView(page, href, 360);
    await changeView(page, "filter", 360);
    await changedRowShown(page);
    await suaTrang(page, () => {
      const actions = [
        ...document.querySelectorAll('[data-slot="phone-toolbar"] [data-slot="phone-actions"]'),
      ].find((e) => e.getBoundingClientRect().width > 0)!;
      const row = document.querySelector('[data-slot="save-view-row"]')!;
      actions.append(...row.querySelectorAll("button"));
    });
    expect(saveRowProblems(await readSaveRow(page), true)).toContain(
      `«${CHANGES_WORDS}» is in the tool row, wanted its own row`,
    );

    await openPhoneView(page, href, 360);
    await changeView(page, "filter", 360);
    await changedRowShown(page);
    // The save keeps its 36 px but loses the finger area spilled around it.
    await themKieu(page, {
      content:
        '[data-slot="save-view-row"] [data-slot="touch-target"]::before { display: none !important; }',
    });
    expect(saveRowProblems(await readSaveRow(page), true)).toContain(
      `«${AS_NEW_WORDS}» takes a finger on 36 px, wanted 44`,
    );
    expect(() => assertCount(5, 6, "cases")).toThrow("measured 5 of 6 cases");
  });
});

// ─── AC-2b · toolbar order with a changed view ───────────────────────────────────────────────────────────────────────

/**
 * AC-2 left to right, by the buttons' slots: the views button and the two saves of a changed view. Row BH-4: Bảng hàng's
 * one line opens with the status button, and «Hiển thị» (grouping and columns) follows the views in their group.
 */
const ORDER = [
  "status-menu",
  "views-button",
  "save-view-changes",
  "save-view-as-new",
  "display-menu",
  "full-screen-toggle",
] as const;

interface ToolbarRead {
  keys: string[];
  names: string[];
  shownWords: string[];
}

async function readToolbar(page: Page): Promise<ToolbarRead> {
  return page.evaluate(
    (order) => {
      const bar = [...document.querySelectorAll('[data-slot="region-toolbar"]')].find(
        (e) => e.getBoundingClientRect().height > 0,
      )!;
      const buttons = [...bar.querySelectorAll<HTMLButtonElement>("button")]
        .filter((b) => b.getBoundingClientRect().width > 0)
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      const name = (b: HTMLElement) =>
        (b.getAttribute("aria-label") ?? b.textContent ?? "").trim().replace(/\s+/g, " ");
      // Words a person sees: the button's text without the parts kept for screen readers.
      const seen = (b: HTMLElement) => {
        const copy = b.cloneNode(true) as HTMLElement;
        copy.querySelectorAll(".sr-only").forEach((e) => e.remove());
        return (copy.textContent ?? "").trim();
      };
      const key = (b: HTMLElement) => {
        const slot = b.getAttribute("data-slot") ?? "";
        return order.includes(slot) || slot === "save-view" ? slot : name(b);
      };
      return { keys: buttons.map(key), names: buttons.map(name), shownWords: buttons.map(seen) };
    },
    ORDER as readonly string[],
  );
}

/** What is wrong with the region's toolbar while an open view has unsaved changes. */
function changedToolbarProblems(read: ToolbarRead, width: number): string[] {
  const out: string[] = [];
  const order = ORDER as readonly string[];
  const nameOf = (key: string) => read.names[read.keys.indexOf(key)] ?? key;
  const known = read.keys.filter((k) => order.includes(k));
  const wanted = order.filter((k) => known.includes(k));
  if (known.join("|") !== wanted.join("|"))
    out.push(
      `toolbar order is ${known.map((k) => `«${nameOf(k)}»`).join(", ")} wanted ${wanted.map((k) => `«${nameOf(k)}»`).join(", ")}`,
    );
  // Every button of the changed view's toolbar must be there, the status button and «Hiển thị» too (finding t5 of S4
  // round 1: without them the saves «before «Hiển thị»» was compared with nothing and passed).
  for (const [key, words] of [
    ["status-menu", label("StandardStatus")],
    ["display-menu", DISPLAY],
    ["save-view-changes", CHANGES_WORDS],
    ["save-view-as-new", AS_NEW_WORDS],
    ["full-screen-toggle", "Toàn màn hình"],
  ] as const)
    if (!read.keys.includes(key)) out.push(`toolbar has no «${words}» at ${width}`);
  if (read.keys.includes("save-view"))
    out.push(`toolbar still shows «${label("AddSavedView")}» on a changed view at ${width}`);
  const full = read.keys.indexOf("full-screen-toggle");
  if (full >= 0 && full !== read.keys.length - 1)
    out.push(`«Toàn màn hình» is not the rightmost button at ${width}`);
  if (full >= 0 && read.shownWords[full] !== "")
    out.push(`full screen shows the words «${read.shownWords[full]}»`);
  return out;
}

test.describe("AC-2b · toolbar order with a changed view", () => {
  test("AC-2b · toolbar order with a changed view: the two saves stand after «Góc nhìn» and before «Hiển thị»", async ({
    page,
  }, info) => {
    test.setTimeout(300_000);
    const w = await world(info, "ac2b");
    await hideDevBadge(page);
    await size(page, 1440);
    await signInWithCode(page, w.agent.email);
    let measured = 0;
    for (const width of [1024, 1440] as const) {
      await size(page, width);
      await gotoReady(page, `/inventory?view=${encodeURIComponent(w.view)}`);
      await filterBuildings(page, width, "S1.0");
      await expect(
        visible(page.locator('[data-slot="region-toolbar"] [data-slot="save-view-changes"]')),
      ).toBeVisible();
      expect(changedToolbarProblems(await readToolbar(page), width)).toEqual([]);
      measured += 1;
    }
    assertCount(measured, 2, "cases");
  });

  test("AC-2b · red: the same measure fails on a broken toolbar", async ({ page }, info) => {
    test.setTimeout(300_000);
    const w = await world(info, "ac2b-do");
    await hideDevBadge(page);
    await size(page, 1440);
    await signInWithCode(page, w.agent.email);
    await gotoReady(page, `/inventory?view=${encodeURIComponent(w.view)}`);
    await filterBuildings(page, 1440, "S1.0");
    await expect(
      visible(page.locator('[data-slot="region-toolbar"] [data-slot="save-view-changes"]')),
    ).toBeVisible();
    await suaTrang(page, () => {
      const full = [...document.querySelectorAll('[data-slot="full-screen-toggle"]')].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
      const changes = full
        .closest('[data-slot="region-toolbar"]')!
        .querySelector('[data-slot="save-view-changes"]')!;
      changes.after(full);
    });
    expect(changedToolbarProblems(await readToolbar(page), 1440)).toContain(
      "«Toàn màn hình» is not the rightmost button at 1440",
    );
    // Finding t5: a missing «Hiển thị» fails, though the buttons left still stand in order.
    await suaTrang(page, () => {
      const columns = [...document.querySelectorAll('[data-slot="display-menu"]')].find(
        (e) => e.getBoundingClientRect().width > 0,
      )!;
      columns.remove();
    });
    expect(changedToolbarProblems(await readToolbar(page), 1440)).toContain(
      `toolbar has no «${DISPLAY}» at 1440`,
    );
    expect(() => assertCount(1, 2, "cases")).toThrow("measured 1 of 2 cases");
  });
});
