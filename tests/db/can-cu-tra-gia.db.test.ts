// Row 14b (can-cu-tra-gia) in the database: the table `owner_floor_prices` (migration 036), the two read doors
// (comparables, floor prices) and the floor saved with an owner call (PATCH /api/v1/listings/{id}, kind `call`). Through
// the identity module's door, withCompany, under the API role, on this lane's Postgres. Company A holds LA (ListAgent),
// BA (BuyerAgent), TL (TeamLead), CA (CompanyAdmin) and X (a second ListAgent); B holds X and Y as CompanyAdmin. Case
// names and red messages are the ones evals.yaml pins (E2b, E5, E6, E8).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { readFloorPrices } from "@/modules/contacts/floor-prices";
import { removeImportListings } from "@/modules/listings/create";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

let w: World;
beforeAll(async () => {
  w = await world(`gia_day_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** One Active listing of A, kept by LA, with one call; and `floors` floors said in that call. */
async function listingWithFloors(floors: readonly [number, string][]): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, list_agent_user_id,
       list_agent_full_name)
     values ($1, $2, 'Active', 4500000000, 'Excluded', $3, '[Tên]')`,
    [id, w.A, w.id.LA],
  );
  const call = (
    await w.db.owner.query(
      `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
       values ($1, $2, 'PriceKept', $3, '{ListAgent}') returning id`,
      [w.A, id, w.id.LA],
    )
  ).rows[0] as { id: string };
  for (const [net, day] of floors)
    await w.db.owner.query(
      `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
       values ($1, $2, $3, $4, $5, $6)`,
      [w.A, id, call.id, net, day, w.id.LA],
    );
  return id;
}

/** The floors of a listing straight from the table, under the API role, as `who` of company A. */
const directRows = (who: Person, id: string) =>
  asPerson(w, who, w.A, async (c) => {
    const r = await c.query("select net_amount from owner_floor_prices where listing_id = $1", [
      id,
    ]);
    return r.rows.length;
  });

// AC-5, the five readers × with and without floors. LA keeps the listing; X is a list agent of A who does not.
const READERS: readonly { who: Person; reads: boolean; role: string }[] = [
  { who: "LA", reads: true, role: "Đầu chủ giữ căn" },
  { who: "TL", reads: true, role: "Trưởng nhóm" },
  { who: "X", reads: false, role: "Đầu chủ không giữ căn" },
  { who: "BA", reads: false, role: "Đầu khách" },
  { who: "CA", reads: false, role: "Quản trị sàn" },
];

describe("gia-day-10-o", () => {
  let withFloors = "";
  let without = "";
  beforeAll(async () => {
    withFloors = await listingWithFloors([
      [4300000000, "2026-11-02"],
      [4250000000, "2026-11-21"],
      [4100000000, "2026-12-12"],
    ]);
    without = await listingWithFloors([]);
  });

  for (const r of READERS)
    for (const has of [true, false])
      it(`${r.role} · ${has ? "có" : "không có"} giá đáy`, async () => {
        const id = has ? withFloors : without;
        const read = await asPerson(w, r.who, w.A, (c) => readFloorPrices(c, id));
        const direct = await directRows(r.who, id);
        if (r.reads && has) {
          expect(read.map((f) => f.statedOn)).toEqual(["2026-12-12", "2026-11-21", "2026-11-02"]);
          expect(read[0]!.netAmount).toBe(4100000000);
          expect(direct).toBe(3);
          return;
        }
        expect(read, "gia-day-10-o: người không được xem số chủ nhà đọc được giá đáy").toEqual([]);
        expect(direct, "gia-day-db: câu đọc thẳng bảng trả giá đáy cho người không có quyền").toBe(
          0,
        );
      });

  it("returns the newest three only", async () => {
    const id = await listingWithFloors([
      [4400000000, "2026-10-01"],
      [4300000000, "2026-11-02"],
      [4250000000, "2026-11-21"],
      [4100000000, "2026-12-12"],
    ]);
    const read = await asPerson(w, "LA", w.A, (c) => readFloorPrices(c, id));
    expect(read.map((f) => f.netAmount)).toEqual([4100000000, 4250000000, 4300000000]);
  });
});

describe("gia-day-cach-ly", () => {
  it("company B sees none of A's floors", async () => {
    const id = await listingWithFloors([[4100000000, "2026-12-12"]]);
    const seen = await asPerson(w, "X", w.B, async (c) => {
      const r = await c.query("select count(*)::int as n from owner_floor_prices");
      return (r.rows[0] as { n: number }).n;
    });
    expect(seen, "gia-day-cach-ly: thấy dòng của sàn khác").toBe(0);
    expect(await directRows("LA", id), "gia-day-cach-ly: đối chứng — sàn A không thấy").toBe(1);
  });
});

describe("bien-gia-day", () => {
  for (const [net, ok] of [
    [999999, false],
    [1000000, true],
    [1000000000000, true],
    [1000000000001, false],
  ] as const)
    it(`${net} ${ok ? "qua" : "bị từ chối"}`, async () => {
      const attempt = listingWithFloors([[net, "2026-12-12"]]);
      if (ok) await expect(attempt).resolves.toBeTruthy();
      else await expect(attempt).rejects.toThrow(/owner_floor_prices_net_amount_check/);
    });
});

/** The privileges on owner_floor_prices, by role, as information_schema lists them. */
async function grants(): Promise<Record<string, string[]>> {
  const rows = (
    await w.db.owner.query(
      `select grantee, privilege_type from information_schema.role_table_grants
        where table_schema = 'public' and table_name = 'owner_floor_prices'
        order by grantee, privilege_type`,
    )
  ).rows as { grantee: string; privilege_type: string }[];
  const out: Record<string, string[]> = {};
  for (const r of rows) out[r.grantee] = [...(out[r.grantee] ?? []), r.privilege_type];
  return out;
}

describe("quyen-toi-thieu", () => {
  it("gives the API role select and insert on owner_floor_prices, nothing more", async () => {
    expect((await grants())["quy_hang_app"], "quyen-toi-thieu: vai ứng dụng có quyền khác").toEqual(
      ["INSERT", "SELECT"],
    );
  });

  it("lets no role but the API role and the table owner select from it", async () => {
    const owner = (
      (
        await w.db.owner.query(
          "select tableowner from pg_tables where schemaname = 'public' and tablename = 'owner_floor_prices'",
        )
      ).rows[0] as { tableowner: string }
    ).tableowner;
    const readers = Object.entries(await grants())
      .filter(
        ([role, privs]) => privs.includes("SELECT") && role !== "quy_hang_app" && role !== owner,
      )
      .map(([role]) => role);
    expect(readers, "quyen-toi-thieu: vai khác đọc được owner_floor_prices").toEqual([]);
  });
});

describe("xoa-can-co-gia-day (Hỏi-10)", () => {
  it("a removed listing takes its floors; removing one without floors runs as before", async () => {
    const id = await listingWithFloors([[4100000000, "2026-12-12"]]);
    const bare = await listingWithFloors([]);
    await w.db.owner.query("delete from listings where id = any($1::uuid[])", [[id, bare]]);
    const left = (
      await w.db.owner.query(
        "select count(*)::int as n from owner_floor_prices where listing_id = $1",
        [id],
      )
    ).rows[0] as { n: number };
    expect(left.n, "xoa-can-co-gia-day: còn giá đáy sau khi căn bị xoá").toBe(0);
  });

  it("undoing an import keeps a listing whose call carries a floor, and the floor stays", async () => {
    const runId = crypto.randomUUID();
    await w.db.owner.query(
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
       values ($1, $2, $3, $3, 'mau.xlsx', '{a}', 1)`,
      [runId, w.A, w.id.LA],
    );
    const id = await listingWithFloors([[4100000000, "2026-12-12"]]);
    await w.db.owner.query("update listings set import_run_id = $2 where id = $1", [id, runId]);
    const out = await asPerson(w, "LA", w.A, async (c) => {
      const r = await removeImportListings(c, runId);
      const floors = await c.query(
        "select count(*)::int as n from owner_floor_prices where listing_id = $1",
        [id],
      );
      return { ...r, floors: (floors.rows[0] as { n: number }).n };
    });
    expect(out.kept, "xoa-can-co-gia-day: gỡ lần nhập xoá căn đã có giá đáy").toEqual([id]);
    expect(out.floors, "xoa-can-co-gia-day: gỡ lần nhập xoá căn đã có giá đáy").toBe(1);
  });
});

describe("chuyen-luoc-do-036", () => {
  it("applies on a database that holds calls at 035, keeps them, and a second run applies nothing", async () => {
    const old = await world(`gia_day_cu_${process.pid}`, undefined, 35);
    try {
      const listing = crypto.randomUUID();
      await old.db.owner.query(
        `insert into listings (id, company_id, standard_status, list_price, fee_inclusion)
         values ($1, $2, 'Active', 3000000000, 'Excluded')`,
        [listing, old.A],
      );
      await old.db.owner.query(
        `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
         values ($1, $2, 'NoAnswer', $3, '{ListAgent}')`,
        [old.A, listing, old.id.LA],
      );
      migrate(old.db.name);
      const calls = (await old.db.owner.query("select count(*)::int as n from owner_calls"))
        .rows[0] as { n: number };
      expect(calls.n, "chuyen-luoc-do-036: mất dữ liệu khi áp").toBe(1);
      const t = (await old.db.owner.query("select to_regclass('owner_floor_prices')::text as t"))
        .rows[0] as { t: string | null };
      expect(t.t, "chuyen-luoc-do-036: không có bảng trên cơ sở có dữ liệu").toBe(
        "owner_floor_prices",
      );
      expect(() => migrate(old.db.name), "chuyen-luoc-do-036: chạy lần hai lỗi").not.toThrow();
    } finally {
      await dropWorld(old);
    }
  }, 180_000);
});
