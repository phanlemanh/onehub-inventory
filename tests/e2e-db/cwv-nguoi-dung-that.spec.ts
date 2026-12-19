// Row 20a (cwv-nguoi-dung-that), evals E1 and E5, on this lane's Postgres at 1440: a signed-in person's real LCP, INP and
// CLS reach web_vital_samples for the company of the session, one batch per page load; a failed send changes nothing on
// screen. The page is hidden by the same event the browser fires (visibilitychange to hidden, then pagehide when the
// tab closes). Each batch the page sends is read off the network, so the rows are compared with what the browser sent.
//
// CWV_PHA (break cases of _acceptance/cwv-nguoi-dung-that/rang/chay.sh, each must turn its test red):
//   sai-san     — the rows are checked against the other company's id: «sai san: dong mang san khac»
//   moi-lan-an  — the page sends again at every hide: «gui hon mot lo»
//   gui-lai     — the page sends again after a refused send: «gui lai sau loi»
import { existsSync, readFileSync } from "node:fs";

import { expect, test, type BrowserContext, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";

import { sampleCodeOfUpi } from "./ma-can-mau";

const PHA = process.env["CWV_PHA"] ?? "";
const URL_RE = /\/api\/v1\/web-vitals$/;

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

// ---- people, companies, sign-in -------------------------------------------------------------------------------------

interface Company {
  id: string;
  name: string;
}

async function company(name: string): Promise<Company> {
  const id = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      name,
    ])
  ).rows[0]!.id;
  return { id, name };
}

/** Company A with the sample inventory and P, a list agent of A only; company B with Q, a team lead of B only. */
async function world(info: TestInfo, tag: string) {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const a = await company(`[Sàn A ${stamp}]`);
  const b = await company(`[Sàn B ${stamp}]`);
  const people: Record<"p" | "q", { email: string; id: string; name: string }> = {} as never;
  for (const [key, c, roles] of [
    ["p", a, "{ListAgent}"],
    ["q", b, "{TeamLead}"],
  ] as const) {
    const email = `cwv-${key}-${stamp}@example.test`.toLowerCase();
    const name = `[Tên] ${key.toUpperCase()}`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, name],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [c.id, id, name, roles],
    );
    people[key] = { email, id, name };
  }
  await seedSampleInventory(owner, a.id, { id: people.p.id, name: people.p.name });
  return { a, b, ...people };
}

function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => (m.text.match(/\b\d{6}\b/g) ?? [])[0] ?? "");
}

async function signIn(page: Page, email: string, into: Company) {
  const before = codes(email).length;
  await page.goto("/login");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => codes(email).length, { timeout: 10_000 }).toBe(before + 1);
  const code = page.getByLabel("Mã đăng nhập");
  await code.fill(codes(email).at(-1)!);
  await code.press("Enter");
  await expect(page.locator('[data-slot="company-name"]')).toContainText(into.name);
}

// ---- the page, its batches and the table ----------------------------------------------------------------------------

interface Sent {
  metric: string;
  value: number;
  screen: string;
  formFactor: string;
}

/** Every batch any page of the context sends to the write door, as the browser sent it. */
function batches(context: BrowserContext): Sent[][] {
  const seen: Sent[][] = [];
  context.on("request", (r) => {
    if (r.method() !== "POST" || !URL_RE.test(r.url())) return;
    try {
      seen.push((JSON.parse(r.postData() ?? "{}") as { samples: Sent[] }).samples ?? []);
    } catch {
      seen.push([]);
    }
  });
  return seen;
}

async function openInventory(page: Page) {
  await page.goto("/inventory");
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
}

/** Clicks one cell of the grid: the first input of the page, which finalises LCP and gives INP its interaction. */
async function clickCell(page: Page) {
  const cell = page
    .locator('[data-slot="data-region-body"] tbody tr[data-row-id] td[data-col-id]')
    .nth(2);
  await cell.scrollIntoViewIfNeeded();
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
}

/** The browser hides the page (another tab comes to the front); `close` also fires pagehide, as closing the tab does. */
async function hide(page: Page, close = false) {
  await page.evaluate((closing) => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
    if (closing) window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
  }, close);
}

async function show(page: Page) {
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
  });
}

interface Row {
  company_id: string;
  metric: string;
  value: number;
  screen: string;
  form_factor: string;
}

async function rowsSince(since: Date): Promise<Row[]> {
  return (
    await owner.query<Row>(
      `select company_id, metric, value, screen, form_factor from web_vital_samples
        where recorded_at >= $1 order by metric`,
      [since],
    )
  ).rows;
}

/** Waits for the rows of one batch, then a little more, so a second batch would have arrived. */
async function settle(since: Date, want: number) {
  await expect
    .poll(async () => (await rowsSince(since)).length, { timeout: 15_000 })
    .toBeGreaterThanOrEqual(want);
  await new Promise((r) => setTimeout(r, 1_500));
}

/** Break cases of the measure itself (rang/chay.sh): the page sends again, so the count must go red. */
async function breakPage(page: Page) {
  if (PHA === "moi-lan-an")
    await page.addInitScript(() => {
      const send = navigator.sendBeacon.bind(navigator);
      let last: Blob | null = null;
      navigator.sendBeacon = (url, body) => {
        if (String(url).endsWith("/api/v1/web-vitals")) last = body as Blob;
        return send(url, body);
      };
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden" && last)
          setTimeout(() => send("/api/v1/web-vitals", last), 50);
      });
    });
  if (PHA === "gui-lai")
    await page.addInitScript(() => {
      const f = window.fetch.bind(window);
      navigator.sendBeacon = () => false;
      window.fetch = async (input, init) => {
        const r = await f(input, init);
        if (String(input).endsWith("/api/v1/web-vitals") && !r.ok)
          void f(input, init).catch(() => {});
        return r;
      };
    });
}

const only1440 = (info: TestInfo) => test.skip(info.project.name !== "1440", "đo một lần, ở 1440");

// ---- E1 · AC-1 -------------------------------------------------------------------------------------------------------

/**
 * The test's measuring hook on the page (evals E1): every send to the write door from this document is counted when it is
 * made, and its body is kept, so the rows can be compared with what the browser sent. Installed before any break
 * script, so a break that sends again goes through it.
 */
async function recordSends(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __cwvCalls: number; __cwvBodies: string[] };
    w.__cwvCalls = 0;
    w.__cwvBodies = [];
    const door = (url: unknown) => String(url).endsWith("/api/v1/web-vitals");
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, body) => {
      if (door(url)) {
        w.__cwvCalls += 1;
        if (body instanceof Blob) void body.text().then((t) => w.__cwvBodies.push(t));
        else w.__cwvBodies.push(String(body));
      }
      return beacon(url, body);
    };
    const f = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (door(input)) {
        w.__cwvCalls += 1;
        w.__cwvBodies.push(String(init?.body ?? ""));
      }
      return f(input, init);
    };
  });
}

/** What this document sent: the number of sends and the samples of each. */
async function sentHere(page: Page): Promise<{ calls: number; batches: Sent[][] }> {
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const w = window as unknown as { __cwvCalls: number; __cwvBodies: string[] };
    return {
      calls: w.__cwvCalls,
      batches: w.__cwvBodies.map((b) => (JSON.parse(b) as { samples: Sent[] }).samples),
    };
  });
}

/**
 * Opens Bảng hàng, then waits for the batch of the page before it (Today, sent when the browser left it) to land, and
 * returns the moment from which rows belong to this page load.
 */
async function openInventoryAlone(page: Page): Promise<Date> {
  await openInventory(page);
  await page.waitForTimeout(1_500);
  return new Date();
}

/**
 * Makes the next click slow, as a busy page is: INP counts only interactions of 40 ms or more, so a fast click leaves the
 * page with no INP to report.
 */
async function slowNextClick(page: Page) {
  await page.evaluate(() => {
    window.addEventListener(
      "click",
      () => {
        const end = performance.now() + 120;
        while (performance.now() < end) {
          // busy
        }
      },
      { capture: true, once: true },
    );
  });
}

/**
 * A slow click on a cell, then the time a person takes to look at the result: the browser hands the click's timing to
 * the page a frame or more after it, so a page hidden in the same instant has no INP yet.
 */
async function clickSlowly(page: Page) {
  await slowNextClick(page);
  await clickCell(page);
  await page.evaluate(
    () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(() => r(), 500))),
  );
}

async function rowsOf(since: Date, companies: string[]): Promise<Row[]> {
  return (await rowsSince(since)).filter((r) => companies.includes(r.company_id));
}

test("AC-1 đóng thẻ: one batch, three rows of A, screen inventory, form factor of the width, values as sent", async ({
  page,
}, info) => {
  only1440(info);
  const w = await world(info, "dong");
  await recordSends(page);
  await signIn(page, w.p.email, w.a);
  const since = await openInventoryAlone(page);
  await clickSlowly(page);
  await hide(page, true);
  await settle(since, 3);
  const here = await sentHere(page);
  expect(here.calls, "gui hon mot lo").toBe(1);
  const rows = await rowsOf(since, [w.a.id, w.b.id]);
  const want = PHA === "sai-san" ? w.b.id : w.a.id;
  for (const r of rows) expect(r.company_id, "sai san: dong mang san khac").toBe(want);
  expect(rows.map((r) => r.metric).sort()).toEqual(["CLS", "INP", "LCP"]);
  for (const r of rows) {
    expect(r.screen).toBe("inventory");
    expect(r.form_factor).toBe("desktop");
    const s = here.batches[0]!.find((x) => x.metric === r.metric)!;
    expect(r.value).toBe(s.value);
  }
});

test("AC-1 ẩn, hiện, ẩn lại: one batch, the later hide sends nothing", async ({ page }, info) => {
  only1440(info);
  const w = await world(info, "an-hien");
  await recordSends(page);
  await breakPage(page);
  await signIn(page, w.p.email, w.a);
  const since = await openInventoryAlone(page);
  await clickSlowly(page);
  await hide(page);
  await show(page);
  await clickCell(page);
  await hide(page);
  await settle(since, 3);
  expect((await sentHere(page)).calls, "gui hon mot lo").toBe(1);
  const rows = await rowsOf(since, [w.a.id, w.b.id]);
  expect(rows.map((r) => r.metric).sort(), "gui hon mot lo").toEqual(["CLS", "INP", "LCP"]);
  expect(rows.every((r) => r.company_id === w.a.id && r.screen === "inventory")).toBe(true);
});

test("AC-1 Bảng hàng rồi Liên hệ rồi ẩn: one batch, each row carries the screen of the moment it was reported", async ({
  page,
}, info) => {
  only1440(info);
  const w = await world(info, "di-man");
  await recordSends(page);
  await signIn(page, w.p.email, w.a);
  const since = await openInventoryAlone(page);
  await clickSlowly(page);
  // LCP is final at the first input, on Bảng hàng; INP and CLS are reported when the page hides, on Liên hệ.
  await page.locator('a[href="/contacts"]').filter({ visible: true }).first().click();
  await page.waitForURL((u) => u.pathname === "/contacts");
  await pageReady(page);
  await hide(page);
  await settle(since, 3);
  const here = await sentHere(page);
  expect(here.calls, "gui hon mot lo").toBe(1);
  const rows = await rowsOf(since, [w.a.id, w.b.id]);
  const screenOf = Object.fromEntries(rows.map((r) => [r.metric, r.screen]));
  expect(screenOf).toEqual({ LCP: "inventory", INP: "contacts", CLS: "contacts" });
  for (const r of rows)
    expect(r.screen).toBe(here.batches[0]!.find((x) => x.metric === r.metric)!.screen);
});

// ---- E5 · AC-5 -------------------------------------------------------------------------------------------------------

const PRICE = "Listing.listPrice";

/** A failed send leaves the page as it was: no notice, no page error, no console error of the door; a price still saves. */
async function pageUnchanged(page: Page, w: Awaited<ReturnType<typeof world>>, errors: string[]) {
  expect(await page.locator("[data-sonner-toast]").count(), "man doi khi gui hong").toBe(0);
  expect(errors, "man doi khi gui hong").toEqual([]);
  await show(page);
  const data = sampleInventoryData();
  const listing = data.current.find(
    (l) =>
      (l.listPrice ?? 0) > 0 &&
      ["Incomplete", "Active", "Hold", "Pending"].includes(l.standardStatus),
  )!;
  const upi = data.listingUnits.find((x) => x.listingId === listing.id)!.upi;
  // The row is found by the whole code the grid shows (row BH-2), worked out from the sample catalog.
  const unit = sampleCodeOfUpi(upi);
  const id = companyListingId(w.a.id, listing.id);
  // The grid filtered to the unit, as the top-bar search opens it; the record it opens is closed.
  await page.goto(`/inventory?unit=${encodeURIComponent(unit)}`);
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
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
  const cell = page
    .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
    .filter({
      has: page.locator("[data-record-open]", {
        hasText: new RegExp(`^${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
      }),
    })
    .locator(`td[data-col-id="${PRICE}"]`)
    .first();
  await cell.scrollIntoViewIfNeeded();
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
  await page.keyboard.type("3");
  await expect(page.locator('[data-slot="cell-editor"]').getByRole("textbox")).toBeFocused();
  await page.keyboard.type(",3 tỷ");
  await page.keyboard.press("Enter");
  const ask = page.locator('[data-slot="price-ask"]');
  await ask.waitFor({ timeout: 1_500 }).catch(() => {});
  if (await ask.isVisible())
    await page
      .locator('[data-slot="cell-editor"]')
      .getByRole("button", { name: "Đổi giá" })
      .click();
  await expect
    .poll(async () =>
      Number(
        (await owner.query("select list_price from listings where id = $1", [id])).rows[0]!
          .list_price,
      ),
    )
    .toBe(3_300_000_000);
}

for (const branch of ["cửa trả 500", "mạng đứt", "sendBeacon trả false"] as const) {
  test(`AC-5 ${branch}: the page does not change, at most one batch`, async ({
    page,
    context,
  }, info) => {
    only1440(info);
    const w = await world(info, `hong-${branch.length}`);
    await breakPage(page);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error" && m.text().includes("/api/v1/web-vitals")) errors.push(m.text());
    });
    const sent = batches(context);
    if (branch !== "mạng đứt" && PHA !== "gui-lai")
      await page.route(URL_RE, (r) => r.fulfill({ status: 500, body: '{"error":"server-error"}' }));
    if (PHA === "gui-lai") await page.route(URL_RE, (r) => r.fulfill({ status: 500, body: "{}" }));
    if (branch === "mạng đứt") await page.route(URL_RE, (r) => r.abort("internetdisconnected"));
    if (branch === "sendBeacon trả false")
      await page.addInitScript(() => (navigator.sendBeacon = () => false));
    await signIn(page, w.p.email, w.a);
    await openInventory(page);
    await clickCell(page);
    await hide(page);
    await new Promise((r) => setTimeout(r, 2_000));
    if (PHA === "gui-lai") expect(sent.length, "gui lai sau loi").toBeLessThanOrEqual(1);
    expect(sent.length, "gui hon mot lo").toBeLessThanOrEqual(1);
    if (branch === "sendBeacon trả false")
      expect(sent.length, "fetch keepalive thay beacon").toBe(1);
    await pageUnchanged(page, w, errors);
  });
}
