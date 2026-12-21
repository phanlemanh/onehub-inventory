// Row 14b (can-cu-tra-gia) in the database: the table `owner_floor_prices` (migration 037), the two read doors
// (comparables, floor prices) and the floor saved with an owner call (PATCH /api/v1/listings/{id}, kind `call`). Through
// the identity module's door, withCompany, under the API role, on this lane's Postgres. Company A holds LA (ListAgent),
// BA (BuyerAgent), TL (TeamLead), CA (CompanyAdmin) and X (a second ListAgent); B holds X and Y as CompanyAdmin. Case
// names and red messages are the ones evals.yaml pins (E2b, E5, E6, E8).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { readFloorPrices } from "@/modules/contacts/floor-prices";
import { createFloorPricesHandlers } from "@/modules/contacts/floor-prices-http";
import { feeVersionAt, netToSeller } from "@/modules/company-config";
import { removeImportListings } from "@/modules/listings/create";
import {
  createComparablesHandlers,
  type ComparablesView,
} from "@/modules/listings/comparables-read";
import { pickComparables, type ComparableCandidate } from "@/modules/listings/comparables";
import { writeFloorPrice } from "@/modules/listings/floor-price-write";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { recordOwnerCall } from "@/modules/listings/owner-calls";
import { vnDay } from "@/modules/listings/today-queue";
import type { DbClient } from "@/modules/identity/server";
import { withCompany } from "@/modules/identity/with-company";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { addUnits, cookie, doorOf, offer, ORIGIN, send, unitsOf } from "./can-cu-tra-gia-world";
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
        // The table's row rule first: a broken rule shows here even though the reader has no filter of its own.
        expect(direct, "gia-day-db: câu đọc thẳng bảng trả giá đáy cho người không có quyền").toBe(
          0,
        );
        expect(read, "gia-day-10-o: người không được xem số chủ nhà đọc được giá đáy").toEqual([]);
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
  it("company B sees none of A's floors, read by a member of B who reads every floor of B", async () => {
    const id = await listingWithFloors([[4100000000, "2026-12-12"]]);
    // The team lead of A also leads a team in B: in B the row rule by viewOwnerPhone lets them read every floor, so only
    // the company rule keeps A's floor out (B's company admins read no floor, and would see nothing either way).
    await w.db.owner.query(
      `insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')
       on conflict do nothing`,
      [w.B, w.id.TL],
    );
    const count = (company: string) =>
      asPerson(w, "TL", company, async (c) => {
        const r = await c.query(
          "select count(*)::int as n from owner_floor_prices where listing_id = $1",
          [id],
        );
        return (r.rows[0] as { n: number }).n;
      });
    expect(
      await count(w.A),
      "gia-day-cach-ly: đối chứng, Trưởng nhóm của A không thấy giá đáy",
    ).toBe(1);
    expect(await count(w.B), "gia-day-cach-ly: thấy dòng của sàn khác").toBe(0);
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

describe("chuyen-luoc-do-037", () => {
  it("applies on a database that holds calls at 036, keeps them, and a second run applies nothing", async () => {
    const old = await world(`gia_day_cu_${process.pid}`, undefined, 36);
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
      expect(calls.n, "chuyen-luoc-do-037: mất dữ liệu khi áp").toBe(1);
      const t = (await old.db.owner.query("select to_regclass('owner_floor_prices')::text as t"))
        .rows[0] as { t: string | null };
      expect(t.t, "chuyen-luoc-do-037: không có bảng trên cơ sở có dữ liệu").toBe(
        "owner_floor_prices",
      );
      expect(() => migrate(old.db.name), "chuyen-luoc-do-037: chạy lần hai lỗi").not.toThrow();
    } finally {
      await dropWorld(old);
    }
  }, 180_000);
});

/** GET /api/v1/listings/{id}/comparables as `who` of `company`: its status and body. */
async function comparables(who: Person, id: string, company: string = w.A) {
  const h = createComparablesHandlers({ door: doorOf(w), withCompany });
  const res = await h.read(
    send(
      `${ORIGIN}/api/v1/listings/${id}/comparables`,
      "GET",
      undefined,
      await cookie(w, who, company),
    ),
    id,
  );
  return {
    status: res.status,
    cache: res.headers.get("cache-control"),
    body: (await res.json()) as ComparablesView,
  };
}

describe("chon-can-so-db", () => {
  // Building S1.05: the subject (2 bedrooms in the catalog) and every kind of neighbour; S1.01 another building; a twin
  // building named S1.05 under another key; company B's listing on a unit of S1.05.
  const ids: Record<string, string> = {};
  beforeAll(async () => {
    const units = await unitsOf(w, "S1.05");
    const two = units.filter((u) => u.bedrooms === 2);
    const three = units.filter((u) => u.bedrooms === 3);
    const at = (list: typeof units) => list.shift()!.upi;
    ids.subject = await offer(w, at(two), { listPrice: 4_200_000_000, feeInclusion: "Included" });
    ids.active = await offer(w, at(two), { listPrice: 4_100_000_000 });
    ids.pending = await offer(w, at(two), {
      status: "Pending",
      listPrice: 4_300_000_000,
      feeInclusion: "Included",
    });
    for (const status of ["Closed", "Hold", "Withdrawn", "Incomplete"] as const)
      ids[status] = await offer(w, at(two), { status, keeper: status === "Closed" ? null : "LA" });
    ids.three = await offer(w, at(three));
    ids.ownTwo = await offer(w, at(three), { ownBedrooms: 2, listPrice: 3_900_000_000 });
    ids.ownThree = await offer(w, at(two), { ownBedrooms: 3 });
    ids.noPrice = await offer(w, at(two), { listPrice: null });
    ids.otherBuilding = await offer(
      w,
      (await unitsOf(w, "S1.01")).find((u) => u.bedrooms === 2)!.upi,
    );
    const twin = await addUnits(w, units[0]!.building_key, 1, { twin: true, bedrooms: 2 });
    ids.twin = await offer(w, twin.upis[0]!);
    ids.companyB = await offer(w, at(two), { company: w.B, keeper: null });
  }, 60_000);

  it("answers the company's on-offer units of the same building key and bedrooms, lowest net first", async () => {
    const { status, cache, body } = await comparables("LA", ids.subject!);
    expect(status).toBe(200);
    expect(cache).toBe("no-store");
    const got = body.items.map((i) => i.listingId);
    expect(got, "chon-can-so-30-o: có căn Đã bán trong tập so").not.toContain(ids.Closed);
    expect(got, "chon-can-so-30-o: thấy căn của sàn khác").not.toContain(ids.companyB);
    expect(got, "chon-can-so-30-o: so theo tên toà, không theo khoá toà").not.toContain(ids.twin);
    expect(
      got,
      "chon-can-so-30-o: dùng số phòng ngủ danh mục khi sàn đã có giá trị riêng",
    ).toContain(ids.ownTwo);
    expect(got).toEqual(
      [ids.ownTwo!, ids.pending!, ids.active!].sort((a, b) => {
        const net = (id: string) => body.items.find((i) => i.listingId === id)!.net!;
        return net(a) - net(b);
      }),
    );
    expect(body.scope).toBe("same-bedrooms");
    expect(body.bedrooms).toBe(2);
    expect(body.buildingName).toBe("S1.05");
  });

  it("works out every net as the inventory's «Về tay» column does", async () => {
    const { body } = await comparables("LA", ids.subject!);
    const items = feeVersionAt([], null).items;
    expect(body.subjectNet).toBe(netToSeller(4_200_000_000, "Included", items));
    const pending = body.items.find((i) => i.listingId === ids.pending)!;
    expect(pending.net, "dai-12-o: dải không tính trên về tay").toBe(
      netToSeller(4_300_000_000, "Included", items),
    );
    expect(pending.net).not.toBe(pending.listPrice);
  });

  it("a buyer agent and a team lead read it too (viewListings)", async () => {
    expect((await comparables("BA", ids.subject!)).status).toBe(200);
    expect((await comparables("TL", ids.subject!)).status).toBe(200);
  });

  it("another company's listing answers 404, as an unknown id", async () => {
    expect((await comparables("Y", ids.subject!, w.B)).status).toBe(404);
    expect((await comparables("LA", crypto.randomUUID())).status).toBe(404);
  });

  it(`a building with more than 200 on offer: 200 come back`, async () => {
    const c1 = await unitsOf(w, "[MAU] Toà C1");
    const extra = await addUnits(w, c1[0]!.building_key, 140);
    const upis = [...c1.map((u) => u.upi), ...extra.upis];
    const subject = await offer(w, extra.upis[0]!);
    for (const upi of upis.slice(1, 206)) if (upi !== extra.upis[0]) await offer(w, upi);
    const { body } = await comparables("LA", subject);
    expect(body.scope).toBe("whole-building");
    expect(body.items).toHaveLength(200);
  }, 120_000);
});

// E2b, case 'phong-ngu-rieng-truoc': the company's own bedroom count is written through row 3h's real write door
// (PATCH /api/v1/listings/{id}, change `unitAttributes`), never inserted in the reader's shape, and the expected set is
// named in advance, not worked out by the pure rule. A building of its own, so no other case's listing joins the set.
describe("phong-ngu-rieng-truoc", () => {
  const ids: Record<string, string> = {};
  beforeAll(async () => {
    const s105 = (await unitsOf(w, "S1.05"))[0]!.building_key;
    const two = await addUnits(w, s105, 3, { twin: true, bedrooms: 2 });
    const three = await addUnits(w, two.buildingKey, 1, { bedrooms: 3 });
    ids.subject = await offer(w, two.upis[0]!, {
      listPrice: 4_200_000_000,
      feeInclusion: "Included",
    });
    ids.catalogTwo = await offer(w, two.upis[1]!, { listPrice: 4_000_000_000 });
    ids.writtenTwo = await offer(w, three.upis[0]!, { listPrice: 3_800_000_000 });
    ids.writtenThree = await offer(w, two.upis[2]!, { listPrice: 3_700_000_000 });
  }, 60_000);

  it("a typed bedroom count saved through the listing's door decides the set, over the catalog", async () => {
    const own = async (id: string, bedroomsTotal: number) =>
      patch("LA", id, { version: 1, change: { field: "unitAttributes", bedroomsTotal } });
    expect(await own(ids.writtenTwo!, 2)).toEqual({ status: 200, error: null });
    expect(await own(ids.writtenThree!, 3)).toEqual({ status: 200, error: null });
    const saved = await w.db.owner.query<{ id: string; n: number; source: string }>(
      `select id::text, bedrooms_total as n, bedrooms_total_source as source from listings where id = any($1)`,
      [[ids.writtenTwo, ids.writtenThree]],
    );
    expect(Object.fromEntries(saved.rows.map((r) => [r.id, [r.n, r.source]]))).toEqual({
      [ids.writtenTwo!]: [2, "Typed"],
      [ids.writtenThree!]: [3, "Typed"],
    });

    const { status, body } = await comparables("LA", ids.subject!);
    expect(status).toBe(200);
    expect(body.scope).toBe("same-bedrooms");
    expect(body.bedrooms).toBe(2);
    const got = body.items.map((i) => i.listingId);
    expect(
      got,
      "phong-ngu-rieng-truoc: dùng số phòng ngủ danh mục khi sàn đã có giá trị riêng",
    ).toContain(ids.writtenTwo);
    expect(
      got,
      "phong-ngu-rieng-truoc: căn sàn ghi 3 phòng ngủ vẫn vào tập 2 phòng ngủ theo danh mục",
    ).not.toContain(ids.writtenThree);
    expect([...got].sort()).toEqual([ids.catalogTwo!, ids.writtenTwo!].sort());
  });
});

// E2b, case 'can-so-api': GET /api/v1/listings/{id}/comparables on Postgres, two companies on one catalog building. The
// door answers the company's own set, the same set the pure rule gives on the company's own listings, and none of the
// other company's; a read straight from the tables under the API role, as company A, sees none of B's either.
describe("can-so-api", () => {
  const ids: Record<string, string> = {};
  beforeAll(async () => {
    const s105 = (await unitsOf(w, "S1.05"))[0]!.building_key;
    const { buildingKey, upis } = await addUnits(w, s105, 7, { twin: true, bedrooms: 2 });
    const three = (await addUnits(w, buildingKey, 1, { bedrooms: 3 })).upis[0]!;
    ids.building = buildingKey;
    ids.subject = await offer(w, upis[0]!, { listPrice: 4_200_000_000, feeInclusion: "Included" });
    ids.a1 = await offer(w, upis[1]!, { listPrice: 4_000_000_000 });
    ids.a2 = await offer(w, upis[2]!, { listPrice: 3_900_000_000, feeInclusion: "Included" });
    ids.sold = await offer(w, upis[3]!, { status: "Closed", listPrice: 3_800_000_000 });
    ids.ownThree = await offer(w, upis[4]!, { listPrice: 3_700_000_000, ownBedrooms: 3 });
    ids.ownTwo = await offer(w, three, { listPrice: 3_600_000_000, ownBedrooms: 2 });
    ids.b1 = await offer(w, upis[5]!, { company: w.B, keeper: null, listPrice: 3_000_000_000 });
    ids.b2 = await offer(w, upis[6]!, { company: w.B, keeper: null, listPrice: 3_100_000_000 });
  }, 60_000);

  /** Company A's listings of the building, as the tables hold them, mapped by this test, not by the reader. */
  async function storedOfA(): Promise<ComparableCandidate[]> {
    const r = await w.db.owner.query(
      `select l.id::text as id, l.list_price::text as price, l.fee_inclusion as fee, l.standard_status as status,
              l.bedrooms_total as own, cu.bedrooms_total as cat
         from listings l join listing_units lu on lu.listing_id = l.id join catalog_units cu on cu.upi = lu.upi
        where cu.building_key = $1 and l.company_id = $2`,
      [ids.building, w.A],
    );
    type Stored = {
      id: string;
      price: string | null;
      fee: ComparableCandidate["feeInclusion"];
      status: ComparableCandidate["status"];
      own: number | null;
      cat: number | null;
    };
    return (r.rows as Stored[]).map((row) => ({
      listingId: row.id,
      unitCode: "",
      livingArea: null,
      listPrice: row.price === null ? null : Number(row.price),
      feeInclusion: row.fee,
      // The database holds no lease kind yet: every stored listing is a sale.
      transaction: "sale",
      status: row.status,
      ownBedrooms: row.own,
      catalogBedrooms: row.cat,
      net: null,
    }));
  }

  it("answers the company's own set, as the pure rule does on the rows Postgres holds, and none of B's", async () => {
    const { status, body } = await comparables("LA", ids.subject!);
    expect(status).toBe(200);
    const got = body.items.map((i) => i.listingId);
    for (const b of [ids.b1, ids.b2])
      expect(got, "can-so-api: thấy căn của sàn khác").not.toContain(b);

    const stored = await storedOfA();
    expect(stored.map((c) => c.listingId).sort()).toEqual(
      [ids.subject, ids.a1, ids.a2, ids.sold, ids.ownThree, ids.ownTwo].map(String).sort(),
    );
    const self = stored.find((c) => c.listingId === ids.subject)!;
    const pure = pickComparables(self, stored).items.map((c) => c.listingId);
    expect([...got].sort(), "can-so-api: cửa trả khác hàm thuần trên cùng dữ liệu").toEqual(
      [...pure].sort(),
    );
    // Pinned, so a rule that changed on both sides still shows: sold left out, own bedrooms before the catalog's.
    expect([...got].sort(), "can-so-api: cửa trả khác hàm thuần trên cùng dữ liệu").toEqual(
      [ids.a1!, ids.a2!, ids.ownTwo!].sort(),
    );
  });

  it("a read straight from the tables under the API role, as company A, sees none of B's listings", async () => {
    const seen = await asPerson(w, "LA", w.A, async (c) => {
      const r = await c.query(
        `select l.id::text as id from listings l join listing_units lu on lu.listing_id = l.id
           join catalog_units cu on cu.upi = lu.upi where cu.building_key = $1`,
        [ids.building],
      );
      return r.rows.map((row) => (row as { id: string }).id);
    });
    expect(seen, "can-so-api: câu đọc thẳng thấy căn của sàn khác").not.toContain(ids.b1);
    expect(seen, "can-so-api: câu đọc thẳng thấy căn của sàn khác").not.toContain(ids.b2);
    expect([...seen].sort()).toEqual(
      [ids.subject, ids.a1, ids.a2, ids.sold, ids.ownThree, ids.ownTwo].map(String).sort(),
    );
  });

  // Every role of the repository holds viewListings (ontology/actions.yaml, scope of all four), so no member of A is
  // refused by the real door. The door here is the real one for every action but viewListings, and it records what the
  // handler asks: asking any other action opens it for a signed-in member and the read is not refused.
  it("a person without viewListings is refused with 403 and no unit", async () => {
    const asked: string[] = [];
    const h = createComparablesHandlers({
      door: async (req, action) => {
        asked.push(action);
        return action === "viewListings" ? "forbidden" : doorOf(w)(req, action);
      },
      withCompany,
    });
    const res = await h.read(
      send(
        `${ORIGIN}/api/v1/listings/${ids.subject}/comparables`,
        "GET",
        undefined,
        await cookie(w, "LA"),
      ),
      ids.subject!,
    );
    expect(asked, "can-so-api: cửa căn so hỏi sai quyền").toEqual(["viewListings"]);
    expect(res.status).toBe(403);
    expect(await res.text()).not.toContain(ids.a1!);
  });
});

/** GET /api/v1/listings/{id}/floor-prices as `who` of A: status, cache header and the raw body. */
async function floorDoor(who: Person, id: string) {
  const h = createFloorPricesHandlers({ door: doorOf(w), withCompany });
  const res = await h.read(
    send(`${ORIGIN}/api/v1/listings/${id}/floor-prices`, "GET", undefined, await cookie(w, who)),
    id,
  );
  return { status: res.status, cache: res.headers.get("cache-control"), text: await res.text() };
}

describe("gia-day-cua-doc-10-o", () => {
  let withFloors = "";
  let without = "";
  beforeAll(async () => {
    withFloors = await listingWithFloors([
      [4300000000, "2026-11-02"],
      [4250000000, "2026-11-21"],
      [4100000000, "2026-12-12"],
      [4400000000, "2026-10-01"],
    ]);
    without = await listingWithFloors([]);
  });

  for (const r of READERS)
    for (const has of [true, false])
      it(`${r.role} · ${has ? "có" : "không có"} giá đáy`, async () => {
        const got = await floorDoor(r.who, has ? withFloors : without);
        expect(got.cache, "gia-day-cua-doc-10-o: trả lời không mang no-store").toBe("no-store");
        if (!r.reads) {
          expect(got.status, "gia-day-10-o: người không được xem số chủ nhà đọc được giá đáy").toBe(
            403,
          );
          expect(
            got.text,
            "gia-day-10-o: người không được xem số chủ nhà đọc được giá đáy",
          ).not.toMatch(/\d{7,}|netAmount|statedOn/);
          return;
        }
        expect(got.status).toBe(200);
        const body = JSON.parse(got.text) as { items: { netAmount: number; statedOn: string }[] };
        expect(body.items).toEqual(
          has
            ? [
                { netAmount: 4100000000, statedOn: "2026-12-12" },
                { netAmount: 4250000000, statedOn: "2026-11-21" },
                { netAmount: 4300000000, statedOn: "2026-11-02" },
              ]
            : [],
        );
      });

  it("an unknown listing answers 404, still no-store", async () => {
    const got = await floorDoor("LA", crypto.randomUUID());
    expect([got.status, got.cache]).toEqual([404, "no-store"]);
  });
});

// ---- Task 6: the floor saved with the owner call (AC-6) ----------------------------------------------------------

const NOW = new Date("2026-12-12T03:00:00.000Z");
const FLOOR = 4_100_000_000;
/** The six outcomes of row 14a, all of them a call on an Active listing may have; row DT-2 has the rest. */
type Row14a =
  "PriceLowered" | "PriceKept" | "Deposited" | "SoldHere" | "SoldElsewhere" | "NoAnswer";
/** What each outcome carries besides itself (as row 14a's tests). */
const PART: Record<Row14a, Record<string, unknown>> = {
  PriceLowered: { listPrice: 3_900_000_000 },
  PriceKept: {},
  Deposited: {},
  SoldHere: { closePrice: 3_850_000_000, closeDate: "2026-12-10" },
  SoldElsewhere: {},
  NoAnswer: {},
};

let freeUnits: string[] = [];
/** A fresh Active listing of A kept by LA on a free catalog unit; version 1. */
async function callable(): Promise<string> {
  if (freeUnits.length === 0)
    freeUnits = [...(await unitsOf(w, "S1.02")), ...(await unitsOf(w, "S1.03"))].map((u) => u.upi);
  return offer(w, freeUnits.shift()!, { listPrice: 4_500_000_000 });
}

type WithCompany = Parameters<typeof createListingsHandlers>[0]["withCompany"];

/** PATCH /api/v1/listings/{id} as `who`: status and error code. */
async function patch(who: Person, id: string, body: unknown, wc: WithCompany = withCompany) {
  const h = createListingsHandlers({ door: doorOf(w), withCompany: wc, now: () => NOW });
  const res = await h.change(
    send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie(w, who)),
    id,
  );
  const json = (await res.json()) as { error?: string };
  return { status: res.status, error: json.error ?? null };
}

const callBody = (outcome: Row14a, extra: Record<string, unknown> = {}, version = 1) => ({
  version,
  change: { field: "call", outcome, ...PART[outcome], ...extra },
});

/** The four tables for one listing: its row (without the clock columns), its events, its calls, its floors. */
async function tables(id: string) {
  const o = w.db.owner;
  const row = (
    (await o.query("select row_to_json(l) as r from listings l where id = $1", [id])).rows[0] as {
      r: Record<string, unknown>;
    }
  ).r;
  const { updated_at: _u, ...rest } = row;
  const events = (
    await o.query("select kind from listing_events where listing_id = $1 order by seq", [id])
  ).rows.map((r) => (r as { kind: string }).kind);
  const calls = (
    await o.query("select id::text, called_at from owner_calls where listing_id = $1", [id])
  ).rows as { id: string; called_at: Date }[];
  const floors = (
    await o.query(
      `select net_amount::text as net, to_char(stated_on, 'YYYY-MM-DD') as day, owner_call_id::text as call
         from owner_floor_prices where listing_id = $1`,
      [id],
    )
  ).rows as { net: string; day: string; call: string }[];
  return { row: rest, events, calls, floors };
}

/** The columns a save changed on a listing. */
const changed = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Object.keys(b)
    .filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]))
    .sort();

describe("ghi-gia-day-18-o", () => {
  for (const outcome of Object.keys(PART) as Row14a[])
    for (const floor of ["hợp lệ", "chữ không đọc được", "không có"] as const)
      it(`${outcome} · giá đáy ${floor}`, async () => {
        const id = await callable();
        const before = await tables(id);
        const extra =
          floor === "hợp lệ"
            ? { floorPrice: FLOOR }
            : floor === "không có"
              ? {}
              : { floorPrice: "4,1 tỷ" };
        const got = await patch("LA", id, callBody(outcome, extra));
        const after = await tables(id);

        if (floor === "chữ không đọc được") {
          expect([got.status, got.error]).toEqual([400, "bad-request"]);
          expect(after, "tu-choi-khong-ghi-day: còn dòng giá đáy sau khi bị từ chối").toEqual(
            before,
          );
          return;
        }
        if (floor === "hợp lệ" && outcome === "NoAnswer") {
          expect(
            [got.status, got.error],
            "ghi-gia-day-18-o: ghi giá đáy kèm Không nghe máy",
          ).toEqual([400, "floor-with-no-answer"]);
          expect(after, "ghi-gia-day-18-o: ghi giá đáy kèm Không nghe máy").toEqual(before);
          return;
        }
        expect(got.status).toBe(200);
        expect(after.calls).toHaveLength(1);
        if (floor === "không có") {
          expect(after.floors).toEqual([]);
          return;
        }
        expect(after.floors, "ghi-gia-day-18-o: ngày nói theo múi giờ của máy").toEqual([
          { net: String(FLOOR), day: vnDay(after.calls[0]!.called_at), call: after.calls[0]!.id },
        ]);
        // The same save without a floor changes the very same columns, events and version.
        const twin = await callable();
        const twinBefore = await tables(twin);
        expect((await patch("LA", twin, callBody(outcome))).status).toBe(200);
        const twinAfter = await tables(twin);
        expect(changed(before.row, after.row), "ghi-gia-day-18-o: giá đáy đổi căn").toEqual(
          changed(twinBefore.row, twinAfter.row),
        );
        expect(after.events, "ghi-gia-day-18-o: giá đáy đổi căn").toEqual(twinAfter.events);
        expect(after.row["version"], "ghi-gia-day-18-o: giá đáy đổi căn").toBe(
          twinAfter.row["version"],
        );
      });

  for (const [net, ok] of [
    [999_999, false],
    [1_000_000, true],
    [1_000_000_000_000, true],
    [1_000_000_000_001, false],
  ] as const)
    it(`biên ${net} ${ok ? "qua" : "bị từ chối"}`, async () => {
      const id = await callable();
      const got = await patch("LA", id, callBody("PriceKept", { floorPrice: net }));
      expect(got.status).toBe(ok ? 200 : 400);
      expect((await tables(id)).floors).toHaveLength(ok ? 1 : 0);
    });

  it("ngay-noi-17h-utc: a call at 16:59:59Z and one at 17:00:00Z give two different stated days", async () => {
    const id = await callable();
    const days = await asPerson(w, "LA", w.A, async (c) => {
      const out: string[] = [];
      for (const at of ["2026-12-11T16:59:59.000Z", "2026-12-11T17:00:00.000Z"]) {
        const call = await recordOwnerCall(c, id, { outcome: "PriceKept", note: null });
        await writeFloorPrice(c, {
          listingId: id,
          call: { id: call.id, calledAt: at },
          netAmount: FLOOR,
        });
        const r = await c.query(
          "select to_char(stated_on, 'YYYY-MM-DD') as d from owner_floor_prices where owner_call_id = $1",
          [call.id],
        );
        out.push((r.rows[0] as { d: string }).d);
      }
      return out;
    });
    expect(days, "ghi-gia-day-18-o: ngày nói theo múi giờ của máy").toEqual([
      "2026-12-11",
      "2026-12-12",
    ]);
  });
});

describe("tu-choi-khong-ghi-day", () => {
  const message = "tu-choi-khong-ghi-day: còn dòng giá đáy sau khi bị từ chối";

  it("409, a version that moved on: no call, no floor", async () => {
    const id = await callable();
    const before = await tables(id);
    expect((await patch("LA", id, callBody("PriceKept", { floorPrice: FLOOR }, 7))).status).toBe(
      409,
    );
    expect(await tables(id), message).toEqual(before);
  });

  it("403, a list agent who does not keep it: no call, no floor", async () => {
    const id = await callable();
    const before = await tables(id);
    expect((await patch("X", id, callBody("PriceKept", { floorPrice: FLOOR }))).status).toBe(403);
    expect(await tables(id), message).toEqual(before);
  });

  it("the floor's insert fails: the whole save rolls back", async () => {
    const id = await callable();
    const before = await tables(id);
    const failing: WithCompany = (pool, ctx, fn) =>
      withCompany(pool, ctx, (c: DbClient) =>
        fn({
          ...c,
          query: (text: string, params?: unknown[]) =>
            /owner_floor_prices/.test(text)
              ? Promise.reject(new Error("lỗi giả"))
              : c.query(text, params),
        } as DbClient),
      );
    const status = (await patch("LA", id, callBody("PriceKept", { floorPrice: FLOOR }), failing))
      .status;
    // The tables first: a save that swallows the floor's failure commits the call, and that is what this pins.
    expect(await tables(id), message).toEqual(before);
    expect(status).toBe(500);
  });

  it("doi-nguoi-giu-giua-cuoc-goi: the keeper changes mid-call — 403, nothing written, the floors hidden", async () => {
    const id = await callable();
    await patch("LA", id, callBody("PriceKept", { floorPrice: 4_200_000_000 }));
    const mid = await tables(id);
    await w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
      id,
      w.id.X,
    ]);
    const got = await patch("LA", id, callBody("PriceKept", { floorPrice: FLOOR }, 2));
    expect(got.status).toBe(403);
    const after = await tables(id);
    expect([after.calls.length, after.floors.length], message).toEqual([
      mid.calls.length,
      mid.floors.length,
    ]);
    expect((await floorDoor("LA", id)).status).toBe(403);
  });
});

describe("lan-goi-sau-thay-moi-nhat", () => {
  it("after a save with a floor, the floor door gives it first", async () => {
    const id = await callable();
    await patch("LA", id, callBody("PriceKept", { floorPrice: 4_200_000_000 }));
    await patch("LA", id, callBody("PriceKept", { floorPrice: FLOOR }, 2));
    const got = JSON.parse((await floorDoor("LA", id)).text) as { items: { netAmount: number }[] };
    expect(got.items.map((i) => i.netAmount)).toEqual([FLOOR, 4_200_000_000]);
  });
});
