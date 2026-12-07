// Row 16 (gui-link) in the browser on this lane's Postgres: Sent reads real share links within the reader's scope.
// Each test makes its own company from the sample with four «[Tên]» people, one per role, and writes its links through
// the real write door (POST /api/v1/share-links) under the sender's own session. Evals E4 («da gui theo vai») and E8
// («da gui doc that»); the inventory steps of E1, E3 and E5 join this file when the grid can tick rows (Phase B).
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import { notSendableWhy } from "../../src/modules/sharing";
import { SAMPLE_SENDER_ID } from "../../src/modules/sharing/sample";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";
import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";

import { signInWithCode } from "./dang-nhap-vai";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const DATA = sampleInventoryData();
/** Sample listings that may go in a link: offered and ready (the write door refuses the others). */
const SENDABLE = DATA.current.filter((l) => notSendableWhy(l) === null).map((l) => l.id);
/** Every made-up share link of the sample company starts with this; a real company must never show one (E8). */
const SAMPLE_PREFIX = SAMPLE_SENDER_ID.slice(0, 14);
const UNIT = label("Unit").toLocaleLowerCase("vi");

// ---- one company, one person per role -----------------------------------------------------------------------------

type People = Record<Role, { id: string; email: string; name: string }>;

async function world(info: TestInfo, tag: string) {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn thử gửi link ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as People;
  for (const role of ["BuyerAgent", "ListAgent", "TeamLead", "CompanyAdmin"] as const) {
    const email = `gl-${role.toLowerCase()}-${stamp}@example.test`;
    const name = `[Tên] ${role}`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, name],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, name, [role]],
    );
    people[role] = { id, email, name };
  }
  await seedSampleInventory(owner, company, {
    id: people.ListAgent.id,
    name: people.ListAgent.name,
  });
  const listing = (n: number) => companyListingId(company, SENDABLE[n]!);
  return { company, people, listing };
}

/** A browser page signed in as `email`, in its own context. */
async function signedIn(browser: Browser, info: TestInfo, email: string): Promise<Page> {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL!,
    viewport: info.project.use.viewport ?? { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await signInWithCode(page, email);
  return page;
}

/** One send through the real write door, under the session of `page`. */
async function send(page: Page, listingIds: string[], recipientName: string): Promise<string> {
  const res = await page.request.post("/api/v1/share-links", {
    data: { listingIds, recipientName },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

// ---- the screen ---------------------------------------------------------------------------------------------------

async function openSent(page: Page): Promise<void> {
  await page.goto("/sent");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
}

/** The ids of the links the region shows: the record openers of its table (Sent keeps the table on a phone too). */
async function shownLinks(page: Page): Promise<string[]> {
  await regionReady(page);
  return page
    .locator('[data-slot="data-region-body"] [data-record-open]')
    .evaluateAll((els) =>
      els.filter((e) => e.checkVisibility()).map((e) => e.getAttribute("data-record-open") ?? ""),
    );
}

/** What is wrong with what a real company's Sent shows; empty when it is only its own links. */
function realProblems(shown: readonly string[], written: readonly string[]): string[] {
  const problems: string[] = [];
  if (shown.some((id) => id.startsWith(SAMPLE_PREFIX)))
    problems.push("real company shows sample share links");
  if ([...shown].sort().join() !== [...written].sort().join())
    problems.push(`Sent shows ${shown.length} links, written ${written.length}`);
  return problems;
}

const AT = (sizes: string[]) => () =>
  test.skip(!sizes.includes(test.info().project.name), `measured at ${sizes.join(" and ")}`);

test.describe("gui-link · Sent on the database", () => {
  test("da gui doc that", async ({ browser }, info) => {
    AT(["360", "1440"])();
    test.setTimeout(120_000);
    const w = await world(info, "doc");
    const page = await signedIn(browser, info, w.people.BuyerAgent.email);

    // No link yet: the empty state says so and leads to Inventory, where units are picked.
    await openSent(page);
    const empty = page
      .locator('[data-slot="data-region"]:visible')
      .getByText("Bạn chưa gửi link nào cho khách");
    await expect(empty).toBeVisible();
    const start = page
      .locator('[data-slot="data-region"]:visible')
      // The store's Button drawn as a link keeps the button role (Base UI, nativeButton={false}); it goes by its href.
      .getByRole("button", { name: SEND_COPY.title(UNIT) });
    await expect(start).toHaveAttribute("href", "/inventory");

    // Two links through the write door: two rows, never opened, nothing from the sample company.
    const written = [
      await send(page, [w.listing(0), w.listing(1)], "[Tên] khách một"),
      await send(page, [w.listing(2)], "[Tên] khách hai"),
    ];
    await openSent(page);
    await expect.poll(() => shownLinks(page)).toHaveLength(2);
    expect(realProblems(await shownLinks(page), written)).toEqual([]);
    const opens = await page
      .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
      .evaluateAll(
        (rows, names) => {
          const heads = [
            ...document.querySelectorAll('[data-slot="data-region-body"] thead th'),
          ].map((th) => th.textContent?.trim() ?? "");
          const at = (name: string) => heads.indexOf(name);
          return rows.map((tr) => {
            const cells = [...tr.querySelectorAll("td")].map((td) => td.textContent?.trim() ?? "");
            return { opens: cells[at(names.opens)] ?? "?", last: cells[at(names.last)] ?? "?" };
          });
        },
        { opens: label("OpenCount"), last: label("LastOpenedAt") },
      );
    expect(opens).toEqual([
      { opens: "0", last: "—" },
      { opens: "0", last: "—" },
    ]);
    await page.context().close();
  });

  test("break: sample links on a real company are named", () => {
    AT(["1440"])();
    const sample = `${SAMPLE_PREFIX}0000-000000000001`;
    expect(realProblems([sample], [sample])).toEqual(["real company shows sample share links"]);
  });

  test("da gui theo vai", async ({ browser }, info) => {
    AT(["1440"])();
    test.setTimeout(180_000);
    const w = await world(info, "vai");
    const a = await signedIn(browser, info, w.people.BuyerAgent.email);
    const fromA = [
      await send(a, [w.listing(0)], "[Tên] khách của A"),
      await send(a, [w.listing(1), w.listing(2)], "[Tên] khách nữa của A"),
    ];
    const b = await signedIn(browser, info, w.people.ListAgent.email);
    const fromB = [await send(b, [w.listing(3)], "[Tên] khách của B")];

    // Own scope: each sender reads only their links; the team lead reads the company's.
    await openSent(a);
    await expect.poll(() => shownLinks(a)).toHaveLength(2);
    expect(realProblems(await shownLinks(a), fromA)).toEqual([]);
    await openSent(b);
    await expect.poll(() => shownLinks(b)).toHaveLength(1);
    expect(realProblems(await shownLinks(b), fromB)).toEqual([]);
    const lead = await signedIn(browser, info, w.people.TeamLead.email);
    await openSent(lead);
    await expect.poll(() => shownLinks(lead)).toHaveLength(3);
    expect(realProblems(await shownLinks(lead), [...fromA, ...fromB])).toEqual([]);

    // The company admin may not read share links: the page says «not allowed», with no grid.
    const admin = await signedIn(browser, info, w.people.CompanyAdmin.email);
    await openSent(admin);
    await expect(admin.locator('[data-slot="page-state"][data-kind="forbidden"]')).toBeVisible();
    await expect(admin.locator('[data-slot="data-region"]')).toHaveCount(0);
    for (const p of [a, b, lead, admin]) await p.context().close();
  });
});
