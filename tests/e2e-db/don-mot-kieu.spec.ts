// Row NQ-C (don-mot-khoi-mot-kieu) in the browser, on this lane's Postgres:
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/don-mot-kieu.spec.ts
// One project is enough: every case opens its pages at the widths it needs. With NQC_BASE=1 the case «base» writes what
// these screens showed before the change (rang/base.json, two pictures and the machine they were taken on); it ran once, on the code of row NQ-B.
import { mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { feeVersionSeen, type FeeScheduleView } from "../../src/modules/company-config/fee-types";
import { LAYER_COPY } from "../../src/modules/company-config/ui/copy";
import { notSendableWhy } from "../../src/modules/sharing";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import {
  pictureFolder,
  pictureSets,
  picturesOf,
  readBase,
  WRITES_BASE,
  WRITES_PICTURES,
  statusPicture,
  thisMachine,
  writeBase,
  writeMachine,
  type Area,
  type FocusRead,
} from "../don-mot-kieu/base-read";
import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "each case opens the widths it needs");
});

const RUN = `${process.env["E2E_DB_RUN"] ?? process.pid}-${process.env["TEST_WORKER_INDEX"] ?? 0}`;
const PEOPLE: readonly Role[] = ["ListAgent", "CompanyAdmin", "BuyerAgent"];
/** What the cases open, written by makeCompany. */
const made = { company: "", call: "", saved: "", send: "", open: { id: "", code: "" } };
const emailOf = (role: Role) => `nqc-${role.toLowerCase()}-${RUN}@example.test`;
const stateOf = (role: Role) => join(tmpdir(), `onehub-e2e-db-nqc-${role}-${RUN}.json`);

/** One company with its people and the sample units. Every name is made up. */
async function makeCompany(): Promise<void> {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    const one = async (text: string, values: unknown[]) =>
      (await db.query<{ id: string }>(text, values)).rows[0]!.id;
    const company = await one("insert into companies (name) values ($1) returning id", [
      "[Sàn thử dọn một kiểu]",
    ]);
    made.company = company;
    let keeper = { id: "", name: "" };
    for (const role of PEOPLE) {
      const name = `[Tên] ${role}`;
      const id = await one(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [emailOf(role), name],
      );
      await db.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [company, id, name, [role]],
      );
      if (role === "ListAgent") keeper = { id, name };
    }
    await seedSampleInventory(db, company, keeper);
    // The unit whose owner is called: on offer with a price, two details missing.
    made.call = await one(
      `update listings set furnished = null, occupant_type = null
        where id = (select id from listings
                     where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'
                       and list_price is not null order by id limit 1)
       returning id`,
      [company, keeper.id],
    );
    // Its price has stood for 20 days, so it is on the keeper's Today as well.
    await db.query("alter table listings disable trigger listings_price_set_at");
    try {
      await db.query(
        `update listings set price_set_at = now() - interval '20 days', last_confirmed_at = null where id = $1`,
        [made.call],
      );
    } finally {
      await db.query("alter table listings enable trigger listings_price_set_at");
    }
    // Another of the keeper's: the one unit whose call is saved for good.
    made.saved = await one(
      `select id from listings
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'
          and list_price is not null and id <> $3 order by id desc limit 1`,
      [company, keeper.id, made.call],
    );
    // A unit ready to go to a customer.
    const ready = sampleInventoryData().current.filter((l) => notSendableWhy(l) === null);
    made.send = ready.map((l) => companyListingId(company, l.id)).find((id) => id !== made.call)!;
    // A unit on offer whose code names one unit of the catalog only: the draft finds it by itself.
    made.open = (
      await db.query<{ id: string; code: string }>(
        `select l.listing_id as id, split_part(a.value, '/', 2) as code
           from listing_units l
           join catalog_units u on u.upi = l.upi
           join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
          where l.company_id = $1 and l.open
            and (select count(*) from catalog_aliases b
                  where b.kind = 'ma_goc' and split_part(b.value, '/', 2) = split_part(a.value, '/', 2)) = 1
          order by code limit 1`,
        [company],
      )
    ).rows[0]!;
    // Three units wait for the catalog and one is matched; one that waits is called what the matched state is called.
    for (const code of ["[Mã] A-1", LAYER_COPY.matchedState, "[Mã] A-3"])
      await db.query("insert into company_pending_units (company_id, raw_code) values ($1, $2)", [
        company,
        code,
      ]);
    await db.query(
      `insert into company_pending_units (company_id, raw_code, unit_key, matched_at)
       select $1, '[Mã] A-4', unit_key, now() from catalog_units order by unit_key limit 1`,
      [company],
    );
  } finally {
    await db.end();
  }
}

test.beforeAll(async ({ browser }, info) => {
  if (info.project.name !== "1440") return;
  await makeCompany();
  for (const role of PEOPLE) {
    const context = await browser.newContext({ baseURL: info.project.use.baseURL! });
    await signInWithCode(await context.newPage(), emailOf(role));
    await context.storageState({ path: stateOf(role) });
    await context.close();
  }
});

const HEIGHT: Record<number, number> = { 1440: 900, 1024: 768, 414: 896, 360: 800 };

async function openAs(browser: Browser, role: Role, width: number, path: string): Promise<Page> {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL!,
    storageState: stateOf(role),
    viewport: { width, height: HEIGHT[width]! },
  });
  const page = await context.newPage();
  await page.goto(path);
  await pageReady(page);
  return page;
}

/**
 * The area a finger may press for one control: from its middle, each way, as far as the point still belongs to the
 * control or to the empty edge of its touch target, which hands the tap on. Read from what lies under each point.
 */
async function touchArea(control: Locator): Promise<Area> {
  await control.scrollIntoViewIfNeeded();
  await dungYen(control.page());
  return control.evaluate((el) => {
    const target = el.closest('[data-slot="touch-target"]');
    const box = el.getBoundingClientRect();
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
    const mine = (px: number, py: number) => {
      const at = document.elementFromPoint(px, py);
      return at !== null && (el.contains(at) || at === target);
    };
    const reach = (dx: number, dy: number) => {
      let n = 0;
      while (n < 400 && mine(x + dx * (n + 0.5), y + dy * (n + 0.5))) n += 0.5;
      return n;
    };
    return { width: reach(-1, 0) + reach(1, 0), height: reach(0, -1) + reach(0, 1) };
  });
}

const FEE_MENU = '[data-slot="fee-more"], [data-slot="row-actions"]';
const feeRow = (page: Page, code: string) => page.locator(`[data-fee="${code}"]`);
const feeMenu = (page: Page, code: string) => feeRow(page, code).locator(FEE_MENU);

async function openFees(browser: Browser, width: number): Promise<Page> {
  const page = await openAs(browser, "CompanyAdmin", width, "/settings/fee-schedule");
  await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
  return page;
}

/** Where the keyboard stands once it stopped moving. */
async function focusNow(page: Page): Promise<FocusRead> {
  const read = () =>
    page.evaluate((menu) => {
      const at = document.activeElement as HTMLElement | null;
      if (!at || at === document.body) return { row: null, control: "nothing" };
      const row = at.closest("[data-fee]")?.getAttribute("data-fee") ?? null;
      if (at.matches(menu)) return { row, control: "menu" };
      return {
        row,
        control: at.getAttribute("data-slot") ?? at.getAttribute("aria-label") ?? at.tagName,
      };
    }, FEE_MENU);
  let last = JSON.stringify(await read());
  for (let still = 0; still < 10;) {
    await page.waitForTimeout(100);
    const now = JSON.stringify(await read());
    still = now === last ? still + 1 : 0;
    last = now;
  }
  return JSON.parse(last) as FocusRead;
}

const menuItems = (page: Page) => page.getByRole("menuitem");

/** The items each own fee offers, and where the keyboard goes after each way of closing its menu. */
async function readFeeMenus(browser: Browser) {
  const items: Record<string, string[]> = {};
  const focus: Record<string, FocusRead> = {};
  const page = await openFees(browser, 1440);
  const FEES = "/api/v1/company/fee-schedule";
  const now = (await (await page.request.get(FEES)).json()) as FeeScheduleView;
  const put = await page.request.put(FEES, {
    data: {
      seenVersion: feeVersionSeen(now),
      items: [
        { code: "pit", rateBasisPoints: 200, included: true },
        { code: "brokerage", rateBasisPoints: 200, included: true, name: "Phí môi giới thử" },
        { code: "registration", rateBasisPoints: 50, included: true },
      ],
    },
  });
  expect(put.status(), await put.text()).toBe(200);
  const fresh = async () => {
    await page.reload();
    await pageReady(page);
    await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
  };
  await fresh();
  const codes = await page
    .locator("[data-fee]")
    .evaluateAll((all) => all.map((el) => el.getAttribute("data-fee")!));
  for (const code of codes) {
    if ((await feeMenu(page, code).count()) === 0) {
      items[code] = [];
      continue;
    }
    await feeMenu(page, code).click();
    await expect(menuItems(page).first()).toBeVisible();
    items[code] = (await menuItems(page).allInnerTexts()).map((t) => t.trim());
    await page.keyboard.press("Escape");
    await expect(menuItems(page)).toHaveCount(0);
    focus[`${code} · Esc`] = await focusNow(page);
  }
  const own = codes.filter((code) => items[code]!.length > 0);
  // Every item of the first own fee, each on a page read again, so one pick never stands on another.
  for (const [n, name] of items[own[0]!]!.entries()) {
    await fresh();
    await feeMenu(page, own[0]!).click();
    await menuItems(page).nth(n).click();
    focus[`${own[0]} · ${name}`] = await focusNow(page);
  }
  // The last own fee, then the only one left: the way back when no fee stands after the removed one.
  await fresh();
  for (const code of [...own].reverse()) {
    await feeMenu(page, code).click();
    await menuItems(page).last().click();
    await expect(feeRow(page, code)).toHaveCount(0);
    focus[`${code} · removed from the end`] = await focusNow(page);
  }
  await page.context().close();
  return { feeMenuItems: items, feeFocus: focus };
}

async function readTouch(browser: Browser) {
  const members = await openAs(browser, "CompanyAdmin", 360, "/settings/members");
  await expect(members.locator('[data-state="ready"]')).toBeVisible();
  const fees = await openFees(browser, 360);
  const head = '[data-slot="page-header-action"] button';
  const touch = {
    members: await touchArea(members.locator(head)),
    fees: await touchArea(fees.locator(head)),
    feeMenu: await touchArea(feeMenu(fees, "brokerage")),
  };
  await members.context().close();
  await fees.context().close();
  return touch;
}

/** The inventory's status button at rest, as pixels. */
async function shootStatusButton(browser: Browser, width: number, path?: string): Promise<Buffer> {
  const page = await openAs(browser, "ListAgent", width, "/inventory");
  await regionReady(page);
  await themKieu(page, {
    // The type tabs of a later row (BHH2) stand before this button and move it by part of a pixel; not in this tree yet.
    content:
      "[data-slot=type-scope], nextjs-portal { display: none !important; } * { transition: none !important; }",
  });
  const button = page.locator('[data-slot="status-menu"]:visible').first();
  await expect(button).toBeVisible();
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await dungYen(page);
  const shot = await chupAnh(button, path ? { path } : {});
  await page.context().close();
  return shot;
}

test("base · the pictures of the status button on this kind of machine", async ({ browser }) => {
  test.skip(!WRITES_PICTURES, "taken once for each kind of machine, on the code before the change");
  test.setTimeout(300_000);
  const machine = thisMachine(browser.version());
  const folder = pictureFolder(machine);
  mkdirSync(folder, { recursive: true });
  for (const width of [1440, 360]) {
    const first = await shootStatusButton(browser, width, statusPicture(folder, width));
    // The same button twice: a picture that is not the same as itself could prove nothing later.
    expect(first.equals(await shootStatusButton(browser, width)), `steady at ${width}`).toBe(true);
  }
  writeMachine(machine);
});

test("base · what these screens showed before the change", async ({ browser }) => {
  test.skip(!WRITES_BASE, "written once, on the code before the change");
  test.setTimeout(600_000);
  const touch = await readTouch(browser);
  const menus = await readFeeMenus(browser);
  console.log(JSON.stringify({ touch, ...menus }, null, 2));
  writeBase({ touch, ...menus });
});

const SETTINGS = ["profile", "companies", "appearance", "roles", "admin-log", "zalo"] as const;

/** The left and right edge of a settings page's content against its work area, and whether the page scrolls sideways. */
const readSettings = (page: Page) =>
  page.evaluate(() => {
    const head = document.querySelector('[data-slot="page-header"]')!;
    const area = head.getBoundingClientRect();
    // What is drawn under the head: the first element with a border or a box of its own, not the empty wrappers.
    const content =
      head.parentElement!.lastElementChild!.firstElementChild!.getBoundingClientRect();
    const root = document.scrollingElement!;
    return {
      left: content.left - area.left,
      right: area.right - content.right,
      sideways: root.scrollWidth - root.clientWidth,
    };
  });

test("look · six settings pages fill their work area", async ({ browser }) => {
  test.setTimeout(300_000);
  const problems: string[] = [];
  for (const width of [1440, 1024, 360])
    for (const name of SETTINGS) {
      const page = await openAs(browser, "CompanyAdmin", width, `/settings/${name}`);
      await expect(page.locator("h1")).toBeVisible();
      await dungYen(page);
      const { left, right, sideways } = await readSettings(page);
      if (Math.abs(left) > 1 || Math.abs(right) > 1)
        problems.push(`settings page narrower than its work area: ${name}`);
      if (sideways > 0) problems.push(`settings page scrolls sideways: ${name} ${width}`);
      await page.context().close();
    }
  expect(problems).toEqual([]);
});

test("look · the head buttons of Members and Fees", async ({ browser }) => {
  const head = '[data-slot="page-header-action"] button';
  const problems: string[] = [];
  for (const [name, path] of [
    ["members", "/settings/members"],
    ["fees", "/settings/fee-schedule"],
  ] as const) {
    const page = await openAs(browser, "CompanyAdmin", 1440, path);
    const button = page.locator(head);
    await expect(button).toBeVisible();
    const height = Math.round((await button.boundingBox())!.height);
    if (height !== 28) problems.push(`page-head button ${height} px, not 28: ${name}`);
    if ((await button.locator("svg").count()) > 0)
      problems.push(`page-head button has an icon: ${name}`);
    await page.context().close();
  }
  expect(problems).toEqual([]);
  const { touch } = readBase();
  const now = await readTouch(browser);
  for (const key of ["members", "fees"] as const) {
    expect(now[key].width, `touch width at 360: ${key}`).toBeGreaterThanOrEqual(touch[key].width);
    expect(now[key].height, `touch height at 360: ${key}`).toBeGreaterThanOrEqual(
      touch[key].height,
    );
  }
});

// ── The answers of a call: choosing one moves nothing ────────────────────────────────────────────────────────────

const RESULTS = "[data-call-choice]";
/** The branches of «Chốt, cọc»: the record and the sheet draw them each their own way. */
const BRANCHES = "[data-call-deal], fieldset [data-call-outcome]";

interface Answer {
  name: string;
  left: number;
  top: number;
  width: number;
  cut: boolean;
}
/** Each answer drawn, placed against its own group: a sheet that grows from the foot carries the group with it. */
const readAnswers = (answers: Locator): Promise<Answer[]> =>
  answers.evaluateAll((all) =>
    all
      .filter((el) => el.checkVisibility())
      .map((el) => {
        const box = el.getBoundingClientRect();
        const group = el.parentElement!.getBoundingClientRect();
        const words = document.createRange();
        words.selectNodeContents(el);
        const text = words.getBoundingClientRect();
        const clipped = [el, ...el.querySelectorAll<HTMLElement>("*")].some(
          (part) => part.scrollWidth > part.clientWidth + 1 && part.clientWidth > 0,
        );
        return {
          name: el.textContent!.trim(),
          left: box.left - group.left,
          top: box.top - group.top,
          width: box.width,
          cut: clipped || text.left < box.left - 1 || text.right > box.right + 1,
        };
      }),
  );

/**
 * Presses every answer of a group in turn, and says which button moved, changed width or lost a letter. `leaves` counts
 * the answers at the end that record at once and close: they are never seen chosen, and are only read where they stand.
 */
async function pressEach(where: string, answers: Locator, leaves = 0): Promise<string[]> {
  await expect(answers.first()).toBeVisible();
  const page = answers.page();
  await dungYen(page);
  const before = await readAnswers(answers);
  expect(before.length, `${where}: a group of answers`).toBeGreaterThan(1);
  const problems = before
    .filter((was) => was.cut)
    .map((was) => `answer cut: ${where}: «${was.name}», nothing chosen yet`);
  for (let i = 0; i < before.length - leaves; i += 1) {
    await answers.nth(i).click();
    await expect(answers.nth(i).locator("svg"), `${where}: ${before[i]!.name}`).toHaveCount(1);
    await dungYen(page);
    const now = await readAnswers(answers);
    before.forEach((was, j) => {
      const is = now[j]!;
      const says = `${where}: «${was.name}», «${before[i]!.name}» chosen`;
      if (Math.abs(is.left - was.left) > 1 || Math.abs(is.top - was.top) > 1)
        problems.push(`answer moved: ${says}`);
      if (Math.abs(is.width - was.width) > 1) problems.push(`answer changed width: ${says}`);
      if (is.cut) problems.push(`answer cut: ${says}`);
    });
  }
  return problems;
}

async function openRecord(browser: Browser, width: number, id: string): Promise<Page> {
  const page = await openAs(browser, "ListAgent", width, `/inventory?record=${id}`);
  await expect(page.locator('[data-slot="record-panel"]')).toHaveAttribute("data-record-id", id);
  return page;
}
async function openCall(browser: Browser, width: number, id = made.call): Promise<Page> {
  const page = await openRecord(browser, width, id);
  await page.locator('[data-slot="record-call-open"]').click();
  await expect(page.locator('[data-slot="call-result"]')).toBeVisible();
  return page;
}
async function openTodayCall(browser: Browser, width: number): Promise<Page> {
  const page = await openAs(browser, "ListAgent", width, "/");
  const card = page.locator('[data-slot="today-list"] [data-listing]').filter({ visible: true });
  // At a desk the card says «Ghi cuộc gọi», on a phone «Gọi» or that there is no number yet; all open the same panel.
  await card
    .first()
    .getByRole("button", { name: /^(Ghi cuộc gọi|Gọi|Chưa có số chủ nhà) · / })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  return page;
}

test("look · the answers of a call stay where they are", async ({ browser }) => {
  test.setTimeout(300_000);
  const problems: string[] = [];
  for (const width of [1440, 360])
    // Today's sheet records «Không nghe máy», its last answer, and closes: nobody sees it chosen there.
    for (const [place, open, leaves] of [
      ["record", openCall, 0],
      ["today", openTodayCall, 1],
    ] as const) {
      const page = await open(browser, width);
      const where = `${place} ${width}`;
      const scope = page.locator('[data-slot="call-result"]').filter({ visible: true });
      problems.push(...(await pressEach(`${where} result`, scope.locator(RESULTS), leaves)));
      await scope.locator('[data-call-choice="deal"]').click();
      problems.push(...(await pressEach(`${where} branch`, scope.locator(BRANCHES))));
      await page.context().close();
    }
  expect(problems).toEqual([]);
});

test("look · the answers of a missing detail stay where they are", async ({ browser }) => {
  const page = await openCall(browser, 1440);
  await page.locator('[data-call-tab="missing"]').click();
  const groups = page.locator("[data-call-detail]");
  await expect(groups.first()).toBeVisible();
  const problems: string[] = [];
  for (const detail of await groups.evaluateAll((all) =>
    all.map((el) => el.getAttribute("data-call-detail")!),
  ))
    problems.push(
      ...(await pressEach(
        detail,
        page.locator(`[data-call-detail="${detail}"] button[aria-pressed]`),
      )),
    );
  expect(problems).toEqual([]);
  await page.context().close();
});

// ── Leaving the call and the draft, with real keys and presses ───────────────────────────────────────────────────

/** Every request that would write, from now on. */
function watchWrites(page: Page): string[] {
  const sent: string[] = [];
  page.on("request", (r) => {
    const path = new URL(r.url()).pathname;
    if (r.method() !== "GET" && path.startsWith("/api/v1/") && !path.includes("vitals"))
      sent.push(`${r.method()} ${path}`);
  });
  return sent;
}
const question = (page: Page) => page.locator('[data-slot="record-leave"]');
const record = (page: Page) => page.locator('[data-slot="record-panel"]');

const WAYS: Record<
  string,
  { go: (page: Page) => Promise<void>; left: (page: Page) => Promise<void> }
> = {
  "«Thôi»": {
    go: (page) => page.locator('[data-slot="call-cancel"]').click(),
    left: async (page) => {
      await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
      await expect(record(page)).toHaveAttribute("data-record-id", made.call);
    },
  },
  Esc: {
    go: (page) => page.keyboard.press("Escape"),
    left: async (page) => {
      await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
      await expect(record(page)).toHaveAttribute("data-record-id", made.call);
    },
  },
  "×": {
    go: (page) => page.locator('[data-slot="record-panel-close"]').click(),
    left: (page) => expect(record(page)).toHaveCount(0),
  },
  "another unit": {
    go: async (page) => {
      const next = record(page).getByRole("button", { name: GRID_COPY.record.next, exact: true });
      if (await next.isEnabled()) return next.click();
      await record(page)
        .getByRole("button", { name: GRID_COPY.record.previous, exact: true })
        .click();
    },
    left: async (page) => {
      await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
      await expect(record(page)).not.toHaveAttribute("data-record-id", made.call);
    },
  },
};

for (const [way, { go, left }] of Object.entries(WAYS))
  test(`call · ${way}: a pick alone leaves at once, a note is asked about`, async ({ browser }) => {
    const page = await openCall(browser, 1440);
    const sent = watchWrites(page);
    await page.keyboard.press("g");
    await expect(page.locator('[data-call-choice="keep"]')).toHaveAttribute("aria-pressed", "true");
    await go(page);
    await left(page);
    expect(await question(page).count(), "asked about a pick alone").toBe(0);
    await page.context().close();

    const typed = await openCall(browser, 1440);
    const writes = watchWrites(typed);
    const note = typed.locator('[data-call-field="note"]');
    await note.pressSequentially("[Ghi chú]");
    await go(typed);
    await expect(question(typed), "note dropped without asking").toBeVisible();
    await typed.locator('[data-slot="record-leave-stay"]').click();
    await expect(question(typed)).toHaveCount(0);
    await expect(note).toHaveValue("[Ghi chú]");
    await go(typed);
    await pressAnswer(typed.locator('[data-slot="record-leave-drop"]'));
    await left(typed);
    expect([...sent, ...writes]).toEqual([]);
    await typed.context().close();
  });

const draft = (page: Page) => page.locator('[data-slot="record-panel"][data-record-mode="draft"]');
async function openDraft(browser: Browser): Promise<Page> {
  const page = await openAs(browser, "ListAgent", 1440, "/inventory");
  await regionReady(page);
  await page.locator('[data-slot="create-listing"]').filter({ visible: true }).first().click();
  await expect(draft(page)).toBeVisible();
  return page;
}

test("draft · emptied again it closes at once; one word left is asked about", async ({
  browser,
}) => {
  const page = await openDraft(browser);
  const sent = watchWrites(page);
  for (const id of ["draft-unit-code", "draft-list-price"]) {
    const field = page.locator(`#${id}`);
    await field.pressSequentially("77");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Backspace");
    await expect(field).toHaveValue("");
  }
  await page.locator('[data-slot="record-panel-close"]').click();
  await expect(draft(page), "asked about an emptied draft").toHaveCount(0);

  await page.locator('[data-slot="create-listing"]').filter({ visible: true }).first().click();
  const price = page.locator("#draft-list-price");
  await price.pressSequentially("7,77");
  await page.locator('[data-slot="record-panel-close"]').click();
  await expect(question(page)).toBeVisible();
  await page.locator('[data-slot="record-leave-stay"]').click();
  await expect(price).toHaveValue("7,77");
  expect(sent).toEqual([]);
  await page.context().close();
});

test("draft · «Mở hồ sơ»: the code alone goes straight, with a price it asks", async ({
  browser,
}) => {
  const page = await openDraft(browser);
  const sent = watchWrites(page);
  const { id, code } = made.open;
  const link = draft(page).locator('[data-slot="draft-open-record"]').first();
  await page.locator("#draft-unit-code").pressSequentially(code);
  await expect(link).toBeVisible();
  await link.click();
  await expect(record(page)).toHaveAttribute("data-record-id", id);
  expect(await question(page).count()).toBe(0);
  await page.context().close();

  const priced = await openDraft(browser);
  const writes = watchWrites(priced);
  const open = draft(priced).locator('[data-slot="draft-open-record"]').first();
  await priced.locator("#draft-unit-code").pressSequentially(code);
  await expect(open).toBeVisible();
  await priced.locator("#draft-list-price").pressSequentially("7,77");
  await open.click();
  await expect(question(priced), "typed price lost when the record opened").toBeVisible();
  await priced.locator('[data-slot="record-leave-stay"]').click();
  await expect(priced.locator("#draft-unit-code")).toHaveValue(code);
  await expect(priced.locator("#draft-list-price")).toHaveValue("7,77");
  await open.click();
  await pressAnswer(priced.locator('[data-slot="record-leave-drop"]'));
  await expect(record(priced)).toHaveAttribute("data-record-id", id);
  expect([...sent, ...writes]).toEqual([]);
  await priced.context().close();
});

// ── Units waiting for the catalog ────────────────────────────────────────────────────────────────────────────────

test("pending · the quick filter counts, narrows, survives a reload and lets go", async ({
  browser,
}) => {
  const page = await openAs(browser, "CompanyAdmin", 1440, "/settings/pending-units");
  const rows = page.locator("tbody tr").filter({ has: page.locator('[data-slot="typed-cell"]') });
  const left = async (n: number) => {
    await expect
      .poll(() => rows.count(), { message: `quick filter left other than ${n} rows` })
      .toBe(n);
  };
  const button = page.locator('[data-slot="status-menu"]').filter({ visible: true });
  const line = (words: string) => page.getByRole("menuitemradio", { name: words });
  await left(4);
  await button.click();
  await expect(line(LAYER_COPY.waiting)).toContainText("3");
  await expect(line(LAYER_COPY.matchedState)).toContainText("1");
  await line(LAYER_COPY.waiting).click();
  await left(3);
  await page.reload();
  await pageReady(page);
  await left(3);
  await button.click();
  await page.getByRole("menuitemradio").first().click();
  await left(4);
  // The unit called «Đã khớp» waits: its code is plain words, its state wears the colour of waiting.
  const named = rows.filter({ hasText: LAYER_COPY.waiting }).filter({
    hasText: LAYER_COPY.matchedState,
  });
  await expect(named).toHaveCount(1);
  await expect(named.locator('[data-slot="badge"]'), "state colour read from the words").toHaveText(
    [LAYER_COPY.waiting],
  );
  await page.context().close();
});

for (const width of [360, 414, 1024, 1440])
  test(`pending · ${width}: the quick filter comes back with Back, a reload and its address, and stays let go`, async ({
    browser,
  }) => {
    const page = await openAs(browser, "CompanyAdmin", width, "/settings/pending-units");
    const rows = page.locator("tbody tr").filter({ has: page.locator('[data-slot="typed-cell"]') });
    const left = (n: number, when: string) =>
      expect.poll(() => rows.count(), { message: when }).toBe(n);
    const button = page.locator('[data-slot="status-menu"]').filter({ visible: true });
    const query = () => new URL(page.url()).search;
    const awayAndBack = async () => {
      await page.locator('a[href="/"]').filter({ visible: true }).first().click();
      await page.waitForURL((url) => url.pathname === "/");
      await page.goBack();
      await page.waitForURL("**/settings/pending-units**");
      await pageReady(page);
    };
    await left(4, "all four at first");
    await button.click();
    await page.getByRole("menuitemradio", { name: LAYER_COPY.waiting }).click();
    await left(3, "three wait");
    await awayAndBack();
    await left(3, "Back lost the filter");
    expect(query(), "Back took the filter out of the address").toBe("?match=waiting");
    await page.reload();
    await pageReady(page);
    await left(3, "a reload lost the filter");
    expect(query(), "a reload took the filter out of the address").toBe("?match=waiting");
    await page.goto("/settings/pending-units");
    await left(4, "the bare address filters");
    await page.goto("/settings/pending-units?match=waiting");
    await pageReady(page);
    await left(3, "opened from its address, it does not filter");
    expect(query(), "opening took the filter out of the address").toBe("?match=waiting");
    // The other way: this page was read at an address that filters. Let go, Back does not bring the filter again.
    await button.click();
    await page.getByRole("menuitemradio").first().click();
    await left(4, "the filter was not let go");
    await awayAndBack();
    await left(4, "Back brought a filter that was let go");
    expect(query(), "Back put the filter in the address again").toBe("");
    await page.context().close();
  });

test("pending · the inventory's status button is the one it was, to the pixel", async ({
  browser,
}) => {
  test.skip(
    process.env["NQC_PICTURES"] !== "1",
    "the pictures hold on the kinds of machine they were taken on",
  );
  const folder = picturesOf(thisMachine(browser.version()), pictureSets());
  for (const width of [1440, 360]) {
    const now = await shootStatusButton(browser, width);
    const before = readFileSync(statusPicture(folder, width));
    expect(now.equals(before), `status button changed: ${width}`).toBe(true);
  }
});

// ── Waiting, failing, and the menu of a fee ──────────────────────────────────────────────────────────────────────

const LATE = ".onehub-reveal-after-1s";
/** Notes, from the page's first moment, how long the waiting frame was there before it was seen. */
const noteWhenSeen = (page: Page) =>
  page.addInitScript((late) => {
    const seen = window as unknown as { __late?: { from: number; at?: number } };
    const look = (now: number) => {
      const el = document.querySelector(late);
      if (el && !seen.__late) seen.__late = { from: now };
      if (el && seen.__late && seen.__late.at === undefined && getComputedStyle(el).opacity !== "0")
        if (getComputedStyle(el).visibility !== "hidden") seen.__late.at = now;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, LATE);

for (const [name, path, api, title] of [
  ["Members", "/settings/members", "**/api/v1/members", label("Member")],
  ["Fees", "/settings/fee-schedule", "**/api/v1/company/fee-schedule", label("FeeSchedule")],
] as const)
  for (const width of [1440, 360])
    test(`waiting · ${name} at ${width}: the frame comes after a second and stays where it is`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        baseURL: test.info().project.use.baseURL!,
        storageState: stateOf("CompanyAdmin"),
        viewport: { width, height: HEIGHT[width]! },
      });
      const page = await context.newPage();
      await noteWhenSeen(page);
      let answer = () => {};
      const held = new Promise<void>((go) => (answer = go));
      await page.route(api, async (route) => {
        await held;
        await route.continue();
      });
      await page.goto(path);
      const list = page.getByRole("list", { name: title, exact: true, includeHidden: true });
      const readFrame = () =>
        list.evaluate((el) => {
          const frame = el.closest('[data-slot="frame-panel"]')!.parentElement!;
          const name = frame.querySelector(
            '[data-slot="frame-panel-title"], [data-slot="frame-title"]',
          )!;
          const [box, words] = [frame.getBoundingClientRect(), name.getBoundingClientRect()];
          return { top: box.top, left: box.left, nameTop: words.top, nameLeft: words.left };
        });
      await page.waitForFunction(
        () => (window as unknown as { __late?: { at?: number } }).__late?.at !== undefined,
      );
      const late = await page.evaluate(() => {
        const { from, at } = (window as unknown as { __late: { from: number; at: number } }).__late;
        return at - from;
      });
      expect(late, "the waiting frame showed too early").toBeGreaterThan(900);
      expect(late, "the waiting frame showed too late").toBeLessThan(1500);
      await dungYen(page);
      const waiting = await readFrame();
      await expect(list.locator('[data-part="waiting"]')).toHaveCount(4);
      answer();
      await expect(page.locator('[data-part="waiting"]')).toHaveCount(0);
      await dungYen(page);
      const ready = await readFrame();
      for (const side of ["top", "left", "nameTop", "nameLeft"] as const)
        expect(
          Math.abs(ready[side] - waiting[side]),
          `the frame moved: ${side}`,
        ).toBeLessThanOrEqual(1);
      await context.close();
    });

test("waiting · «Thử lại» of the log reads it again", async ({ browser }) => {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  // A line at the end of time cannot be written as a moment: this company's log alone fails to be read.
  const { id } = (
    await db.query<{ id: string }>(
      `insert into admin_events (company_id, at, kind, subject_user, roles_after)
       select $1, 'infinity', 'member-invited', user_id, roles from company_members where company_id = $1 limit 1
       returning id`,
      [made.company],
    )
  ).rows[0]!;
  const mend = async () => {
    await db.query("begin");
    await db.query("alter table admin_events disable trigger admin_events_append_only");
    await db.query("delete from admin_events where id = $1", [id]);
    await db.query("alter table admin_events enable trigger admin_events_append_only");
    await db.query("commit");
  };
  try {
    const page = await openAs(browser, "CompanyAdmin", 1440, "/settings/admin-log");
    const failed = page.locator('[data-slot="page-state"][data-kind="error"]');
    const retry = failed.getByRole("button");
    await expect(failed).toBeVisible();
    const words = await failed.innerText();
    await retry.click();
    await expect(retry).toBeEnabled();
    expect(await failed.innerText(), "still failing: the same words").toBe(words);
    await mend();
    await retry.click();
    await expect(failed, "retry did not read again").toHaveCount(0);
    await page.context().close();
  } finally {
    await db.query("rollback").catch(() => undefined);
    if ((await db.query("select from admin_events where id = $1", [id])).rowCount) await mend();
    await db.end();
  }
});

test("waiting · the menu of a fee offers and returns what it did", async ({ browser }) => {
  test.setTimeout(300_000);
  const base = readBase();
  const now = await readFeeMenus(browser);
  for (const [code, items] of Object.entries(base.feeMenuItems))
    for (const item of items)
      expect(now.feeMenuItems[code], `fee menu lost ${item}`).toContain(item);
  expect(now).toEqual({ feeMenuItems: base.feeMenuItems, feeFocus: base.feeFocus });
  const { feeMenu } = await readTouch(browser);
  expect(feeMenu.width).toBeGreaterThanOrEqual(base.touch.feeMenu.width);
  expect(feeMenu.height).toBeGreaterThanOrEqual(base.touch.feeMenu.height);
});

// ── The watch the cases above rest on ────────────────────────────────────────────────────────────────────────────

test("call · control: a call that is saved is one write to the watch", async ({ browser }) => {
  const page = await openCall(browser, 1440, made.saved);
  const sent = watchWrites(page);
  await page.keyboard.press("g");
  await expect(page.locator('[data-call-choice="keep"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-slot="call-save"]').click();
  await expect(page.locator('[data-record-mode="call"]')).toHaveCount(0);
  expect(sent).toEqual([`PATCH /api/v1/listings/${made.saved}`]);
  await page.context().close();
});

// ── Pictures for the eye (E12) ───────────────────────────────────────────────────────────────────────────────────

test("shots · the screens this row changed, for a person to look at", async ({ browser }) => {
  const into = process.env["NQC_SHOTS"];
  test.skip(!into, "pictures are taken when a folder is named");
  test.setTimeout(300_000);
  mkdirSync(into!, { recursive: true });
  const shoot = async (page: Page, name: string, scheme: "light" | "dark" = "light") => {
    await page.emulateMedia({ colorScheme: scheme });
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    await dungYen(page);
    await chupAnh(page, { path: join(into!, `${name}.png`) });
  };
  for (const [width, scheme] of [
    [1440, "light"],
    [1440, "dark"],
    [360, "light"],
    [360, "dark"],
  ] as const) {
    const page = await openCall(browser, width);
    await shoot(page, `call-${width}-${scheme}`, scheme);
    await page.locator('[data-call-choice="deal"]').click();
    await page.locator(BRANCHES).first().click();
    await shoot(page, `deal-${width}-${scheme}`, scheme);
    await page.context().close();
  }
  for (const [name, path] of [
    ["members", "/settings/members"],
    ["profile", "/settings/profile"],
    ["fees", "/settings/fee-schedule"],
    ["pending", "/settings/pending-units"],
  ] as const)
    for (const width of [1440, 360]) {
      const page = await openAs(browser, "CompanyAdmin", width, path);
      await expect(page.locator('[data-part="waiting"]')).toHaveCount(0);
      // The frame of the list stands before its rows do.
      if (name === "pending")
        await expect(page.locator('tbody tr:has([data-slot="typed-cell"])')).toHaveCount(4);
      await shoot(page, `${name}-${width}`);
      await page.context().close();
    }
  const sender = await openAs(browser, "BuyerAgent", 1440, "/sent");
  await expect(sender.locator('[data-slot="empty-link"]')).toBeVisible();
  await shoot(sender, "sent-empty-1440");
  const res = await sender.request.post("/api/v1/share-links", {
    data: { listingIds: [made.send], recipientName: "[Tên] khách" },
  });
  expect(res.ok(), await res.text()).toBe(true);
  await sender.reload();
  await pageReady(sender);
  await sender.locator('[data-slot="data-region-body"] [data-record-open]').first().click();
  await expect(sender.locator('[data-slot="sent-record-fields"]')).toBeVisible();
  await shoot(sender, "sent-link-1440");
  await sender.context().close();
});
