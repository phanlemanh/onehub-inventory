// Row hop-hoi-mot-cach-tra-loi: the company its real-browser cases run in, and what they share: a save held until it is
// answered, the notices that stay, and what a box holds. All names and numbers are made up.
import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { seedSampleInventory } from "../db/can-mau";
import { dungYen } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";

export const LOCKED = "[Tên] Người bị khoá";
export const FIRST = "[Tên] Nhận một";
export const SECOND = "[Tên] Nhận hai";
export const CONTACTS = Array.from(
  { length: 14 },
  (_, i) => `[Tên] Liên hệ ${String(i + 1).padStart(2, "0")}`,
);
/** A sample listing on offer, kept by the one who presses (tests/e2e/ngan-goi-hoi-truoc-khi-bo.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";

export interface World {
  db: pg.Client;
  company: string;
  other: { id: string; name: string };
  email: string;
  me: string;
  first: string;
  second: string;
  listing: string;
  one: <T = { id: string }>(sql: string, values?: unknown[]) => Promise<T>;
  count: (sql: string, values?: unknown[]) => Promise<number>;
  /** Changes a row the product's own rules would keep as it is. */
  pastRules: (sql: string, values?: unknown[]) => Promise<void>;
}

export async function hopHoiWorld(info: TestInfo, url: string): Promise<World> {
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  const one = async <T = { id: string }>(sql: string, values: unknown[] = []) =>
    (await db.query(sql, values)).rows[0] as T;
  const count = async (sql: string, values: unknown[] = []) =>
    Number((await one<{ n: string }>(`select count(*) as n from ${sql}`, values)).n);
  const pastRules = async (sql: string, values: unknown[] = []) => {
    await db.query("set session_replication_role = replica");
    try {
      await db.query(sql, values);
    } finally {
      await db.query("set session_replication_role = default");
    }
  };
  const tag = `${info.project.name}-${info.workerIndex}-${process.env["E2E_DB_RUN"]}`;
  const email = `hop-hoi-${tag}@example.test`;
  const made = async (name: string) =>
    (await one("insert into companies (name) values ($1) returning id", [name])).id;
  const company = await made(`[Sàn hộp hỏi ${tag}]`);
  const other = { id: await made(`[Sàn thứ hai ${tag}]`), name: `[Sàn thứ hai ${tag}]` };
  const member = (of: string, id: string, name: string, roles: string[]) =>
    db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [of, id, name, roles],
    );
  const person = async (mail: string, name: string, roles: string[]) => {
    const { id } = await one(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [mail, name],
    );
    await member(company, id, name, roles);
    return id;
  };
  const all = ["CompanyAdmin", "TeamLead", "ListAgent"];
  const me = await person(email, "[Tên] Người bấm", all);
  const first = await person(`mot-${email}`, FIRST, ["ListAgent"]);
  const second = await person(`hai-${email}`, SECOND, ["ListAgent"]);
  const locked = await person(`khoa-${email}`, LOCKED, ["ListAgent"]);
  const { idOf } = await seedSampleInventory(db, company, { id: me, name: "[Tên] Người bấm" });
  for (let i = 0; i < 2; i += 1)
    await db.query(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, $3)`,
      [company, locked, LOCKED],
    );
  await db.query(
    "update company_members set locked_at = now(), locked_by = $2 where company_id = $1 and user_id = $3",
    [company, me, locked],
  );
  for (const [i, name] of CONTACTS.entries())
    await db.query(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
       values ($1, $2, '{Buyer}', $3, $3, $4, $4)`,
      [company, name, `09000000${10 + i}`, me],
    );
  await db.query(
    `insert into messaging_channels (company_id, state, account_name, connected_by, connected_at, state_at, service_seen_at, generation)
     values ($1, 'connected', '[Tên] Số của sàn', $2, now(), now(), now(), 1)`,
    [company, me],
  );
  return {
    db,
    company,
    other,
    email,
    me,
    first,
    second,
    listing: idOf(KEPT),
    one,
    count,
    pastRules,
  };
}

/** How many times slower than this machine the page runs, in every case (CPU_RATE=1: not at all). */
export const SLOW = Number(process.env["CPU_RATE"] ?? 6);
export async function slowed(page: Page, rate = SLOW) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
}

export async function go(page: Page, path: string) {
  await page.goto(path);
  await pageReady(page);
  if (/^\/(inventory|contacts)/.test(path)) await regionReady(page);
  // The development button of the framework stands over the bottom bar.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

export type Hand = "chuột" | "ngón tay";
export const press = async (hand: Hand, at: Locator) => {
  await at.waitFor();
  await dungYen(at.page());
  await (hand === "chuột" ? at.click() : at.tap());
};

/** Holds the save until it is answered: `refuse` says it failed, `cut` drops the line, `through` lets the server have it. */
export async function held(page: Page, method: string, url: RegExp) {
  let answer: (how: "refuse" | "cut" | "through") => void = () => {};
  const how = new Promise<"refuse" | "cut" | "through">((done) => (answer = done));
  let asked = 0;
  await page.route(url, async (route) => {
    if (route.request().method() !== method) return route.fallback();
    asked += 1;
    const said = await how;
    if (said === "refuse") return route.fulfill({ status: 500, json: {} });
    return said === "cut" ? route.abort("connectionreset") : route.continue();
  });
  return {
    refuse: () => answer("refuse"),
    cut: () => answer("cut"),
    through: () => answer("through"),
    sent: () => expect.poll(() => asked, { message: "one save is on its way" }).toBe(1),
    over: () => page.unroute(url),
  };
}

/** The buttons «Mở lại» on the page, in a notice or in the banner. */
export const wayBack = (page: Page) =>
  page.getByRole("button", { name: FRAME_COPY.reopen, exact: true, includeHidden: true });
export const standing = (page: Page) =>
  page.locator('[data-standing] [data-sonner-toast]:not([data-removed="true"])');
export const plain = (page: Page) =>
  page.locator(
    '[data-sonner-toast]:not([data-removed="true"]):not([data-standing] [data-sonner-toast])',
  );
export const banner = (page: Page) => page.locator('[data-slot="screen-banner"]');

/** What a box holds: every field by its value, every tick, and the row chosen of a list. */
export const holds = (box: Locator) =>
  box.evaluate((of) => [
    ...[
      ...of.querySelectorAll<HTMLElement>(
        'input:not([type="checkbox"], [cmdk-input], [aria-hidden="true"]), textarea, [role="combobox"]:not(input)',
      ),
    ].map((el) => (el as HTMLInputElement).value || el.textContent),
    ...[...of.querySelectorAll('[role="checkbox"]')].map((el) => el.getAttribute("aria-checked")),
    ...[...of.querySelectorAll('[cmdk-item][data-checked="true"]')].map((el) => el.textContent),
  ]);
