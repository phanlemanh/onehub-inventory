// Fee schedule versions in the browser (row 19b, lich-su-muc-thue-phi) on lane V's Postgres:
//   DB_LANE=v DB_PORT=5570 npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-muc-thue-phi.spec.ts
// With the proof frames of the ui-check evals E4-ui and E6-ui:
//   LSMTP_ANH=1 DB_LANE=v DB_PORT=5570 npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-muc-thue-phi.spec.ts
// People sign in through the shared sign-in function of row 9b (dang-nhap-vai.ts); this file never signs in by itself.
// Every case makes its own companies, one per width and case, from the sample inventory, with «[Tên]» people.
//   ve-tay-giu-sau-doi-muc — E4, at the four widths: company A (made here, so it has no «from before» version) saves
//                            brokerage 2% with the registration fee off on the screen; listing X (3 tỷ, fees included)
//                            has its price set (3,1 tỷ then 3 tỷ: the grid cell from 768 px, the listing door
//                            PATCH /api/v1/listings/[id] as the ListAgent below it, where the cards have no cell); the
//                            admin goes back to 1%; listing Y gets 3 tỷ; X is set again. 15 money amounts written by
//                            hand, read as A's ListAgent in the grid (cards below 768 px): X 2,88 tỷ before and after the
//                            change back, 2,91 tỷ once set again; Y at the schedule it was priced under, then 2,91 tỷ;
//                            Z (fees not included) its list price; W (no price) empty; company B (defaults) 2,895 tỷ.
//   cac-muc-tren-man       — E6 in the browser, at 360 and 1440: A's four roles open the fee part and see «Các mức đã
//                            áp» newest first, «Đang áp» on the first row only, «Từ trước» on the oldest; company C,
//                            which never saved, reads «Sàn chưa đổi mức lần nào». No text field, switch or button
//                            (so no «…») inside the frame.
//   anh-ui-check           — only with LSMTP_ANH=1: the frames E4-ui and E6-ui open, saved into
//                            _acceptance/lich-su-muc-thue-phi/evidence/ (E4-truoc-1440, E4-sau-1440, E4-dat-lai-1440,
//                            E4-sau-360, E6-A-1440-sang, E6-A-1440-toi, E6-A-360-sang, E6-C-1440-sang).
//   axe-sang-toi           — the fee part with the versions frame, light and dark, no axe violation (1440).
// Without LSMTP_ANH=1 no case writes into _acceptance/; a frame taken without it goes to the test's output folder.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from "@playwright/test";
import pg from "pg";

import type { Role } from "../../src/generated/ontology";
import { formatMoney } from "../../src/lib/format";
import { formatRatePercent, label } from "../../src/modules/company-config";
import { FEE_COPY, FEE_VERSIONS_COPY } from "../../src/modules/company-config/ui/fee-copy";

import { seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, suaTrang, themKieu } from "../e2e/sua-trang";
import { ROLES, signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const ANH = process.env["LSMTP_ANH"] === "1";
const CASE = "ve-tay-giu-sau-doi-muc";

// ---- the database, as its owner ------------------------------------------------------------------------------------

async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

interface Company {
  id: string;
  name: string;
  idOf: (sampleId: string) => string;
  /** The email of the person holding one role there. */
  email: (role: Role) => string;
}

/**
 * One company of this run, named after `tag` (unique per case and width), with one «[Tên]» person per role in `roles`
 * and the sample inventory, nobody of them keeping a listing.
 */
async function makeCompany(tag: string, roles: readonly Role[]): Promise<Company> {
  const name = `[Sàn ${tag} thử lịch sử mức ${RUN}]`;
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  const email = (role: Role) => `lsmtp-${tag}-${role.toLowerCase()}-${RUN}@example.test`;
  for (const role of roles) {
    // A neutral sample name: the owner reads these frames, so no role code shows in the name.
    const person = `[Tên] ${tag.toUpperCase()}${ROLES.indexOf(role) + 1}`;
    const user = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email(role), person],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, person, [role]],
    );
  }
  const { idOf } = await seedSampleInventory(
    { query: (text, values) => owner(text, values ?? []) },
    id,
  );
  return { id, name, idOf, email };
}

// ---- sessions --------------------------------------------------------------------------------------------------------

let contexts: BrowserContext[] = [];
test.afterEach(async () => {
  for (const c of contexts) await c.close().catch(() => {});
  contexts = [];
});

/** A page of its own for one person, signed in through the shared door, at this project's width. */
async function signedIn(browser: Browser, info: TestInfo, email: string): Promise<Page> {
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport });
  contexts.push(context);
  const page = await context.newPage();
  await signInWithCode(page, email);
  return page;
}

const phoneOf = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

// ---- the fee part ----------------------------------------------------------------------------------------------------

async function openPart(page: Page) {
  await page.goto("/company-layer?part=fee-schedule");
  await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
}
const feeRow = (page: Page, code: string) => page.locator(`[data-fee="${code}"]`);
const versionsFrame = (page: Page) => page.locator('[data-slot="fee-versions"]');

/** Brokerage and the registration fee switch set on the screen and saved, as the company's admin does it. */
async function setSchedule(page: Page, brokerage: string, registrationOn: boolean) {
  await openPart(page);
  await feeRow(page, "brokerage").getByRole("textbox").fill(brokerage);
  const sw = feeRow(page, "registration").getByRole("switch");
  if ((await sw.getAttribute("aria-checked")) !== String(registrationOn)) await sw.click();
  const save = page.locator('[data-slot="fee-save"]');
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByText(FEE_COPY.saved).first()).toBeVisible();
}

// ---- the listings of the case ----------------------------------------------------------------------------------------

interface Sample {
  /** The letter the evals give it. */
  name: string;
  /** The sample listing's id (src/app/(app)/inventory-sample-data.ts). */
  sampleId: string;
}
/** 0602 · S1.02: 3 tỷ, fees included. */
const X: Sample = { name: "X", sampleId: "4d415500-0001-4000-8000-000000000008" };
/** 0601 · S1.02: 3,36 tỷ, fees included; priced 3 tỷ after the change back. */
const Y: Sample = { name: "Y", sampleId: "4d415500-0001-4000-8000-000000000007" };
/** 1202 · S1.01: 4,32 tỷ, fees not included. */
const Z: Sample = { name: "Z", sampleId: "4d415500-0001-4000-8000-000000000003" };
const Z_PRICE = 4_320_000_000;
/** 0801 · S1.02: fees included, no price. */
const W: Sample = { name: "W", sampleId: "4d415500-0001-4000-8000-00000000000b" };

const priceOf = async (id: string) =>
  (
    await owner<{ list_price: string | null; version: number }>(
      "select list_price, version from listings where id = $1",
      [id],
    )
  )[0]!;

async function openInventory(page: Page) {
  await page.goto("/inventory");
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
  await page
    .locator(phoneOf(page) ? '[data-slot="phone-card"]' : '[data-slot="data-region-body"] tbody tr')
    .first()
    .waitFor();
}

/**
 * The listing's row (its card below 768 px), drawn: the table body is virtual, so the scroll area moves down until the
 * row is drawn. Null when it never is.
 */
async function drawnRow(page: Page, id: string) {
  const phone = phoneOf(page);
  const row = page.locator(
    phone ? `[data-slot="phone-card"][data-row-id="${id}"]` : `tbody tr[data-row-id="${id}"]`,
  );
  const scroller = page
    .locator('[data-slot="data-region-body"] [data-slot="scroll-area-viewport"]')
    .first();
  for (let step = 0; step < 30; step += 1) {
    if ((await row.count()) > 0) {
      await row.first().scrollIntoViewIfNeeded();
      return row.first();
    }
    if (phone) await suaTrang(page, () => window.scrollBy(0, 400));
    else await suaTrang(scroller, (el) => el.scrollBy(0, 300));
    await page.waitForTimeout(100);
  }
  return null;
}

interface Seen {
  /** The Về tay amount as drawn, «» when none. */
  net: string;
  /** The list price as drawn on a card (phones only). */
  price: string;
}

async function readListing(page: Page, id: string): Promise<Seen | null> {
  const row = await drawnRow(page, id);
  if (!row) return null;
  const text = async (sel: string) => {
    const el = row.locator(sel);
    if ((await el.count()) === 0) return "";
    const t = (await el.first().innerText()).trim();
    return t === "—" ? "" : t;
  };
  if (phoneOf(page)) {
    const net = await text('[data-slot="listing-card-net"]');
    return {
      net: net.startsWith(`${label("NetToSeller")} `)
        ? net.slice(label("NetToSeller").length + 1)
        : net,
      price: await text('[data-slot="listing-card-price"]'),
    };
  }
  return { net: await text('td[data-col-id="custom.netToSeller"]'), price: "" };
}

/**
 * One money amount written by hand, read on the open inventory and polled (the grid can redraw its rows right after it
 * is ready). `want` «» is an empty amount. A listing whose fees are not included (`listPrice`) shows its list price in
 * the Về tay cell; on a card it has no Về tay and the price line carries the amount. Red names the listing, what it
 * shows and the moment: «ve-tay-giu-sau-doi-muc: X 2,91 tỷ sau doi muc (can 2,88 tỷ)».
 */
async function seeAmount(
  page: Page,
  c: Company,
  l: Sample,
  want: string,
  moment: string,
  opts: { listPrice?: boolean } = {},
): Promise<void> {
  const id = c.idOf(l.sampleId);
  const phone = phoneOf(page);
  let shown = "khong ve";
  const until = Date.now() + 15_000;
  while (Date.now() < until) {
    const seen = await readListing(page, id);
    if (seen) {
      if (phone && opts.listPrice) {
        shown = seen.net ? `ve tay ${seen.net}` : seen.price;
        if (!seen.net && seen.price.includes(want)) return;
      } else {
        shown = seen.net || "trong";
        if (seen.net === want) return;
      }
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`${CASE}: ${l.name} ${shown} ${moment} (can ${want || "trong"})`);
}

/**
 * The listing's price set as A's ListAgent sets it: the grid cell from 768 px; below it the cards have no cell, so the
 * same listing door the cell calls (PATCH /api/v1/listings/[id]). Waits until the database holds the new price.
 */
async function setPrice(page: Page, c: Company, l: Sample, text: string, value: number) {
  const id = c.idOf(l.sampleId);
  if (phoneOf(page)) {
    const { version } = await priceOf(id);
    const res = await page.request.patch(`/api/v1/listings/${id}`, {
      data: { version, change: { field: "listPrice", listPrice: value } },
    });
    expect(res.status(), `${CASE}: ${l.name} dat gia ${text}`).toBe(200);
  } else {
    await openInventory(page);
    const row = await drawnRow(page, id);
    if (!row) throw new Error(`${CASE}: ${l.name} khong ve tren bang`);
    const cell = row.locator('td[data-col-id="Listing.listPrice"]');
    await cell.scrollIntoViewIfNeeded();
    await cell.click({ position: { x: 3, y: 3 } });
    await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
    const editor = page.locator('[data-slot="cell-editor"]');
    await page.keyboard.type(text.slice(0, 1));
    await expect(editor.getByRole("textbox")).toBeFocused();
    await page.keyboard.type(text.slice(1));
    await page.keyboard.press("Enter");
    // A big change asks once more under the cell (row 4): «Đổi giá» confirms it.
    const ask = page.locator('[data-slot="price-ask"]');
    await ask.waitFor({ timeout: 1_500 }).catch(() => {});
    if (await ask.isVisible()) await editor.getByRole("button", { name: "Đổi giá" }).click();
  }
  await expect
    .poll(async () => Number((await priceOf(id)).list_price), {
      message: `${CASE}: ${l.name} gia ${text} vao co so du lieu`,
    })
    .toBe(value);
}

/** Sets the price away and back, so the price is set again at the same amount (3,1 tỷ, then 3 tỷ). */
async function setAgain(page: Page, c: Company, l: Sample) {
  await setPrice(page, c, l, "3,1 tỷ", 3_100_000_000);
  await setPrice(page, c, l, "3 tỷ", 3_000_000_000);
}

// ---- frames ----------------------------------------------------------------------------------------------------------

/** Where frames go: the evidence folder of the record with LSMTP_ANH=1, else this test's own output folder. */
function frameDir(info: TestInfo): string {
  // Without the flag nothing is written into the record (tests/canh-ho-so.test.ts reads this early return).
  if (process.env["LSMTP_ANH"] !== "1") return made(info.outputPath("frames"));
  return made(join(process.cwd(), "_acceptance/lich-su-muc-thue-phi/evidence"));
}
function made(dir: string): string {
  mkdirSync(dir, { recursive: true });
  return dir;
}

async function frame(
  page: Page,
  info: TestInfo,
  name: string,
  schemes: readonly ("light" | "dark")[] = ["light"],
  suffix: (s: "light" | "dark") => string = () => "",
) {
  // The development build's «N» badge is not part of the product: hidden in every frame the owner reads.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  for (const scheme of schemes) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForTimeout(250);
    await chupAnh(page, { path: join(frameDir(info), `${name}${suffix(scheme)}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** The inventory around X and Y (neighbours in S1.02), for E4-ui. */
async function inventoryFrame(page: Page, info: TestInfo, c: Company, name: string) {
  await openInventory(page);
  const row = await drawnRow(page, c.idOf(X.sampleId));
  if (row) await suaTrang(row, (el) => el.scrollIntoView({ block: "center" }));
  await frame(page, info, name);
}

// ---- the scenario of E4 ----------------------------------------------------------------------------------------------

/**
 * E4 on companies of its own (`tag`): the 15 amounts. `onMoment` is called at «truoc», «sau» and «dat-lai» with the
 * ListAgent's page, for the frames of anh-ui-check.
 */
async function scenarioE4(
  browser: Browser,
  info: TestInfo,
  tag: string,
  onMoment?: (moment: "truoc" | "sau" | "dat-lai", agent: Page, a: Company) => Promise<void>,
) {
  const a = await makeCompany(`a${tag}`, ["ListAgent", "CompanyAdmin"]);
  const b = await makeCompany(`b${tag}`, ["ListAgent"]);
  const admin = await signedIn(browser, info, a.email("CompanyAdmin"));
  const agent = await signedIn(browser, info, a.email("ListAgent"));
  const other = await signedIn(browser, info, b.email("ListAgent"));
  // Y was priced before any save: it keeps the schedule A had then, the defaults (2% + 0,5% + 1%).
  const yBefore = formatMoney(3_360_000_000 - (3_360_000_000 * 350) / 10_000);
  const zPrice = formatMoney(Z_PRICE);

  // 1. Brokerage 2%, registration fee off; then X's price is set while that version is in force.
  await setSchedule(admin, "2", false);
  await setAgain(agent, a, X);
  await openInventory(agent);
  await seeAmount(agent, a, X, "2,88 tỷ", "truoc doi muc");
  await seeAmount(agent, a, Y, yBefore, "truoc doi muc");
  await seeAmount(agent, a, Z, zPrice, "truoc doi muc", { listPrice: true });
  await seeAmount(agent, a, W, "", "truoc doi muc");
  await onMoment?.("truoc", agent, a);

  // 2. Back to 1%: X keeps the version its price was set under.
  await setSchedule(admin, "1", false);
  await openInventory(agent);
  await seeAmount(agent, a, X, "2,88 tỷ", "sau doi muc");
  await seeAmount(agent, a, Y, yBefore, "sau doi muc");
  await seeAmount(agent, a, Z, zPrice, "sau doi muc", { listPrice: true });
  await seeAmount(agent, a, W, "", "sau doi muc");
  await onMoment?.("sau", agent, a);

  // 3. Y gets its price under the 1% version.
  await setPrice(agent, a, Y, "3 tỷ", 3_000_000_000);
  await openInventory(agent);
  await seeAmount(agent, a, Y, "2,91 tỷ", "sau Y dat gia");
  await seeAmount(agent, a, X, "2,88 tỷ", "sau Y dat gia");

  // 4. X's price set again: now under the 1% version.
  await setAgain(agent, a, X);
  await openInventory(agent);
  await seeAmount(agent, a, X, "2,91 tỷ", "sau dat lai");
  await seeAmount(agent, a, Y, "2,91 tỷ", "sau dat lai");
  await seeAmount(agent, a, Z, zPrice, "sau dat lai", { listPrice: true });
  await seeAmount(agent, a, W, "", "sau dat lai");
  await onMoment?.("dat-lai", agent, a);

  // 5. Company B, on the defaults throughout: its own X.
  await openInventory(other);
  await seeAmount(other, b, X, formatMoney(2_895_000_000), "san B mac dinh");
}

// ---- the scenario of E6 ----------------------------------------------------------------------------------------------

const brokerageAt = (bp: number) => `${label("BrokerageFee")} ${formatRatePercent(bp)}%`;

/** Company A6 with its four roles and three versions: the defaults «from before», 2% without registration, then 1%. */
async function companyWithVersions(browser: Browser, info: TestInfo, tag: string) {
  const a = await makeCompany(tag, ROLES);
  const admin = await signedIn(browser, info, a.email("CompanyAdmin"));
  await setSchedule(admin, "2", false);
  await setSchedule(admin, "1", false);
  return { a, admin };
}

/** The versions frame of company A6 as one role reads it. Empty when it holds. */
async function versionsProblems(page: Page, who: string): Promise<string[]> {
  await openPart(page);
  const box = versionsFrame(page);
  await expect(box, `${who}: khung cac muc`).toBeVisible();
  await expect(box.getByRole("listitem"), `${who}: ba dong`).toHaveCount(3);
  const problems: string[] = [];
  const rows = box.getByRole("listitem");
  const texts = await rows.allInnerTexts();
  const ids = (
    await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-version") ?? ""))
  ).map(Number);
  if (!(ids[0]! > ids[1]! && ids[1]! > ids[2]!))
    problems.push(`${who}: not newest first (${ids.join(", ")})`);
  if (!texts[0]!.includes(FEE_VERSIONS_COPY.current))
    problems.push(`${who}: first row without «${FEE_VERSIONS_COPY.current}»`);
  for (const [i, t] of texts.slice(1).entries())
    if (t.includes(FEE_VERSIONS_COPY.current))
      problems.push(`${who}: row ${i + 2} carries «${FEE_VERSIONS_COPY.current}»`);
  if (!texts[0]!.includes(brokerageAt(100)) || texts[0]!.includes(label("RegistrationFee")))
    problems.push(`${who}: first row is not 1% without the registration fee: «${texts[0]}»`);
  if (!texts[1]!.includes(brokerageAt(200)))
    problems.push(`${who}: second row is not 2%: «${texts[1]}»`);
  if (
    !texts[2]!.includes(FEE_VERSIONS_COPY.fromBefore) ||
    !texts[2]!.includes(label("RegistrationFee"))
  )
    problems.push(
      `${who}: last row is not the defaults «${FEE_VERSIONS_COPY.fromBefore}»: «${texts[2]}»`,
    );
  for (const [what, n] of [
    ["text field", await box.getByRole("textbox").count()],
    ["switch", await box.getByRole("switch").count()],
    ["button", await box.getByRole("button").count()],
    ["«…»", await box.locator('[data-slot="fee-more"]').count()],
  ] as const)
    if (n > 0) problems.push(`${who}: ${n} ${what} inside the versions frame`);
  return problems;
}

async function axeClean(page: Page, where: string) {
  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
  await page.waitForTimeout(250);
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(
      violations.map(
        (v) =>
          `${where} ${colorScheme} ${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
      ),
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

// ---- cases -----------------------------------------------------------------------------------------------------------

test.describe.configure({ mode: "serial" });

test.describe("lich su muc thue phi", () => {
  test("ve-tay-giu-sau-doi-muc", async ({ browser }, info) => {
    test.setTimeout(300_000);
    await scenarioE4(browser, info, info.project.name);
  });

  test("cac-muc-tren-man", async ({ browser }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "the fee part is read at 360 and 1440");
    test.setTimeout(240_000);
    const size = info.project.name;
    const { a, admin } = await companyWithVersions(browser, info, `m${size}`);
    const problems: string[] = [...(await versionsProblems(admin, "CompanyAdmin"))];
    for (const role of ["ListAgent", "BuyerAgent", "TeamLead"] as const)
      problems.push(
        ...(await versionsProblems(await signedIn(browser, info, a.email(role)), role)),
      );
    expect(problems).toEqual([]);

    const c = await makeCompany(`c${size}`, ["CompanyAdmin"]);
    const cAdmin = await signedIn(browser, info, c.email("CompanyAdmin"));
    await openPart(cAdmin);
    const box = versionsFrame(cAdmin);
    await expect(box).toBeVisible();
    await expect(box.getByRole("listitem")).toHaveCount(1);
    await expect(box.getByRole("listitem")).toHaveText(FEE_VERSIONS_COPY.noChange);
    await expect(box.getByText(FEE_VERSIONS_COPY.current)).toHaveCount(0);
    await expect(box.getByRole("button")).toHaveCount(0);
  });

  test("anh-ui-check", async ({ browser }, info) => {
    test.skip(!ANH, "frames only with LSMTP_ANH=1");
    const size = info.project.name;
    test.skip(size !== "360" && size !== "1440", "the ui-check frames use 360 and 1440");
    test.setTimeout(420_000);
    // E4-ui: the inventory around X and Y at the moments of the scenario.
    await scenarioE4(browser, info, `anh${size}`, async (moment, agent, a) => {
      if (size === "1440" || moment === "sau")
        await inventoryFrame(agent, info, a, `E4-${moment}-${size}`);
      // The scenario reads the inventory again after each moment.
    });
    // E6-ui: the fee part with the versions frame.
    const { admin } = await companyWithVersions(browser, info, `anhm${size}`);
    await openPart(admin);
    await suaTrang(versionsFrame(admin), (el) => el.scrollIntoView({ block: "center" }));
    if (size === "1440")
      await frame(admin, info, "E6-A-1440", ["light", "dark"], (s) =>
        s === "light" ? "-sang" : "-toi",
      );
    else await frame(admin, info, "E6-A-360-sang");
    if (size !== "1440") return;
    const c = await makeCompany(`anhc${size}`, ["CompanyAdmin"]);
    const cAdmin = await signedIn(browser, info, c.email("CompanyAdmin"));
    await openPart(cAdmin);
    await suaTrang(versionsFrame(cAdmin), (el) => el.scrollIntoView({ block: "center" }));
    await frame(cAdmin, info, "E6-C-1440-sang");
  });

  test("axe-sang-toi", async ({ browser }, info) => {
    test.skip(info.project.name !== "1440", "axe runs at 1440");
    test.setTimeout(180_000);
    const { admin } = await companyWithVersions(browser, info, "axe");
    await openPart(admin);
    await expect(versionsFrame(admin).getByRole("listitem")).toHaveCount(3);
    await axeClean(admin, "lich-su-muc-thue-phi");
  });
});
