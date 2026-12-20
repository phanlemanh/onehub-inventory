// Row DT-2 (ghi-cuoc-goi-moi-trang-thai, issue 326, _acceptance/ghi-cuoc-goi-moi-trang-thai/evals.yaml E1, E5, E6),
// signed in, on the lane's Postgres, at the four widths. The list agent keeping a unit opens its record in each of the six
// statuses and sees «Ghi cuộc gọi» at the foot (nut-24-o). At 1440 (the call mode) and 360 (the result sheet) each
// record-only outcome of the status adds exactly one call row and leaves the listing's version, status and confirmation
// as they were (chi-ghi-15-o). A paused listing ready to list goes back on offer with «Chủ bán lại», confirmed at the save,
// and the call button stays without a reload; one missing its legal status is refused naming it (ban-lai-4-o). At 1440 an
// incomplete listing missing its legal status is refused «Đã đủ thông tin» with the words of the move-to-Active button,
// and nothing is written (muc-thieu-1440). The outcome table is the contract's, copied here as literals. Each cell is a
// soft check with its own red sentence and one annotation «o <cell> xanh|do», as the two-way measure of row DT-1 reads
// them. Test data only: «[Tên]», «@example.test».
import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
  type Response,
  type TestInfo,
} from "@playwright/test";

import { READY_COPY } from "../../src/modules/listings/ui/photos/copy";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { panel, recordPanel } from "./them-can-ban-nhap";
import {
  closeOwner,
  freeUnits,
  makeWorld,
  openInventory,
  rows,
  signedIn,
  type World,
} from "./them-can-san";

test.afterAll(closeOwner);

type Status = "Incomplete" | "Active" | "Pending" | "Hold" | "Closed" | "Withdrawn";

const PIN = "ghi-cuoc-goi-moi-trang-thai";

/** The red sentences evals.yaml pins (header «Chiều đỏ»); a red cell prints exactly one of them. */
const PINNED = {
  noButton: (status: Status) => `${PIN}: không có nút gọi ở trạng thái ${status}`,
  refused: (status: Status, outcome: string) =>
    `${PIN}: máy chủ từ chối cuộc gọi ở ${status} (${outcome})`,
  changed: (outcome: string) => `${PIN}: kết quả chỉ ghi ${outcome} đổi phiên bản`,
  pausedNotReady: `${PIN}: căn Tạm ngừng chưa đủ mà lên Đang bán`,
  notReady: `${PIN}: căn chưa đủ mà lên Đang bán`,
} as const;

/** Red sentences no pair of the two-way measure pins. */
const SAID = {
  missing: (word: string, status: Status) => `${PIN}: thiếu ${word} ở ${status}`,
  oneCall: (status: Status, outcome: string) =>
    `${PIN}: không đúng một dòng cuộc gọi ở ${status} (${outcome})`,
  notResumed: `${PIN}: «Chủ bán lại» không đưa căn Tạm ngừng lên Đang bán`,
  confirmedAt: (gapMs: number | null) =>
    `${PIN}: mốc xác nhận không phải lúc ghi (lệch ${gapMs === null ? "—" : `${gapMs} ms`})`,
  confirmations: (n: number) => `${PIN}: «Chủ bán lại» thêm ${n} sự kiện xác nhận, không phải một`,
  label: `${PIN}: nhãn chưa đổi thành Đang bán`,
  buttonGone: `${PIN}: nút gọi mất sau «Chủ bán lại» khi chưa tải lại trang`,
  wrote: `${PIN}: bị từ chối mà vẫn ghi`,
  notNamed: (expected: string, got: string | null) =>
    `${PIN}: lời từ chối không nêu mục thiếu như nút «Đưa lên Đang bán» («${expected}», thấy «${got ?? "—"}»)`,
  spills: (status: Status, what: readonly string[]) =>
    `${PIN}: bảng kết quả ở ${status} tràn khổ — ${what.join("; ")}`,
  broke: (cell: string, error: unknown) =>
    `${PIN}: ${cell} dừng giữa chừng — ${(error instanceof Error ? error.message : String(error)).split("\n")[0]}`,
} as const;

/**
 * The record-only outcomes of each status, from the contract's table (Context), with their words on screen. Literal:
 * never read from the code's table.
 */
const RECORD_ONLY: Record<Status, readonly (readonly [string, string])[]> = {
  Incomplete: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
  ],
  Active: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
  ],
  Pending: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
  ],
  Hold: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
    ["StillPaused", "Vẫn ngừng"],
  ],
  Closed: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
    ["WantsToRelist", "Chủ muốn bán lại"],
  ],
  Withdrawn: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
    ["WantsToRelist", "Chủ muốn bán lại"],
  ],
};
const STATUSES = Object.keys(RECORD_ONLY) as Status[];
const RESUMED: readonly [string, string] = ["OwnerResumed", "Chủ bán lại"];
const COMPLETED: readonly [string, string] = ["DetailsCompleted", "Đã đủ thông tin"];
const ON_OFFER = "Đang bán";

/** The widths that save a call here: 1440 through the call mode, 360 through the result sheet (Hỏi-3). */
const CALL_WIDTHS = new Set(["360", "1440"]);
/** The four or five page loads and saves of one test take longer than the configuration's 90 s on a cold dev server. */
const CALL_TIMEOUT = 240_000;
/** «Chủ bán lại» confirms the price at the save: the confirmation may differ from the save by less than this. */
const CONFIRMED_WITHIN_MS = 5_000;
/** The statuses whose unit link stays open (a closed or withdrawn listing has let its unit go). */
const OPEN: readonly Status[] = ["Incomplete", "Active", "Pending", "Hold"];
/** The not-ready words of a sale listing missing its legal status, as the move-to-Active button says them. */
const LACKS_LEGAL = READY_COPY.refused("sale", ["legalStatus"]);

/** One world per width: the sample inventory seeds once, each test lists its own free units. */
const worlds = new Map<string, Promise<World>>();
function worldOf(info: TestInfo): Promise<World> {
  const have = worlds.get(info.project.name);
  if (have) return have;
  const made = makeWorld(info, "dt2", ["ListAgent"]);
  worlds.set(info.project.name, made);
  return made;
}

type SignedState = Awaited<ReturnType<BrowserContext["storageState"]>>;
/**
 * The list agent's browser state, one per width. The tests of a width share one world, so one email: signing in per
 * test asked for a code eight times, past the five a 15-minute window allows (CODE_REQUEST_LIMIT), and the sixth test
 * met «Đã xin mã quá nhiều lần». One sign-in per width keeps the product's limit as it is.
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
    // A sign-in that failed is not kept: the next test tries again.
    state.catch(() => keeperStates.delete(info.project.name));
  }
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport, storageState: await state });
  return { context, page: await context.newPage() };
}

/**
 * A listing kept by the world's list agent on a unit the company never listed, written as the owner: ready to list (a
 * price, a legal status, an occupant) unless `legalStatus` is null, confirmed 30 days ago.
 */
async function listing(
  w: World,
  status: Status,
  legalStatus: string | null = "Sổ hồng",
): Promise<string> {
  const [unit] = await freeUnits(w, 1);
  const keeper = w.people.ListAgent!;
  const id = (
    await rows<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished,
         occupant_type, list_agent_user_id, list_agent_full_name, close_price, close_date, withdrawn_reason,
         last_confirmed_at)
       values (gen_random_uuid(), $1, $2, 3000000000, $3, 'Excluded', 'Furnished', 'Owner', $4, $5,
         case when $2 = 'Closed' then 2900000000 end, case when $2 = 'Closed' then date '2026-12-01' end,
         case when $2 = 'Withdrawn' then 'sold_elsewhere' end, now() - interval '30 days')
       returning id::text`,
      [w.companyId, status, legalStatus, keeper.userId, keeper.name],
    )
  )[0]!.id;
  await rows(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, w.companyId, unit!.upi, OPEN.includes(status)],
  );
  return id;
}

/** What the three tables hold for one listing, read back as the owner. */
interface ListingState {
  status: string;
  version: number;
  confirmed: string | null;
  confirmedMs: number | null;
  events: number;
  confirmations: number;
  calls: number;
}

async function stateOf(id: string): Promise<ListingState> {
  return (
    await rows<ListingState>(
      `select standard_status as status, version, last_confirmed_at::text as confirmed,
              (extract(epoch from last_confirmed_at) * 1000)::float8 as "confirmedMs",
              (select count(*)::int from listing_events e where e.listing_id = l.id) as events,
              (select count(*)::int from listing_events e
                where e.listing_id = l.id and e.kind = 'OwnerConfirmed') as confirmations,
              (select count(*)::int from owner_calls c where c.listing_id = l.id) as calls
         from listings l where l.id = $1`,
      [id],
    )
  )[0]!;
}

/** Records one cell: a soft check under its red sentence, and the annotation the two-way measure reads. */
function cell(info: TestInfo, name: string, problem: string | null): void {
  info.annotations.push({ type: "o", description: `${name} ${problem ? "do" : "xanh"}` });
  expect.soft(problem, name).toBeNull();
}

/** Runs one cell's check; an error on the way turns the cell red with its first line instead of ending the test. */
async function measured(name: string, check: () => Promise<string | null>): Promise<string | null> {
  try {
    return await check();
  } catch (error) {
    return SAID.broke(name, error);
  }
}

const callButton = (page: Page) =>
  page.locator('[data-slot="record-call-open"]').filter({ visible: true }).first();
const callMode = (page: Page) => page.locator('[data-record-mode="call"]');
const callSheet = (page: Page) =>
  page.getByRole("dialog").filter({ has: page.locator('[data-slot="call-result"]') });

async function openRecord(page: Page, id: string): Promise<void> {
  await openInventory(page, `?record=${id}`);
  await expect(recordPanel(page, id)).toBeVisible();
}

/** Whether the keeper sees «Ghi cuộc gọi» at the record's foot. */
async function buttonShown(page: Page): Promise<boolean> {
  return callButton(page)
    .waitFor({ state: "visible", timeout: 10_000 })
    .then(
      () => true,
      () => false,
    );
}

/** One call from the record's foot: what the outcome's button read, the server's answers, and what the call said. */
interface CallRun {
  /** The word of the outcome's button; null when the call offered no button for it. */
  word: string | null;
  statuses: number[];
  /** When the server answered the first write, by this machine's clock (the database's too). */
  answeredAt: number | null;
  /** The call's own problem line or failure notice, when it stayed open saying why. */
  said: string | null;
}

/**
 * Picks `outcome` by its button and saves: in the call mode («Lưu cuộc gọi») where the work area has room at the press,
 * on the result sheet («Lưu») where it has not. Waits until the server answered and the call closed or says why.
 */
async function callWith(page: Page, id: string, outcome: string): Promise<CallRun> {
  const statuses: number[] = [];
  let answeredAt: number | null = null;
  const onResponse = (r: Response) => {
    if (r.request().method() !== "PATCH" || !r.url().includes(`/api/v1/listings/${id}`)) return;
    statuses.push(r.status());
    answeredAt ??= Date.now();
  };
  page.on("response", onResponse);
  try {
    await callButton(page).click();
    const mode = callMode(page);
    const sheet = callSheet(page);
    await expect(mode.or(sheet).first()).toBeVisible();
    const inMode = await mode.isVisible();
    const scope = inMode
      ? page.locator('[data-slot="call-mode"] [data-slot="call-result"]')
      : sheet;
    const button = scope.locator(`[data-call-outcome="${outcome}"]`);
    if ((await button.count()) !== 1) return { word: null, statuses, answeredAt, said: null };
    const word = ((await button.locator("[data-call-name]").textContent()) ?? "").trim();
    await button.click();
    if (inMode) await page.locator('[data-slot="call-save"]').click();
    else await sheet.getByRole("button", { name: CALL_COPY.save, exact: true }).click();
    await expect.poll(() => statuses.length).toBeGreaterThan(0);
    const problem = page
      .locator('[data-slot="call-problem"], [data-slot="call-failed"]')
      .filter({ visible: true });
    await expect
      .poll(
        async () =>
          (await mode.count()) + (await sheet.count()) === 0 || (await problem.count()) > 0,
      )
      .toBe(true);
    const said =
      (await problem.count()) > 0 ? ((await problem.first().textContent()) ?? "").trim() : null;
    return { word, statuses, answeredAt, said };
  } finally {
    page.off("response", onResponse);
  }
}

/** chi-ghi-15-o: one record-only outcome adds exactly one call row and leaves the listing as it was. */
async function recordsOnly(
  page: Page,
  id: string,
  status: Status,
  [outcome, word]: readonly [string, string],
): Promise<string | null> {
  if (!(await buttonShown(page))) return PINNED.noButton(status);
  const before = await stateOf(id);
  const run = await callWith(page, id, outcome);
  if (run.word !== word) return SAID.missing(word, status);
  if (run.statuses[0] !== 200) return PINNED.refused(status, outcome);
  const after = await stateOf(id);
  if (
    after.version !== before.version ||
    after.status !== before.status ||
    after.confirmed !== before.confirmed ||
    after.events !== before.events
  )
    return PINNED.changed(outcome);
  return after.calls === before.calls + 1 ? null : SAID.oneCall(status, outcome);
}

/** The status word at the record's head reads «Đang bán» within a few seconds, with no reload. */
async function showsOnOffer(page: Page): Promise<boolean> {
  return expect(panel(page).locator('[data-slot="record-status"]').first())
    .toHaveText(ON_OFFER, { timeout: 10_000 })
    .then(
      () => true,
      () => false,
    );
}

/** ban-lai-4-o, ready: «Chủ bán lại» puts the paused listing on offer, confirmed at the save; the button stays. */
async function resumesReady(page: Page, id: string): Promise<string | null> {
  if (!(await buttonShown(page))) return PINNED.noButton("Hold");
  const before = await stateOf(id);
  const run = await callWith(page, id, RESUMED[0]);
  if (run.word !== RESUMED[1]) return SAID.missing(RESUMED[1], "Hold");
  if (run.statuses[0] !== 200) return PINNED.refused("Hold", RESUMED[0]);
  const after = await stateOf(id);
  if (after.status !== "Active") return SAID.notResumed;
  const gap =
    after.confirmedMs === null || run.answeredAt === null
      ? null
      : Math.round(Math.abs(after.confirmedMs - run.answeredAt));
  if (gap === null || gap >= CONFIRMED_WITHIN_MS) return SAID.confirmedAt(gap);
  const confirmed = after.confirmations - before.confirmations;
  if (confirmed !== 1) return SAID.confirmations(confirmed);
  if (after.calls !== before.calls + 1) return SAID.oneCall("Hold", RESUMED[0]);
  if (!(await showsOnOffer(page))) return SAID.label;
  return (await buttonShown(page)) ? null : SAID.buttonGone;
}

/**
 * A listing missing its legal status asks to go on offer through a call: refused, the call names what it misses with
 * the move-to-Active button's words, and none of the three tables changes. `moved` is the sentence when it went on offer.
 */
async function refusedNotReady(
  page: Page,
  id: string,
  status: Status,
  [outcome, word]: readonly [string, string],
  moved: string,
): Promise<string | null> {
  if (!(await buttonShown(page))) return PINNED.noButton(status);
  const before = await stateOf(id);
  const run = await callWith(page, id, outcome);
  if (run.word !== word) return SAID.missing(word, status);
  const after = await stateOf(id);
  if (after.status === "Active" || run.statuses[0] === 200) return moved;
  if (
    after.version !== before.version ||
    after.status !== before.status ||
    after.events !== before.events ||
    after.calls !== before.calls
  )
    return SAID.wrote;
  return run.said?.includes(LACKS_LEGAL) ? null : SAID.notNamed(LACKS_LEGAL, run.said);
}

for (const status of STATUSES) {
  test(`ghi-cuoc-goi-moi-trang-thai ${status}`, async ({ browser }, info) => {
    test.setTimeout(CALL_TIMEOUT);
    const w = await worldOf(info);
    const outcomes = CALL_WIDTHS.has(info.project.name) ? RECORD_ONLY[status] : [];
    const ids: string[] = [];
    for (let i = 0; i < Math.max(1, outcomes.length); i += 1) ids.push(await listing(w, status));
    const { context, page } = await asKeeper(browser, info, w);
    try {
      // nut-24-o: the keeper's record has the call button at its foot, whatever the status.
      const shown = await measured("nut-24-o", async () => {
        await openRecord(page, ids[0]!);
        return (await buttonShown(page)) ? null : PINNED.noButton(status);
      });
      cell(info, `nut-24-o:${status}`, shown);

      // chi-ghi-15-o (1440 and 360): each record-only outcome on a listing of its own.
      for (const [i, pair] of outcomes.entries()) {
        const name = `chi-ghi-15-o:${status}:${pair[0]}`;
        const problem = await measured(name, async () => {
          if (i > 0) await openRecord(page, ids[i]!);
          return recordsOnly(page, ids[i]!, status, pair);
        });
        cell(info, name, problem);
      }
    } finally {
      await context.close();
    }
  });
}

test("ghi-cuoc-goi-moi-trang-thai ban-lai", async ({ browser }, info) => {
  test.skip(!CALL_WIDTHS.has(info.project.name), "1440 (the call mode) and 360 (the result sheet)");
  test.setTimeout(CALL_TIMEOUT);
  const w = await worldOf(info);
  const ready = await listing(w, "Hold");
  const lacking = await listing(w, "Hold", null);
  const { context, page } = await asKeeper(browser, info, w);
  try {
    const resumed = await measured("ban-lai-4-o:du", async () => {
      await openRecord(page, ready);
      return resumesReady(page, ready);
    });
    cell(info, "ban-lai-4-o:du", resumed);

    const refused = await measured("ban-lai-4-o:thieu-phap-ly", async () => {
      await openRecord(page, lacking);
      return refusedNotReady(page, lacking, "Hold", RESUMED, PINNED.pausedNotReady);
    });
    cell(info, "ban-lai-4-o:thieu-phap-ly", refused);
  } finally {
    await context.close();
  }
});

test("ghi-cuoc-goi-moi-trang-thai muc-thieu", async ({ browser }, info) => {
  test.skip(info.project.name !== "1440", "the call mode, 1440");
  test.setTimeout(CALL_TIMEOUT);
  const w = await worldOf(info);
  const id = await listing(w, "Incomplete", null);
  const { context, page } = await asKeeper(browser, info, w);
  try {
    const problem = await measured("muc-thieu-1440:thieu-phap-ly", async () => {
      await openRecord(page, id);
      return refusedNotReady(page, id, "Incomplete", COMPLETED, PINNED.notReady);
    });
    cell(info, "muc-thieu-1440:thieu-phap-ly", problem);
  } finally {
    await context.close();
  }
});

/** The phone widths, where the record's foot opens the result sheet; the statuses with the most outcomes. */
const PHONE_WIDTHS = new Set(["360", "414"]);
const CROWDED: readonly Status[] = ["Active", "Pending", "Hold"];
/** Sub-pixel rounding between a box and its content. */
const EDGE_PX = 1;

/**
 * What spills in the open result sheet: the sheet and its body scrolling sideways, a button whose content is wider than
 * the button, a name or a key outside its button, a name cut short. Empty when everything fits.
 */
async function spills(sheet: ReturnType<typeof callSheet>): Promise<string[]> {
  return sheet.evaluate((root, edge) => {
    const out: string[] = [];
    const wide = (el: Element) => el.scrollWidth > el.clientWidth + edge;
    const body = root.querySelector('[data-slot="call-result"]');
    if (wide(root)) out.push(`tấm trượt cuộn ngang (${root.scrollWidth} > ${root.clientWidth})`);
    if (body && wide(body))
      out.push(`khối kết quả cuộn ngang (${body.scrollWidth} > ${body.clientWidth})`);
    for (const button of Array.from(root.querySelectorAll("[data-call-outcome]"))) {
      const name = button.querySelector("[data-call-name]");
      const word = (name?.textContent ?? button.textContent ?? "").trim();
      const box = button.getBoundingClientRect();
      if (wide(button)) out.push(`«${word}» rộng hơn nút`);
      for (const part of Array.from(button.querySelectorAll("[data-call-name], kbd"))) {
        const r = part.getBoundingClientRect();
        if (r.left < box.left - edge || r.right > box.right + edge)
          out.push(`«${(part.textContent ?? "").trim()}» của «${word}» ra ngoài nút`);
      }
      if (name && wide(name)) out.push(`«${word}» bị cắt`);
    }
    return out;
  }, EDGE_PX);
}

test("ghi-cuoc-goi-moi-trang-thai vua-khung", async ({ browser }, info) => {
  test.skip(!PHONE_WIDTHS.has(info.project.name), "the result sheet opens on a phone (360, 414)");
  test.setTimeout(CALL_TIMEOUT);
  const w = await worldOf(info);
  const ids = new Map<Status, string>();
  for (const status of CROWDED) ids.set(status, await listing(w, status));
  const { context, page } = await asKeeper(browser, info, w);
  try {
    for (const status of CROWDED) {
      const name = `vua-khung:${status}`;
      const problem = await measured(name, async () => {
        await openRecord(page, ids.get(status)!);
        await callButton(page).click();
        const sheet = callSheet(page);
        await expect(sheet.locator("[data-call-outcome]").first()).toBeVisible();
        const found = await spills(sheet);
        await page.keyboard.press("Escape");
        await expect(sheet).toHaveCount(0);
        return found.length > 0 ? SAID.spills(status, found) : null;
      });
      cell(info, name, problem);
    }
  } finally {
    await context.close();
  }
});
