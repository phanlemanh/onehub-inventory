// The scene of Today's signed-in specs of row hom-nay-dung-khung-chung (hom-nay-cuoc-goi, hom-nay-quyen) and of its pictures: units one
// list agent keeps, each due for a call today, and people who sign in once. Test data only: «[Tên]», «0900 000 0xx», «@example.test».
import {
  expect,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

import type { OwnerCallOutcome } from "../../src/generated/ontology";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { freeUnits, owner, type Person, type World } from "./them-can-san";

export type DueStatus = "Active" | "Pending" | "Hold";
export const PRICE = 3_000_000_000;
/** Longer than any clock of Today: ten days for a price, seven and thirty for the two reminders. */
const SINCE_DAYS = 45;

/** The list agent keeps none of the sample's units any more, so Today shows only what a test makes. */
export async function keepNothing(w: World): Promise<void> {
  await owner().query(
    `update listings set list_agent_user_id = null, list_agent_full_name = null
      where company_id = $1 and list_agent_user_id = $2`,
    [w.companyId, w.people.ListAgent!.userId],
  );
}

export interface DueUnit {
  status: DueStatus;
  keeper?: Person;
  price?: number;
  legalStatus?: string;
}

/** Units the company never listed, ready to list, each in its status and at its price for so long that Today asks for a call. */
export async function dueUnits(w: World, wanted: readonly DueUnit[]): Promise<string[]> {
  const units = await freeUnits(w, wanted.length);
  const c = await owner().connect();
  try {
    await c.query("begin");
    // The price's own date is a trigger's; one transaction holds the table while it is off.
    await c.query("alter table listings disable trigger listings_price_set_at");
    const ids: string[] = [];
    for (const [
      i,
      { status, keeper = w.people.ListAgent!, price, legalStatus },
    ] of wanted.entries()) {
      const made = await c.query<{ id: string }>(
        `insert into listings (id, company_id, standard_status, list_price, legal_status, fee_inclusion, furnished,
           occupant_type, list_agent_user_id, list_agent_full_name, original_entry_timestamp, last_confirmed_at,
           price_set_at)
         select gen_random_uuid(), $1, $2, $3, $4, 'Excluded', 'Furnished', 'Owner', $5, $6, since, since, since
           from (select now() - make_interval(days => $7) as since) as s
         returning id::text`,
        [
          w.companyId,
          status,
          price ?? PRICE,
          legalStatus ?? "Sổ hồng",
          keeper.userId,
          keeper.name,
          SINCE_DAYS,
        ],
      );
      const { id } = made.rows[0]!;
      await c.query(
        "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
        [id, w.companyId, units[i]!.upi],
      );
      ids.push(id);
    }
    await c.query("alter table listings enable trigger listings_price_set_at");
    await c.query("commit");
    return ids;
  } catch (error) {
    await c.query("rollback");
    throw error;
  } finally {
    c.release();
  }
}

/**
 * The company's inventory cannot be read in every other transaction, as when one of the page's two readings fails: Today's
 * own goes through on some page, and the other does not.
 */
export async function everyOtherReadingFails(w: World): Promise<() => Promise<void>> {
  const name = `doc_hong_${w.companyId.replaceAll("-", "")}`;
  await owner().query(
    `create function app.${name}() returns boolean language plpgsql volatile as $f$
     begin
       if (pg_current_xact_id()::text::bigint % 2) = 0 then raise exception '[MẪU] không đọc được'; end if;
       return true;
     end $f$`,
  );
  await owner().query(`grant execute on function app.${name}() to quy_hang_app`);
  await owner().query(
    `create policy ${name} on listings as restrictive for select to quy_hang_app
       using (case when company_id = '${w.companyId}' then app.${name}() else true end)`,
  );
  let isOn = true;
  return async () => {
    if (!isOn) return;
    isOn = false;
    await owner().query(`drop policy ${name} on listings`);
    await owner().query(`drop function app.${name}()`);
  };
}

type SignedState = Awaited<ReturnType<BrowserContext["storageState"]>>;
const states = new Map<string, Promise<SignedState>>();

/** A browser of the project's size for this person. They sign in once: five codes are all a person gets in fifteen minutes. */
export async function as(
  browser: Browser,
  info: TestInfo,
  person: Person,
): Promise<{ context: BrowserContext; page: Page }> {
  const viewport = info.project.use.viewport ?? { width: 1440, height: 900 };
  let state = states.get(person.email);
  if (!state) {
    state = (async () => {
      const context = await browser.newContext({ viewport });
      try {
        await signInWithCode(await context.newPage(), person.email);
        return await context.storageState();
      } finally {
        await context.close();
      }
    })();
    states.set(person.email, state);
    // A sign-in that failed is not kept: the next test tries again.
    state.catch(() => states.delete(person.email));
  }
  const context = await browser.newContext({ viewport, storageState: await state });
  return { context, page: await context.newPage() };
}

export async function openToday(page: Page, query = ""): Promise<void> {
  await page.goto(`/${query}`);
  // Before hydration the streamed copy of the list is still in the page: two rows of a unit, one of them hidden.
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** The row of a unit, in either frame of Today. */
export const rowOf = (page: Page, id: string) =>
  page.locator(
    ["today-list", "today-reminders"]
      .map((slot) => `[data-slot="${slot}"] [data-listing="${id}"]`)
      .join(", "),
  );
export const frame = (page: Page) => page.locator('[data-slot="record-panel"]');
export const results = (page: Page) => page.locator('[data-slot="call-result"]');

/** The button that saves the open call: the record's own beside a list, the sheet's on a phone. */
export const callSave = (page: Page): Locator =>
  page.locator('[data-slot="call-save"]').or(
    page
      .getByRole("dialog")
      .filter({ has: results(page) })
      .last()
      .getByRole("button", { name: CALL_COPY.save, exact: true }),
  );

/** Picks an outcome in the open call, through «Đã cọc / bán» where the unit is on offer. */
export async function pick(
  page: Page,
  status: DueStatus,
  outcome: OwnerCallOutcome,
): Promise<void> {
  const isDeal = ["Deposited", "SoldHere", "SoldElsewhere"].includes(outcome);
  if (status === "Active" && isDeal)
    await results(page).locator('[data-call-choice="deal"]').click();
  await results(page).locator(`[data-call-outcome="${outcome}"]`).click();
}
/** The one box for money among the results: the new price, or the closing one. */
export const moneyBox = (page: Page) => results(page).locator('input[inputmode="decimal"]');

export interface Kept {
  outcome: OwnerCallOutcome;
  listing: string;
  caller: string;
  at: number;
}
/** The calls kept of these listings, oldest first. */
export async function callsOf(...ids: string[]): Promise<Kept[]> {
  return (
    await owner().query<Kept>(
      `select outcome, listing_id::text as listing, caller_user_id::text as caller,
              (extract(epoch from called_at) * 1000)::float8 as at
         from owner_calls where listing_id = any($1::uuid[]) order by called_at, id`,
      [ids],
    )
  ).rows;
}

/**
 * No request has begun for half a second. Not «networkidle»: a record that closes before its reads are answered leaves their
 * bodies unread, and the browser then never counts them as finished.
 */
export async function quiet(page: Page): Promise<void> {
  let last = Date.now();
  const mark = () => {
    last = Date.now();
  };
  page.on("request", mark);
  await expect.poll(() => Date.now() - last, { intervals: [100] }).toBeGreaterThan(500);
  page.off("request", mark);
}
