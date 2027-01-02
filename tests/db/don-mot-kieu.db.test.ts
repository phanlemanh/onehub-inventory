// Row NQ-C (don-mot-khoi-mot-kieu, AC-8, E7) in the database: the three days people read are taken from what the server
// really sends. Two moments of 23/12 in world time fall on two days in Vietnam. The rows are written as the owner, the
// answers come through the product's handlers under the API role. Sample data only: [Tên], 0900 000 0xx.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { createAdminLogHandlers, type AdminLogBody } from "@/modules/identity/admin-log-http";
import { withCompany } from "@/modules/identity/with-company";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import type { RecentImport } from "@/modules/imports/store";
import { listingUnitCodes } from "@/modules/listings/unit-codes";

import { MOMENTS, sameDay } from "../don-mot-kieu/moments";
import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { cookie, doorOf, send } from "./can-cu-tra-gia-world";
import { keepingAll } from "./cot-cho-cua";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3489/api/v1";
let w: World;
beforeAll(async () => {
  w = await world(`dmk_${process.pid}`);
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

const ask = async (who: Person, path: string, method = "GET", body?: unknown) =>
  send(`${ORIGIN}/${path}`, method, body, await cookie(w, who));
const said = async <T>(res: Response): Promise<T> => {
  const text = await res.text();
  expect(res.status, text).toBe(200);
  return JSON.parse(text) as T;
};

describe("the days people read, from what the server sends (AC-8)", () => {
  it("the recent imports", async () => {
    for (const [at] of MOMENTS)
      await w.db.owner.query(
        `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count,
                                  status, created_at)
         values ($1, $2, $3, $3, $4, '{a}', 1, 'done', $5)`,
        [randomUUID(), w.A, w.id.LA, `${at}.csv`, at],
      );
    const imports = keepingAll(createImportsHandlers({ door: doorOf(w), withCompany }));
    const runs = await said<RecentImport[]>(await imports.recent(await ask("LA", "imports")));
    for (const [at, wanted] of MOMENTS) {
      const run = runs.find((r) => r.fileName === `${at}.csv`)!;
      // The very text dates.test.tsx draws on the screen.
      expect(run.createdAt).toBe(at);
      sameDay(new Date(run.createdAt).toLocaleDateString("en-GB", { timeZone: "+07:00" }), wanted);
    }
  });

  it("the log of a fee schedule", async () => {
    const table = "company_fee_schedule_versions";
    // The database stamps the start of a schedule itself; only here is that hour chosen.
    await w.db.owner.query(`alter table ${table} disable trigger ${table}_stamp`);
    for (const [at] of MOMENTS)
      await w.db.owner.query(
        `insert into ${table} (company_id, items, valid_from, changed_by, changed_by_name)
         values ($1, app.fee_schedule_of($1), $2, $3, '[Tên] CA')`,
        [w.A, at, w.id.CA],
      );
    await w.db.owner.query(`alter table ${table} enable trigger ${table}_stamp`);
    const log = createAdminLogHandlers({
      door: doorOf(w),
      withCompany,
      unitCodes: listingUnitCodes,
    });
    const body = await said<AdminLogBody>(await log.read(await ask("CA", "admin-log?kind=config")));
    // Newest first: the last written stands at the top.
    const days = body.entries.map((e) => JSON.stringify(e.sentence));
    expect(days).toHaveLength(MOMENTS.length);
    [...MOMENTS].reverse().forEach(([, wanted], i) => sameDay(days[i]!, wanted));
  });

  it("the reminder of an erase request", async () => {
    const contacts = createContactsHandlers({ door: doorOf(w), withCompany });
    const add = async (phone: string, removed: boolean) =>
      (
        await w.db.owner.query<{ id: string; version: number }>(
          `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source,
             removed_at, removed_by)
           values ($1, '[Tên] Chủ', '{Seller}', $2, $2, $3, 'Referral', case when $4 then now() end,
                   case when $4 then $3::uuid end)
           returning id, version`,
          [w.A, phone, w.id.LA, removed],
        )
      ).rows[0]!;
    // The later day first: the reminder names the earliest one still due.
    for (const [i, day] of ["2026-12-24", "2026-12-23"].entries()) {
      const phone = `090000002${i}`;
      await add(phone, true);
      const { id, version } = await add(phone, false);
      const erased = await contacts.erase(
        await ask("TL", `contacts/${id}/erase`, "POST", { version, requestedOn: day }),
        id,
      );
      expect(erased.status).toBe(200);
      // The reminder a person meets when they open Contacts again: the list says what is still due, and since when.
      const { due } = await said<{ due: { since: string; rows: unknown[] } }>(
        await contacts.list(await ask("TL", "contacts")),
      );
      expect(due.rows).toHaveLength(i + 1);
      sameDay(
        CONTACTS_COPY.erase.unfinished({ left: due.rows.length, more: false, since: due.since }),
        day.split("-").reverse().join("/"),
      );
    }
  });
});
