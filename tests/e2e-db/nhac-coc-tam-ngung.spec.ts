// Row DT-3 (hom-nay-nhac-coc-va-tam-ngung, _acceptance/hom-nay-nhac-coc-va-tam-ngung/evals.yaml E3 and the photos of E8),
// signed in, on the lane's Postgres. At 1440 (the record's frame) and 360 (the bottom sheet) the list agent calls, from the
// reminder frame of Today, units kept in Pending or Hold for longer than their reminder:
// - ghi-3-o: «Cọc bể, bán lại» takes the unit out of the frame in the same save, puts it back on offer with one call row,
//   and the fresh-stock line and «Gọi chỉnh giá» follow row 14's rule for the saved listing; «Vẫn ngừng» and «Đã nói
//   chuyện» take the unit out with one call row each;
// - chi-so-2-o: those two move the frame's measure «… chờ đã hỏi A/K căn» in the same save, without a reload;
// - khong-nghe-2-o: «Không nghe máy» leaves the unit in the frame, also once the page is read again from the server.
// No reload anywhere but khong-nghe-2-o. The photos (@anh) show both frames with one item of each of the three reasons
// (a held price, Pending, Hold), the result line with its two measures, and the panel of a paused unit at the four widths,
// light and dark, into SHOTS_DIR. Test data only: «[Tên]», «@example.test».
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";
import { TODAY_COPY } from "../../src/modules/workspace/ui/today-copy";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";

import {
  closeOwner,
  freeUnits,
  makeWorld,
  owner,
  rows,
  signedIn,
  type World,
} from "./them-can-san";

test.afterAll(closeOwner);

type Status = "Pending" | "Hold" | "Active";

const PIN = "nhac-coc-tam-ngung";
/** The red sentence evals.yaml pins for E3 (header «Chiều đỏ»). */
const NO_CALL_ROW = "reminder call left no owner_calls row";
const SAID = {
  stayed: (o: string) => `${PIN}: căn còn trong khung lời nhắc sau «${o}»`,
  left: (when: string) => `${PIN}: «Không nghe máy» đưa căn ra khỏi khung (${when})`,
  status: (got: string) => `${PIN}: «Cọc bể, bán lại» không đưa căn về Đang bán (thấy ${got})`,
  list: (due: boolean) =>
    `${PIN}: «Gọi chỉnh giá» ${due ? "thiếu" : "có"} căn vừa về Đang bán (đến hạn theo hàng 14: ${due})`,
  fresh: (before: string | null, after: string | null) =>
    `${PIN}: dòng hàng tươi đổi sai («${before ?? "—"}» → «${after ?? "—"}»)`,
  measure: (before: string | null, after: string | null) =>
    `${PIN}: chỉ số của khung đổi sai («${before ?? "—"}» → «${after ?? "—"}»)`,
} as const;

/** The widths that save a call here (E3): the side panel at 1440, the bottom sheet at 360. */
const CALL_WIDTHS = new Set(["360", "1440"]);
const PHOTO_WIDTHS = new Set(["360", "414", "1024", "1440"]);
/** Sign-in, three units and a save per unit take longer than the configuration's 90 s on a cold dev server. */
const CALL_TIMEOUT = 240_000;
/** Longer than both reminders (Pending 7 days, Hold 30): every unit made here is due when the page loads. */
const IN_STATUS_DAYS = 40;

/** One world per width: the sample inventory seeds once, each test adds its own units. */
const worlds = new Map<string, Promise<World>>();
function worldOf(info: TestInfo): Promise<World> {
  const have = worlds.get(info.project.name);
  if (have) return have;
  const made = makeWorld(info, "dt3", ["ListAgent"]);
  worlds.set(info.project.name, made);
  return made;
}

type SignedState = Awaited<ReturnType<BrowserContext["storageState"]>>;
/**
 * The list agent's browser state, one per width: the tests of a width share one world, so one email, and the product
 * allows five code requests in 15 minutes (CODE_REQUEST_LIMIT). One sign-in per width, as in DT-2's spec.
 */
const keeperStates = new Map<string, Promise<SignedState>>();
async function asKeeper(
  browser: Browser,
  info: TestInfo,
  w: World,
): Promise<{ context: BrowserContext; page: Page }> {
  let state = keeperStates.get(info.project.name);
  if (!state) {
    state = signedIn(browser, info, w, "ListAgent").then(async ({ context }) => {
      try {
        return await context.storageState();
      } finally {
        await context.close();
      }
    });
    keeperStates.set(info.project.name, state);
    state.catch(() => keeperStates.delete(info.project.name));
  }
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport, storageState: await state });
  return { context, page: await context.newPage() };
}

/**
 * A unit the world's list agent keeps in `status` since IN_STATUS_DAYS days, with no event in the book (the mark is the
 * entry timestamp, Hỏi-2), ready to list, written as the owner on a unit the company never listed.
 */
async function waiting(w: World, status: Status): Promise<string> {
  const [unit] = await freeUnits(w, 1);
  const keeper = w.people.ListAgent!;
  const id = (
    await rows<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished,
         occupant_type, list_agent_user_id, list_agent_full_name, original_entry_timestamp, last_confirmed_at)
       values (gen_random_uuid(), $1, $2, 3000000000, 'Sổ hồng', 'Excluded', 'Furnished', 'Owner', $3, $4,
         now() - make_interval(days => $5), now() - make_interval(days => $5))
       returning id::text`,
      [w.companyId, status, keeper.userId, keeper.name, IN_STATUS_DAYS],
    )
  )[0]!.id;
  await rows(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [id, w.companyId, unit!.upi],
  );
  return id;
}

/**
 * An Active unit the world's list agent keeps, whose price has stood still for IN_STATUS_DAYS days: row 14's «Gọi chỉnh
 * giá» holds it with «Giá giữ … ngày» (E8). The price trigger sets price_set_at on insert, so it is aged with the trigger
 * off, as row 14's spec does; one transaction holds the table lock from disable to enable, so no other writer of the
 * lane runs while the trigger is off.
 */
async function priceHeld(w: World): Promise<string> {
  const id = await waiting(w, "Active");
  const client = await owner().connect();
  try {
    await client.query("begin");
    await client.query("alter table listings disable trigger listings_price_set_at");
    await client.query(
      "update listings set price_set_at = now() - make_interval(days => $2) where id = $1",
      [id, IN_STATUS_DAYS],
    );
    await client.query("alter table listings enable trigger listings_price_set_at");
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
  return id;
}

interface Saved {
  status: string;
  calls: number;
  /** Row 14's rule on the saved listing: its newest price or confirmation mark is 10 Vietnamese days old or more. */
  due: boolean;
}
async function savedOf(id: string): Promise<Saved> {
  return (
    await rows<Saved>(
      `select standard_status as status,
              (select count(*)::int from owner_calls c where c.listing_id = l.id) as calls,
              coalesce((now() at time zone 'Asia/Ho_Chi_Minh')::date
                - (greatest(l.price_set_at, l.last_confirmed_at) at time zone 'Asia/Ho_Chi_Minh')::date >= 10,
                true) as due
         from listings l where l.id = $1`,
      [id],
    )
  )[0]!;
}

const frame = (page: Page) => page.locator('[data-slot="today-reminders"]');
const inFrame = (page: Page, id: string) => frame(page).locator(`[data-listing="${id}"]`);
const inList = (page: Page, id: string) =>
  page.locator('[data-slot="today-list"]').locator(`[data-listing="${id}"]`);
const measureLine = (page: Page) => page.locator('[data-slot="today-waiting-result"]');
const freshLine = (page: Page) => page.locator('[data-slot="today-result"]');
const panel = (page: Page) => page.locator('[data-slot="call-result"]');

/** Today drawn with its reminder frame, holding every unit in `ids`. */
async function openToday(page: Page, ids: readonly string[]): Promise<void> {
  await page.goto("/");
  // Before hydration the streamed copy of the frame is still in the page: two rows per unit, one of them hidden.
  await pageReady(page);
  // The dev server's indicator sits over the panel's «Lưu» and takes the click (trace of E3 at 1440, 20/12).
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  for (const id of ids) await expect(inFrame(page, id)).toBeVisible();
}

/** The text of a line, or null when the screen does not draw it. */
async function textOf(line: Locator): Promise<string | null> {
  return (await line.count()) === 0 ? null : ((await line.first().textContent())?.trim() ?? null);
}

/** «… A/K …»: the two numbers of a line; «còn D căn nên gọi» gives the third, 0 when the line has no such part. */
function numbersOf(text: string | null): { a: number; k: number; d: number } | null {
  const m = text?.match(/(\d+)\/(\d+)/);
  if (!m) return null;
  const d = text!.match(/còn (\d+)/);
  return { a: Number(m[1]), k: Number(m[2]), d: d ? Number(d[1]) : 0 };
}

/** Opens the panel from the unit's row in the frame, picks the outcome and saves; the panel closes. */
async function callFromFrame(page: Page, id: string, outcome: string): Promise<void> {
  await inFrame(page, id).getByRole("button").first().click();
  await expect(panel(page)).toBeVisible();
  await panel(page).locator(`[data-call-outcome="${outcome}"]`).click();
  // The record's own save beside the list at 1440, the sheet's at 360.
  await page
    .locator('[data-slot="call-save"]')
    .or(page.getByRole("button", { name: CALL_COPY.save, exact: true }))
    .click();
  await expect(panel(page)).toHaveCount(0);
}

/** One cell: a soft check under its sentence, and an annotation «o <cell> xanh|do» for the record. */
function cell(info: TestInfo, name: string, problem: string | null): void {
  info.annotations.push({ type: "o", description: `${name} ${problem ? "do" : "xanh"}` });
  expect.soft(problem, name).toBeNull();
}

/** Polls until `check` passes or the wait ends; the problem it last saw, or null. */
async function settled(check: () => Promise<string | null>): Promise<string | null> {
  let last: string | null = null;
  try {
    await expect.poll(async () => (last = await check()), { timeout: 15_000 }).toBeNull();
    return null;
  } catch {
    return last;
  }
}

test.describe("nhac-coc-tam-ngung: calls from the reminder frame (Postgres của dãy)", () => {
  test.beforeEach(() => {
    test.skip(!CALL_WIDTHS.has(test.info().project.name), "E3 saves at 1440 and 360");
    test.setTimeout(CALL_TIMEOUT);
  });

  test("ghi-3-o and chi-so-2-o: a call that moves or records takes the unit out", async ({
    browser,
  }, info) => {
    const w = await worldOf(info);
    const fell = await waiting(w, "Pending");
    const talked = await waiting(w, "Pending");
    const paused = await waiting(w, "Hold");
    const { context, page } = await asKeeper(browser, info, w);
    try {
      await openToday(page, [fell, talked, paused]);

      // «Cọc bể, bán lại»: back on offer, out of the frame, and row 14's list and line for the saved listing.
      const freshBefore = await textOf(freshLine(page));
      const measureBefore = await textOf(measureLine(page));
      const callsBefore = (await savedOf(fell)).calls;
      await callFromFrame(page, fell, "DepositFell");
      const saved = await savedOf(fell);
      cell(info, "ghi-3-o:DepositFell:call", saved.calls === callsBefore + 1 ? null : NO_CALL_ROW);
      cell(
        info,
        "ghi-3-o:DepositFell:status",
        saved.status === "Active" ? null : SAID.status(saved.status),
      );
      cell(
        info,
        "ghi-3-o:DepositFell:frame",
        await settled(async () =>
          (await inFrame(page, fell).count()) === 0 ? null : SAID.stayed("Cọc bể, bán lại"),
        ),
      );
      cell(
        info,
        "ghi-3-o:DepositFell:list",
        await settled(async () =>
          (await inList(page, fell).count()) > 0 === saved.due ? null : SAID.list(saved.due),
        ),
      );
      const fresh = numbersOf(freshBefore);
      cell(
        info,
        "ghi-3-o:DepositFell:fresh",
        await settled(async () => {
          const after = await textOf(freshLine(page));
          const now = numbersOf(after);
          // One more unit on offer (M + 1); due by row 14's rule or fresh (D + 1, or N + 1).
          const want = fresh
            ? { k: fresh.k + 1, d: fresh.d + (saved.due ? 1 : 0) }
            : { k: 1, d: saved.due ? 1 : 0 };
          return now && now.k === want.k && now.d === want.d
            ? null
            : SAID.fresh(freshBefore, after);
        }),
      );
      // The unit leaves the kept units of the frame (K − 1); it was due, so it never counted as asked (A stays).
      const kept = numbersOf(measureBefore)!;
      cell(
        info,
        "ghi-3-o:DepositFell:measure",
        await settled(async () => {
          const after = await textOf(measureLine(page));
          const now = numbersOf(after);
          return now && now.k === kept.k - 1 && now.a === kept.a
            ? null
            : SAID.measure(measureBefore, after);
        }),
      );

      // «Vẫn ngừng» and «Đã nói chuyện»: out of the frame, one call row, the measure moves by one asked unit (Hỏi-4).
      for (const [id, outcome, word] of [
        [paused, "StillPaused", "Vẫn ngừng"],
        [talked, "Talked", "Đã nói chuyện"],
      ] as const) {
        const before = await textOf(measureLine(page));
        const calls = (await savedOf(id)).calls;
        await callFromFrame(page, id, outcome);
        cell(
          info,
          `ghi-3-o:${outcome}:call`,
          (await savedOf(id)).calls === calls + 1 ? null : NO_CALL_ROW,
        );
        cell(
          info,
          `ghi-3-o:${outcome}:frame`,
          await settled(async () =>
            (await inFrame(page, id).count()) === 0 ? null : SAID.stayed(word),
          ),
        );
        const was = numbersOf(before)!;
        cell(
          info,
          `chi-so-2-o:${outcome}`,
          await settled(async () => {
            const after = await textOf(measureLine(page));
            const now = numbersOf(after);
            return now && now.k === was.k && now.a === was.a + 1
              ? null
              : SAID.measure(before, after);
          }),
        );
      }
    } finally {
      await context.close();
    }
  });

  test("khong-nghe-2-o: a call nobody answered keeps the unit in the frame", async ({
    browser,
  }, info) => {
    const w = await worldOf(info);
    const units = [
      ["Pending", await waiting(w, "Pending")],
      ["Hold", await waiting(w, "Hold")],
    ] as const;
    const { context, page } = await asKeeper(browser, info, w);
    try {
      await openToday(
        page,
        units.map(([, id]) => id),
      );
      for (const [status, id] of units) {
        const calls = (await savedOf(id)).calls;
        await callFromFrame(page, id, "NoAnswer");
        cell(
          info,
          `khong-nghe-2-o:${status}:call`,
          (await savedOf(id)).calls === calls + 1 ? null : NO_CALL_ROW,
        );
        cell(
          info,
          `khong-nghe-2-o:${status}:frame`,
          (await inFrame(page, id).count()) === 1 ? null : SAID.left("trên màn"),
        );
      }
      // Read again from the server: the call is no mark (Hỏi-3), both units are still due.
      await page.reload();
      for (const [status, id] of units)
        cell(
          info,
          `khong-nghe-2-o:${status}:reload`,
          await settled(async () =>
            (await inFrame(page, id).count()) === 1 ? null : SAID.left("sau khi tải lại"),
          ),
        );
    } finally {
      await context.close();
    }
  });
});

/** A photo for E8 into SHOTS_DIR, light and dark; nothing without SHOTS_DIR. */
async function shotBoth(page: Page, info: TestInfo, name: string): Promise<void> {
  const dir = process.env["SHOTS_DIR"];
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForTimeout(250);
    await chupAnh(page, {
      path: join(
        dir,
        `${PIN}-${name}-${info.project.name}-${scheme === "light" ? "sang" : "toi"}.png`,
      ),
      fullPage: true,
    });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test(
  "anh: both frames and the panel of a paused unit, at four widths",
  { tag: "@anh" },
  async ({ browser }, info) => {
    test.skip(!PHOTO_WIDTHS.has(info.project.name), "E8 looks at four widths");
    test.setTimeout(CALL_TIMEOUT);
    const w = await worldOf(info);
    const held = await priceHeld(w);
    const pending = await waiting(w, "Pending");
    const paused = await waiting(w, "Hold");
    const { context, page } = await asKeeper(browser, info, w);
    try {
      await openToday(page, [pending, paused]);
      // One item of each of the three reasons, and the result line with both measures, before the photo (E8).
      await expect(inList(page, held)).toContainText(TODAY_COPY.priceHeld(IN_STATUS_DAYS));
      await expect(inFrame(page, pending)).toContainText(`${IN_STATUS_DAYS} ngày`);
      await expect(inFrame(page, paused)).toContainText(`${IN_STATUS_DAYS} ngày`);
      await expect(freshLine(page)).toBeVisible();
      await expect(measureLine(page)).toBeVisible();
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect.soft(wide, `${PIN}: Hôm nay cuộn ngang ở ${info.project.name}`).toBe(false);
      await shotBoth(page, info, "hai-khung");
      await inFrame(page, paused).getByRole("button").first().click();
      await expect(panel(page)).toBeVisible();
      expect
        .soft(
          await panel(page).locator('[data-call-outcome="PriceLowered"]').count(),
          "Hold reminder offers PriceLowered",
        )
        .toBe(0);
      await shotBoth(page, info, "bang-tam-ngung");
    } finally {
      await context.close();
    }
  },
);
