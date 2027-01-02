// Row NQ-E on the real product: words typed in an open record outlive a picked status, a turned phone, another project in
// the column and a unit taken away by somebody else; and they never outlive the person or the company they were typed in.
// Groups, each run alone by _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh: «status», «phone», «link», «people», «shots».
import { mkdirSync, writeFileSync } from "node:fs";

import { expect, test, type Locator, type Page, type Request } from "@playwright/test";

import { formatMoneyPrecise, statusLabel } from "../../src/lib/format";
import { LOGIN_COPY } from "../../src/app/login/copy";
import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { litStatus, pickStatus } from "../e2e/bang-hang-mot-dong-cong-cu-buoc";
import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { chupAnh, pageReady, suaTrang, themKieu } from "../e2e/sua-trang";
import {
  closeOwner,
  makeWorld,
  openInventory,
  owner,
  rows,
  signedIn,
  type World,
} from "./them-can-san";

const WORDS = "[Tên] hẹn gọi lại chiều mai";
const PRICE = "2 tỷ 8";
const OTHER = "Pending" as const;
const RUNS = ".acceptance-runs/giu-chu-khi-ho-so-dung-lai";
/** The widths with a list beside the record (AC-1, AC-5, AC-6). */
const SIDE_BY_SIDE = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
];
const COLUMN = '[data-slot="app-shell-second-column"]';

test.skip(({ viewport }) => viewport?.width !== 1440, "it sets widths of its own");
test.setTimeout(180_000);
test.afterAll(closeOwner);

const slot = (page: Page, name: string) => page.locator(`[data-slot="${name}"]`);
const record = (page: Page) => slot(page, "record-panel");
const question = (page: Page) =>
  page.locator('[data-slot="record-leave"], [data-slot="discard-changes"]');

interface Kept {
  id: string;
  version: number;
  code: string;
  price: string;
}
/**
 * A unit on offer the list agent keeps, as the database has it. The same one in every run: a listing's id is made from the
 * company's, so an order by it would open another unit each time; the catalog's code stays.
 */
async function kept(w: World): Promise<Kept> {
  const [one] = await rows<{ id: string; version: number; code: string; price: string }>(
    `select l.id, l.version, u.unit_number as code, l.list_price::text as price
       from listings l join listing_units lu on lu.listing_id = l.id join catalog_units u on u.upi = lu.upi
      where l.company_id = $1 and l.list_agent_user_id = $2 and l.standard_status = 'Active' and l.list_price is not null
      order by lu.upi limit 1`,
    [w.companyId, w.people.ListAgent!.userId],
  );
  expect(one, "the scene: the person keeps no unit on offer").toBeDefined();
  return { ...one!, price: formatMoneyPrecise(Number(one!.price)) };
}

interface Work {
  query: (unit: Kept) => string;
  start: (page: Page) => Promise<void>;
  field: (page: Page) => Locator;
  text: string;
}
const ofUnit = (unit: Kept) => `?record=${unit.id}`;
const WORKS: Record<string, Work> = {
  "sửa căn": {
    query: ofUnit,
    start: (page) => record(page).locator('[data-slot="record-edit"]').click(),
    field: (page) => page.locator("#record-edit-listPrice"),
    text: PRICE,
  },
  "ghi chủ nhà": {
    query: ofUnit,
    start: (page) => record(page).locator('[data-action="addListingOwner"]').first().click(),
    field: (page) => slot(page, "owner-form").getByLabel(label("OwnerName"), { exact: true }),
    text: WORDS,
  },
  "ghi cuộc gọi": {
    query: ofUnit,
    start: (page) => slot(page, "record-call-open").click(),
    field: (page) => page.locator('[data-call-field="note"]'),
    text: WORDS,
  },
  "soạn căn mới": {
    query: () => "?them=1",
    start: async () => {},
    field: (page) => page.locator("#draft-list-price"),
    text: PRICE,
  },
};
/** The call as a phone has it: a sheet from the bottom, where the new price is what is typed. */
const SHEET: Work = {
  query: ofUnit,
  start: async (page) => {
    await slot(page, "record-call-open").click();
    await page.locator('[data-call-choice="lower"]').click();
  },
  field: (page) => slot(page, "call-result").locator("input").first(),
  text: PRICE,
};

/** Types, and marks the very box: one drawn anew has the mark no more. */
async function type(page: Page, work: Work): Promise<void> {
  await work.start(page);
  await work.field(page).fill(work.text);
  await expect(work.field(page), "the scene: nothing was typed").toHaveValue(work.text);
  await suaTrang(work.field(page), (el) => el.setAttribute("data-nqe", ""));
  await dungYen(page);
}
async function stillTyped(page: Page, work: Work, when: string): Promise<void> {
  await dungYen(page);
  await expect(work.field(page), `typed words lost: ${when}`).toHaveValue(work.text);
  await expect(
    work.field(page),
    `typed words lost: the box was drawn anew, ${when}`,
  ).toHaveAttribute("data-nqe", "");
}

async function scene(
  browser: Parameters<typeof signedIn>[0],
  info: Parameters<typeof signedIn>[1],
  tag: string,
  size?: { width: number; height: number },
) {
  const w = await makeWorld(info, `nqe-${tag}`, ["ListAgent"]);
  const unit = await kept(w);
  const { context, page } = await signedIn(browser, info, w, "ListAgent", size ? { size } : {});
  return { w, unit, context, page };
}

for (const width of [1440, 1024])
  for (const [name, work] of Object.entries(WORKS))
    test(`status · ${name} · ${width}`, async ({ browser }, info) => {
      const { w, unit, context, page } = await scene(browser, info, "tt", { width, height: 900 });
      await openInventory(page, work.query(unit));
      await type(page, work);
      for (const status of ["Active", OTHER, null] as const) {
        await pickStatus(
          page,
          status === null
            ? `Mọi ${label("StandardStatus").toLocaleLowerCase("vi")}`
            : statusLabel(status),
        );
        await stillTyped(page, work, `${status}`);
        await expect(question(page), "asked though nothing is left").toHaveCount(0);
        expect(await litStatus(page)).toBe(status ?? "all");
        // The list is the one of the status: counted in the database, not on the page. A unit is one row whatever it was
        // offered before, so units are counted; the line at the foot says it, a number elsewhere could be anything.
        const [count] = await rows<{ n: number; all: number }>(
          `select count(distinct lu.upi) filter (where $2::text is null or l.standard_status = $2)::int as n,
                  count(distinct lu.upi)::int as all
             from listings l join listing_units lu on lu.listing_id = l.id where l.company_id = $1`,
          [w.companyId, status],
        );
        const { n, all } = count!;
        expect(n, "the scene: no unit of this status").toBeGreaterThan(0);
        await expect(slot(page, "region-footer-count"), "the list is of another status").toHaveText(
          status === null ? GRID_COPY.rowCount(all) : GRID_COPY.filteredCount(n, all),
        );
        expect(new URL(page.url()).searchParams.get("status")).toBe(status);
      }
      await context.close();
    });

test("status · nothing typed: how soon the keyboard is back on the button", async ({
  browser,
}, info) => {
  const { context, page } = await scene(browser, info, "bp");
  await openInventory(page);
  const took: number[] = [];
  for (const status of ["Active", OTHER, "Active", OTHER, "Active"] as const) {
    await page.evaluate(() => {
      const seen = window as unknown as { nqe?: { from: number; to: number } };
      seen.nqe = { from: 0, to: 0 };
      const at = seen.nqe;
      const press = (e: Event) => {
        if ((e.target as Element).closest('[role="menuitemradio"]')) at.from ||= performance.now();
      };
      // The last time it comes to the button counts: it may pass through the list on the way.
      const come = (e: Event) => {
        if (at.from && (e.target as Element).closest('[data-slot="status-menu"]'))
          at.to = performance.now();
      };
      document.addEventListener("click", press, { capture: true });
      document.addEventListener("focusin", come, { capture: true });
    });
    await pickStatus(page, statusLabel(status));
    await expect(slot(page, "status-menu"), "focus left the status button").toBeFocused();
    await dungYen(page);
    await expect(slot(page, "status-menu"), "focus left the status button").toBeFocused();
    took.push(
      await page.evaluate(() => {
        const at = (window as unknown as { nqe: { from: number; to: number } }).nqe;
        return Math.round(at.to - at.from);
      }),
    );
  }
  mkdirSync(RUNS, { recursive: true });
  writeFileSync(`${RUNS}/ban-phim-ms.json`, `${JSON.stringify(took)}\n`);
  for (const ms of took) {
    expect(ms, "control: the press and the keyboard were both seen").toBeGreaterThan(0);
    expect(ms, `the keyboard came late: ${took.join(", ")} ms`).toBeLessThan(1000);
  }
  await context.close();
});

test("phone · the call's sheet through a turn and back", async ({ browser }, info) => {
  const { unit, context, page } = await scene(browser, info, "dt", { width: 390, height: 844 });
  await openInventory(page, ofUnit(unit));
  await type(page, SHEET);
  for (const [width, height] of [
    [844, 390],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await dungYen(page);
    await expect(
      slot(page, "call-result"),
      `call sheet closed on rotation: ${width}`,
    ).toBeVisible();
    await stillTyped(page, SHEET, `${width}`);
    // Lying down there is little height: the button that saves must be within reach all the same.
    await expect(
      page.getByRole("dialog").getByRole("button", { name: "Lưu", exact: true }),
      "the save is cut off",
    ).toBeInViewport({ ratio: 1 });
  }
  await context.close();
});

for (const size of SIDE_BY_SIDE)
  test(`link · ${size.width} · a unit opened by its link, another project pressed`, async ({
    browser,
  }, info) => {
    const { unit, context, page } = await scene(browser, info, `lk${size.width}`, size);
    const work = WORKS["sửa căn"]!;
    await openInventory(page, ofUnit(unit));
    await type(page, work);
    const before = page.url();
    const [here] = await rows<{ key: string }>(
      `select p.name as key from listing_units lu join catalog_units u on u.upi = lu.upi
       join catalog_nodes p on p.slug = u.subdivision_key where lu.listing_id = $1`,
      [unit.id],
    );
    const places = page.locator(`${COLUMN} a[href*="place="]:visible`);
    const names = await places.allTextContents();
    const other = names.findIndex((name) => name.trim() !== here!.key);
    expect(other, "the scene: the column has one project only").toBeGreaterThanOrEqual(0);
    const place = places.nth(other);
    const goes = new URL((await place.getAttribute("href"))!, before).searchParams.get("place");
    await place.click();
    await expect(question(page), "left without asking").toBeVisible();
    await pressAnswer(slot(page, "record-leave-stay"));
    await stillTyped(page, work, "after staying");
    expect(page.url()).toBe(before);
    await place.click();
    await expect(question(page), "left without asking").toBeVisible();
    await pressAnswer(slot(page, "record-leave-drop"));
    await expect.poll(() => new URL(page.url()).searchParams.get("place")).toBe(goes);
    await expect(work.field(page), "the dropped words are still there").toHaveCount(0);
    await context.close();
  });

// ---- other people ------------------------------------------------------------------------------------------------

const isReading = (r: Request) =>
  r.headers()["rsc"] === "1" && !r.headers()["next-router-prefetch"];

/**
 * Units kept by the list agent have stood at their price for twenty days, so Today asks for a call; `first` for thirty, so
 * it leads the list. Left to the ids, a unit with no price could lead, and the case reads the price.
 */
async function due(w: World, first: string): Promise<void> {
  const c = await owner().connect();
  try {
    await c.query("begin");
    await c.query("alter table listings disable trigger listings_price_set_at");
    await c.query(
      `update listings set last_confirmed_at = null,
              price_set_at = now() - case when id = $3 then interval '30 days' else interval '20 days' end
        where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'`,
      [w.companyId, w.people.ListAgent!.userId, first],
    );
    await c.query("alter table listings enable trigger listings_price_set_at");
    await c.query("commit");
  } catch (error) {
    await c.query("rollback");
    throw error;
  } finally {
    c.release();
  }
}

/** Opens the call of a kept unit on one of the two screens and types in it. */
async function calling(page: Page, w: World, where: "inventory" | "today"): Promise<Kept> {
  let unit = await kept(w);
  if (where === "today") {
    await due(w, unit.id);
    await page.goto("/");
    await pageReady(page);
    await page
      .getByRole("button", { name: /^Ghi cuộc gọi · / })
      .first()
      .click();
  } else {
    await openInventory(page, ofUnit(unit));
    await slot(page, "record-call-open").click();
  }
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  const work = WORKS["ghi cuộc gọi"]!;
  await expect(work.field(page)).toBeVisible();
  const id = (await record(page).getAttribute("data-record-id"))!;
  expect(id, "the scene: another unit was opened").toBe(unit.id);
  const [now] = await rows<{ version: number; code: string; price: string }>(
    `select l.version, u.unit_number as code, l.list_price::text as price from listings l
       join listing_units lu on lu.listing_id = l.id join catalog_units u on u.upi = lu.upi where l.id = $1`,
    [id],
  );
  unit = {
    id,
    version: now!.version,
    code: now!.code,
    price: formatMoneyPrecise(Number(now!.price)),
  };
  await work.field(page).fill(work.text);
  await page.locator('[data-call-choice="keep"]').click();
  await expect(record(page), "control: the unit's code is on the page").toContainText(unit.code);
  await expect(record(page), "control: the unit's price is on the page").toContainText(unit.price);
  return unit;
}

async function refused(page: Page): Promise<Locator> {
  await slot(page, "call-save").click();
  const failed = slot(page, "call-failed");
  await expect(failed, "the scene: the save was not refused").toBeVisible();
  return failed;
}
async function readingAfter(page: Page, act: () => Promise<unknown>): Promise<void> {
  const reading = page.waitForRequest(isReading);
  await act();
  await (await (await reading).response())?.body();
  await dungYen(page);
}
/** Saves over a unit that changed, and has the page read again, the way the person is offered. */
async function readAgain(page: Page): Promise<void> {
  const failed = await refused(page);
  await readingAfter(page, () => failed.getByRole("button").click());
}
/** The page reads its data again as it does by itself after a save (`router.refresh`): nobody pressed anything for it. */
const readByItself = (page: Page) =>
  readingAfter(page, () =>
    page.evaluate(() =>
      (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh(),
    ),
  );

/** Today with its name and nothing under it, as it has for anybody signed out. */
const todayAlone = (page: Page) =>
  page
    .locator("main")
    .filter({ hasText: new RegExp(`${label("Today")}\\s*$`) })
    .getByRole("heading", { level: 1, name: label("Today"), exact: true });
/**
 * How a person comes to see nothing any more, and what takes the place of the page: on the inventory the sign-in page, which
 * tells a person locked out why. Without the second part a blank or broken page would pass.
 */
const ENDS = {
  "locked out": {
    sql: "update company_members set locked_at = now(), locked_by = $1 where user_id = $1",
    inventory: (page: Page) => page.getByText(LOGIN_COPY.noCompanySession, { exact: true }),
    today: todayAlone,
  },
  "the session over": {
    sql: "update identity.sessions set expires_at = now() - interval '1 second' where user_id = $1",
    inventory: (page: Page) => page.getByLabel(LOGIN_COPY.emailLabel),
    today: todayAlone,
  },
};

for (const where of ["inventory", "today"] as const) {
  for (const size of SIDE_BY_SIDE)
    test(`people · ${where} · ${size.width} · a unit somebody else removed`, async ({
      browser,
    }, info) => {
      const { w, context, page } = await scene(browser, info, `go-${where}${size.width}`, size);
      const unit = await calling(page, w, where);
      const tab = await context.newPage();
      await tab.goto("/inventory");
      const status = await tab.evaluate(
        async ([id, version]) =>
          (
            await fetch(`/api/v1/listings/${id}`, {
              method: "DELETE",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ version }),
            })
          ).status,
        [unit.id, unit.version] as const,
      );
      expect(status, "the scene: the unit was not removed").toBeLessThan(300);
      await tab.close();
      await readAgain(page);
      const gone = slot(page, "record-gone");
      await expect(gone.locator("textarea"), "words gone with the unit").toHaveValue(
        new RegExp(WORDS.replace(/[[\]]/g, "\\$&")),
      );
      await expect(record(page), "unit still on the page: its price").not.toContainText(unit.price);
      await expect(page.locator("[data-sonner-toast]"), "said twice").toHaveCount(0);
      await context.close();
    });

  // Row NQ-I changes what this case asks of the words (its last line but one); the unit's data must leave all the same.
  for (const [how, end] of Object.entries(ENDS))
    test(`people · ${where} · the person may see nothing any more · ${how}`, async ({
      browser,
    }, info) => {
      const { w, context, page } = await scene(browser, info, `mq-${where}-${how[0]}`);
      const unit = await calling(page, w, where);
      await rows(end.sql, [w.people.ListAgent!.userId]);
      // Either is told that the session is over, and is offered no reading: the page comes to one by itself.
      await expect((await refused(page)).getByRole("button")).toHaveCount(0);
      await readByItself(page);
      await expect(record(page), "unit still on the page: its record").toHaveCount(0);
      await expect(end[where](page), "nothing took the place of the page").toBeVisible();
      await expect(page.locator("body"), "unit still on the page: its code").not.toContainText(
        unit.code,
      );
      await expect(page.locator("body"), "unit still on the page: its price").not.toContainText(
        unit.price,
      );
      await expect(page.locator("textarea"), "unit still on the page: the words").toHaveCount(0);
      await context.close();
    });
}

/**
 * The two ways a tab of the company before goes on. A save there is answered by the one box of the record
 * trang-cu-khong-ghi-nham, whose only way is the reload; a reading may also come by itself, with no press at all.
 */
const GOES_ON = {
  "saved there": async (page: Page) => {
    await slot(page, "call-save").click();
    const box = slot(page, "tab-over");
    await expect(box, "the scene: the old tab was not stopped").toBeVisible();
    await expect(box.getByRole("heading")).toHaveText(FRAME_COPY.tabOver.title);
    await expect(slot(page, "call-failed"), "said twice").toHaveCount(0);
    const loaded = page.waitForEvent("load");
    await box.getByRole("button", { name: FRAME_COPY.tabOver.reload, exact: true }).click();
    await loaded;
    await pageReady(page);
    await expect(box).toHaveCount(0);
  },
  "read again by itself": readByItself,
};
for (const [how, goOn] of Object.entries(GOES_ON))
  test(`people · another company chosen in another tab, ${how}`, async ({ browser }, info) => {
    const { w, context, page } = await scene(browser, info, "ds");
    const unit = await calling(page, w, "inventory");
    const next = await makeWorld(info, "nqe-ds2", ["TeamLead"]);
    await rows(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
      [next.companyId, w.people.ListAgent!.userId],
    );
    const tab = await context.newPage();
    await tab.goto("/inventory");
    const status = await tab.evaluate(
      async (companyId) =>
        (
          await fetch("/api/v1/auth/session/company", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ companyId }),
          })
        ).status,
      next.companyId,
    );
    expect(status, "the scene: the company was not changed").toBeLessThan(300);
    await tab.close();
    await goOn(page);
    await expect(
      page.locator("[data-row-id]").first(),
      "control: the list of the company now chosen",
    ).toBeVisible();
    await expect(slot(page, "record-gone"), "words of another person").toHaveCount(0);
    await expect(record(page), "words of another person").toHaveCount(0);
    await expect(page.locator("textarea"), "words of another person").toHaveCount(0);
    await expect(
      page.locator(`[data-row-id="${unit.id}"]`),
      "a unit of the company before",
    ).toHaveCount(0);
    await context.close();
  });

// ---- pictures: before and after each way --------------------------------------------------------------------------

const ANH = process.env["NQE_SHOTS"] ?? ".acceptance-runs/giu-chu-khi-ho-so-dung-lai/anh";
async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(ANH, { recursive: true });
  await dungYen(page);
  await chupAnh(page, {
    path: `${ANH}/${name}.jpg`,
    type: "jpeg",
    quality: 72,
    animations: "disabled",
  });
}

test("shots · a status picked, and a unit taken away", async ({ browser }, info) => {
  const { w, unit, context, page } = await scene(browser, info, "anh");
  await openInventory(page, ofUnit(unit));
  await type(page, WORKS["sửa căn"]!);
  await shot(page, "1a-dang-go");
  await pickStatus(page, statusLabel(OTHER));
  await shot(page, "1b-sau-khi-chon-trang-thai");
  await page.goto("about:blank");
  const called = await calling(page, w, "inventory");
  await shot(page, "3a-dang-goi");
  const tab = await context.newPage();
  await tab.goto("/inventory");
  await tab.evaluate(
    ([id, version]) =>
      fetch(`/api/v1/listings/${id}`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ version }),
      }),
    [called.id, called.version] as const,
  );
  await tab.close();
  await readAgain(page);
  await shot(page, "3b-can-bi-go");
  await context.close();
});

test("shots · the phone turned, in the dark", async ({ browser }, info) => {
  const { unit, context, page } = await scene(browser, info, "anh-dt", { width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await openInventory(page, ofUnit(unit));
  await type(page, SHEET);
  await shot(page, "2a-doc");
  await page.setViewportSize({ width: 844, height: 390 });
  await shot(page, "2b-ngang");
  await context.close();
});
