// Row 19b (lich-su-muc-thue-phi) at the database, on this lane's Postgres. E7 / AC-7: migration 023 changes no đồng —
// it runs on a database migrated up to 021 that holds a changed company, a default company and a company with a renamed
// own item, with listings of every status and every fee condition; Về tay of each listing is read before (the row-19
// way: the schedule in force) and after (the version in force at price_set_at) and compared one by one.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  defaultFeeSchedule,
  feeVersionAt,
  netToSeller,
  type FeeInclusion,
  type FeeItemValue,
  type FeeScheduleVersion,
} from "@/modules/company-config";
import { readFeeSchedule } from "@/modules/company-config/fee-store";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

vi.mock("server-only", () => ({}));

const STATUSES = ["Incomplete", "Active", "Pending", "Closed", "Hold", "Withdrawn"] as const;
// [list price, fee inclusion]: Bao phí, Không bao phí, thiếu giá, thiếu điều kiện.
const CONDITIONS: [number | null, FeeInclusion | null][] = [
  [3_000_000_000, "Included"],
  [3_000_000_000, "Excluded"],
  [null, "Included"],
  [3_000_000_000, null],
];

interface Seeded {
  id: string;
  company: string;
  price: number | null;
  inclusion: FeeInclusion | null;
}

describe("chuyển đổi của migration 023 (E7, AC-7)", () => {
  let w: World;
  let C: string;
  const listings: Seeded[] = [];
  const before = new Map<string, number | null>();
  const beforeSchedule = new Map<string, FeeItemValue[]>();
  const beforeRows = new Map<string, Record<string, unknown>>();
  const who = new Map<string, Person>();

  beforeAll(async () => {
    w = await world("lsmtp_chuyen_doi", undefined, 21);
    const o = w.db.owner;
    C = (
      await o.query<{ id: string }>("insert into companies (name) values ('[Sàn C]') returning id")
    ).rows[0]!.id;
    await o.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{CompanyAdmin}')",
      [C, w.id.Y],
    );
    who.set(w.A, "CA").set(w.B, "Y").set(C, "Y");
    const item = (
      c: string,
      code: string,
      kind: string,
      name: string | null,
      rate: number,
      on: boolean,
      extra = "",
    ) =>
      o.query(
        `insert into company_fee_items (company_id, code, kind, name, rate_bp, included, position, changed_by,
           changed_by_name${extra ? ", removed" : ""})
         values ($1, $2, $3, $4, $5, $6, $7, $8, '[Tên]'${extra ? ", true" : ""})`,
        [c, code, kind, name, rate, on, kind === "Law" ? 0 : code === "brokerage" ? 0 : 1, w.id.CA],
      );
    // A changed its schedule: Phí môi giới 2%, Lệ phí trước bạ off. B stays at the default.
    await item(w.A, "brokerage", "Own", null, 200, true);
    await item(w.A, "registration", "Law", null, 50, false);
    // C dropped Phí môi giới and keeps one own item of its own name.
    await item(C, "brokerage", "Own", null, 100, true, "removed");
    await item(C, "hoahong", "Own", "[Hoa hồng]", 150, true);

    let n = 0;
    for (const company of [w.A, w.B, C]) {
      for (const status of STATUSES) {
        for (const [price, inclusion] of CONDITIONS) {
          n += 1;
          const id = `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
          await o.query(
            `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, close_price, close_date,
               withdrawn_reason, created_at, updated_at)
             values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)`,
            [
              id,
              company,
              status,
              price,
              inclusion,
              status === "Closed" ? 2_900_000_000 : null,
              status === "Closed" ? "2026-11-01" : null,
              status === "Withdrawn" ? "owner_changed_mind" : null,
              new Date(Date.UTC(2026, 9, 1, 0, n)).toISOString(),
            ],
          );
          listings.push({ id, company, price, inclusion });
        }
      }
    }
    // Before: the row-19 way — the schedule in force, read through the product's own door.
    for (const company of [w.A, w.B, C]) {
      const view = await asPerson(w, who.get(company)!, company, (c) =>
        readFeeSchedule((fn) => fn(c)),
      );
      beforeSchedule.set(
        company,
        view.items.map((i) => ({
          code: i.code,
          kind: i.kind,
          rateBasisPoints: i.rateBasisPoints,
          included: i.included,
        })),
      );
    }
    for (const l of listings) {
      before.set(l.id, netToSeller(l.price, l.inclusion, beforeSchedule.get(l.company)!));
    }
    for (const r of (
      await o.query<Record<string, unknown>>("select to_jsonb(l) as row from listings l")
    ).rows) {
      const row = r["row"] as Record<string, unknown>;
      beforeRows.set(String(row["id"]), row);
    }
    migrate(w.db.name);
  }, 120_000);

  afterAll(async () => {
    if (w) await dropWorld(w);
  });

  async function versionsOf(company: string): Promise<FeeScheduleVersion[]> {
    const r = await w.db.owner.query<{
      id: string;
      valid_from: Date | null;
      items: FeeItemValue[];
      changed_by_name: string | null;
    }>(
      "select id, valid_from, items, changed_by_name from company_fee_schedule_versions where company_id = $1",
      [company],
    );
    return r.rows.map((v) => ({
      id: Number(v.id),
      validFrom: v.valid_from ? v.valid_from.toISOString() : null,
      items: v.items,
      changedByName: v.changed_by_name,
    }));
  }

  it("chuyen-doi-ve-tay-bang: Về tay của từng tin sau migration bằng trước migration", async () => {
    const after = new Map(
      (
        await w.db.owner.query<{ id: string; price_set_at: Date | null }>(
          "select id, price_set_at from listings",
        )
      ).rows.map((r) => [r.id, r.price_set_at]),
    );
    const versions = new Map<string, FeeScheduleVersion[]>();
    for (const company of [w.A, w.B, C]) versions.set(company, await versionsOf(company));
    let compared = 0;
    for (const l of listings) {
      const v = feeVersionAt(versions.get(l.company)!, after.get(l.id) ?? null);
      expect(netToSeller(l.price, l.inclusion, v.items), `chuyen-doi-ve-tay-bang: ${l.id}`).toBe(
        before.get(l.id),
      );
      compared += 1;
    }
    expect(compared).toBe(STATUSES.length * CONDITIONS.length * 3);
    console.log(`chuyen-doi-ve-tay-bang: ${compared} tin so từng tin, bằng nhau`);
  });

  it("chuyen-doi-tu-truoc: mọi sàn có đúng một mức «từ trước» bằng trọn mức đang áp", async () => {
    for (const company of [w.A, w.B, C]) {
      const versions = await versionsOf(company);
      expect(versions, `chuyen-doi-tu-truoc: ${company}`).toHaveLength(1);
      const [only] = versions;
      expect(only!.validFrom).toBeNull();
      expect(only!.changedByName).toBeNull();
      const want = beforeSchedule.get(company)!;
      expect(
        only!.items.map((i) => ({
          code: i.code,
          kind: i.kind,
          rateBasisPoints: i.rateBasisPoints,
          included: i.included,
        })),
      ).toEqual(want);
    }
    const c = (await versionsOf(C))[0]!;
    expect(c.items.find((i) => i.code === "hoahong")?.name).toBe("[Hoa hồng]");
    expect(c.items.some((i) => i.code === "brokerage")).toBe(false);
  });

  it("chuyen-doi-luc-dat-gia: price_set_at bằng updated_at cũ; updated_at và mọi cột khác không đổi, ở mọi trạng thái", async () => {
    const rows = (
      await w.db.owner.query<{ row: Record<string, unknown> }>(
        "select to_jsonb(l) as row from listings l",
      )
    ).rows;
    expect(rows).toHaveLength(listings.length);
    for (const { row } of rows) {
      const id = String(row["id"]);
      const old = beforeRows.get(id)!;
      expect(row["price_set_at"], `chuyen-doi-luc-dat-gia: ${id}`).toBe(old["updated_at"]);
      const rest = { ...row };
      delete rest["price_set_at"];
      expect(rest, `chuyen-doi-luc-dat-gia: ${id} đổi cột khác`).toEqual(old);
    }
  });

  it("chuyen-doi-hang-doi: Về tay ở sàn mặc định không đọc hằng mặc định của lõi sau migration", async () => {
    const versions = await versionsOf(w.B);
    for (const l of listings.filter((x) => x.company === w.B)) {
      expect(feeVersionAt(versions, "2026-10-01T00:00:00.000Z").id).not.toBeNull();
      // A changed default in code would only reach a company with no version; B has its «from before» version.
      const changedDefault = defaultFeeSchedule().map((i) => ({ ...i, rateBasisPoints: 0 }));
      expect(changedDefault).not.toEqual(versions[0]!.items);
      expect(netToSeller(l.price, l.inclusion, feeVersionAt(versions, null).items)).toBe(
        before.get(l.id),
      );
    }
  });

  it("mac-dinh-sql-bang-loi: hằng mặc định trong hàm SQL bằng defaultFeeSchedule()", async () => {
    const r = await w.db.owner.query<{ d: FeeItemValue[] }>(
      "select app.fee_schedule_default() as d",
    );
    expect(r.rows[0]!.d).toEqual(defaultFeeSchedule());
  });

  it("chạy migration lần hai không áp gì, không thêm mức «từ trước» nào", async () => {
    migrate(w.db.name);
    const n = await w.db.owner.query<{ n: string }>(
      "select count(*) as n from company_fee_schedule_versions",
    );
    expect(Number(n.rows[0]!.n)).toBe(3);
  });
});
