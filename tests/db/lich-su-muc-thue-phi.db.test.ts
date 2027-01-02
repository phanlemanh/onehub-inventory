// Row 19b (lich-su-muc-thue-phi) at the database, on this lane's Postgres. E7 / AC-7: migration 024 changes no đồng —
// it runs on a database migrated up to 021 that holds a changed company, a default company and a company with a renamed
// own item, with listings of every status and every fee condition; Về tay of each listing is read before (the row-19
// way: the schedule in force) and after (the version in force at price_set_at) and compared one by one.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import {
  DEFAULT_OWN_ITEM,
  defaultFeeSchedule,
  feeVersionAt,
  netToSeller,
  type FeeInclusion,
  type FeeItemValue,
  type FeeScheduleVersion,
} from "@/modules/company-config";
import { createFeeScheduleHandlers } from "@/modules/company-config/fee-schedule-http";
import { readFeeItems, readFeeSchedule, saveFeeSchedule } from "@/modules/company-config/fee-store";
import { feeVersionSeen } from "@/modules/company-config/fee-types";
import type { RunAs } from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { listingIdOf } from "@/modules/imports/server";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { createListings } from "@/modules/listings/server";

import { savingFromNow } from "./fee-seen";
import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";
import { migrate } from "./helpers";
import { keepingAll } from "./cot-cho-cua";

/** One listing as the conversion case reads it, from the table itself. */
interface DbListing {
  id: string;
  company_id: string;
  list_price: string | number | null;
  fee_inclusion: FeeInclusion | null;
}
const LISTING_ROWS = "select id, company_id, list_price, fee_inclusion from listings";
const priceOf = (r: DbListing): number | null =>
  r.list_price === null ? null : Number(r.list_price);

vi.mock("server-only", () => ({}));

// Each run of this file gets databases of its own: the grading round runs the file several times at once (E2, E3, E7,
// E9-db), and a shared name would let one run drop another's database mid-test.
const RUN = String(process.pid);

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

/** The version in force: the last one written. */
const latestId = (versions: readonly FeeScheduleVersion[]) =>
  Math.max(...versions.map((v) => v.id!));
async function versionsOf(w: World, company: string): Promise<FeeScheduleVersion[]> {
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

describe("chuyển đổi của migration 024 (E7, AC-7)", () => {
  let w: World;
  let C: string;
  const listings: Seeded[] = [];
  const before = new Map<string, number | null>();
  const beforeSchedule = new Map<string, FeeItemValue[]>();
  const beforeRows = new Map<string, Record<string, unknown>>();
  const allBefore = new Map<string, DbListing>();
  let sampleCount = 0;
  const who = new Map<string, Person>();

  beforeAll(async () => {
    w = await world(`lsmtp_chuyen_doi_${RUN}`, undefined, 21);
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
    // The sample inventory in B, as the sample company has it (tests/db/can-mau.ts).
    const seeded = (await seedSampleInventory(o, w.B)).count;
    // Before: the row-19 way — the schedule in force, read through the product's own door.
    for (const company of [w.A, w.B, C]) {
      const view = await asPerson(w, who.get(company)!, company, (c) =>
        readFeeItems((fn) => fn(c)),
      );
      beforeSchedule.set(
        company,
        view.map((i) => ({
          code: i.code,
          kind: i.kind,
          rateBasisPoints: i.rateBasisPoints,
          included: i.included,
        })),
      );
    }
    // Every row of the table, the sample company's listings included (the matrix «mọi tin của bộ mẫu + bảng ca»):
    // read back from the database, not from the array this test inserted.
    for (const r of (await o.query<DbListing>(LISTING_ROWS)).rows) {
      allBefore.set(r.id, r);
      before.set(r.id, netToSeller(priceOf(r), r.fee_inclusion, beforeSchedule.get(r.company_id)!));
    }
    // The sample's rows of the table (its current listings and the rest it loads), counted from the table itself.
    sampleCount = allBefore.size - listings.length;
    expect(
      sampleCount,
      "chuyen-doi-ve-tay-bang: bộ mẫu nạp đủ tin hiện hành",
    ).toBeGreaterThanOrEqual(seeded);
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

  it("chuyen-doi-ve-tay-bang: Về tay của từng tin sau migration bằng trước migration", async () => {
    const after = new Map(
      (
        await w.db.owner.query<{ id: string; price_set_at: Date | null }>(
          "select id, price_set_at from listings",
        )
      ).rows.map((r) => [r.id, r.price_set_at]),
    );
    const versions = new Map<string, FeeScheduleVersion[]>();
    for (const company of [w.A, w.B, C]) versions.set(company, await versionsOf(w, company));
    const rows = (await w.db.owner.query<DbListing>(LISTING_ROWS)).rows;
    // The same listings before and after: none lost, none added by the migration.
    expect(rows.map((r) => r.id).sort(), "chuyen-doi-ve-tay-bang: cùng tập tin").toEqual(
      [...allBefore.keys()].sort(),
    );
    let compared = 0;
    for (const r of rows) {
      const v = feeVersionAt(versions.get(r.company_id)!, after.get(r.id) ?? null);
      expect(
        netToSeller(priceOf(r), r.fee_inclusion, v.items),
        `chuyen-doi-ve-tay-bang: ${r.id}`,
      ).toBe(before.get(r.id));
      compared += 1;
    }
    expect(sampleCount, "chuyen-doi-ve-tay-bang: bộ mẫu có tin").toBeGreaterThan(0);
    expect(compared).toBe(STATUSES.length * CONDITIONS.length * 3 + sampleCount);
    console.log(
      `chuyen-doi-ve-tay-bang: ${compared} tin so từng tin (${sampleCount} của bộ mẫu + ${compared - sampleCount} của bảng ca), bằng nhau`,
    );
  });

  it("chuyen-doi-tu-truoc: mọi sàn có đúng một mức «từ trước» bằng trọn mức đang áp", async () => {
    for (const company of [w.A, w.B, C]) {
      const versions = await versionsOf(w, company);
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
    const c = (await versionsOf(w, C))[0]!;
    expect(c.items.find((i) => i.code === "hoahong")?.name).toBe("[Hoa hồng]");
    expect(c.items.some((i) => i.code === "brokerage")).toBe(false);
  });

  it("chuyen-doi-luc-dat-gia: price_set_at bằng updated_at cũ; updated_at và mọi cột khác không đổi, ở mọi trạng thái", async () => {
    const rows = (
      await w.db.owner.query<{ row: Record<string, unknown> }>(
        "select to_jsonb(l) as row from listings l",
      )
    ).rows;
    expect(rows).toHaveLength(allBefore.size);
    for (const { row } of rows) {
      const id = String(row["id"]);
      const old = beforeRows.get(id)!;
      expect(row["price_set_at"], `chuyen-doi-luc-dat-gia: ${id}`).toBe(old["updated_at"]);
      const rest = { ...row };
      delete rest["price_set_at"];
      // Migration 044 (row 18b) adds the two marks of a removed listing, empty on every row that was there before.
      // Only these two are named: any other new column still turns this case red.
      for (const mark of ["removed_at", "removed_by"]) {
        expect(rest[mark], `chuyen-doi-luc-dat-gia: ${id} có dấu ${mark}`).toBeNull();
        delete rest[mark];
      }
      // Migration 059 (row DT-8) adds the eight land and road values of a listing and their sources, empty on every
      // row that was there before. Named the same way: any other new column still turns this case red.
      for (const land of [
        "lot_size_area",
        "building_area_total",
        "lot_width",
        "lot_depth",
        "lot_shape",
        "road_frontage_type",
        "road_width",
        "open_sides",
      ]) {
        for (const column of [land, `${land}_source`]) {
          expect(rest[column], `chuyen-doi-luc-dat-gia: ${id} có cột ${column}`).toBeNull();
          delete rest[column];
        }
      }
      // Migration 066 (row NT-D) adds a listing's own number of stories and its source, empty on every row that was there
      // before. Named the same way: any other new column still turns this case red.
      for (const column of ["stories", "stories_source"]) {
        expect(rest[column], `chuyen-doi-luc-dat-gia: ${id} có cột ${column}`).toBeNull();
        delete rest[column];
      }
      expect(rest, `chuyen-doi-luc-dat-gia: ${id} đổi cột khác`).toEqual(old);
    }
  });

  // The core's default really changes here: Phí môi giới of the default goes from 1% to 3% for the length of the case.
  // A company with a version keeps its Về tay; a company with none (the control) follows the new default.
  it("chuyen-doi-hang-doi: đổi hằng mặc định của lõi sau migration không đổi Về tay của sàn mặc định", async () => {
    const versions = await versionsOf(w, w.B);
    const brokerage = DEFAULT_OWN_ITEM as { rateBasisPoints: number };
    const was = brokerage.rateBasisPoints;
    const after = new Map(
      (
        await w.db.owner.query<{ id: string; price_set_at: Date | null }>(
          "select id, price_set_at from listings where company_id = $1",
          [w.B],
        )
      ).rows.map((r) => [r.id, r.price_set_at]),
    );
    brokerage.rateBasisPoints = 300;
    try {
      expect(defaultFeeSchedule().find((i) => i.code === "brokerage")?.rateBasisPoints).toBe(300);
      let changedForControl = 0;
      for (const l of listings.filter((x) => x.company === w.B)) {
        const at = after.get(l.id) ?? null;
        expect(
          netToSeller(l.price, l.inclusion, feeVersionAt(versions, at).items),
          `chuyen-doi-hang-doi: ${l.id}`,
        ).toBe(before.get(l.id));
        const control = netToSeller(l.price, l.inclusion, feeVersionAt([], at).items);
        if (control !== before.get(l.id)) changedForControl += 1;
      }
      // Control: without a version the same listings would have moved with the new default (Bao phí with a price).
      expect(changedForControl, "chuyen-doi-hang-doi: doi chung").toBeGreaterThan(0);
    } finally {
      brokerage.rateBasisPoints = was;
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

// E2 / AC-2: saving the schedule through the API keeps every version. Company A starts at the default (its «from before»
// version written by migration 024); CA saves, LA reads.
const ORIGIN = "http://127.0.0.1:3485";
const FEES = `${ORIGIN}/api/v1/company/fee-schedule`;
function req(method: string, body?: unknown, cookie?: string): Request {
  return new Request(FEES, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function apiWorld(suffix: string) {
  // Companies made before migration 024, as on the real database: each gets its «from before» version.
  const w = await world(`lsmtp_${suffix}_${RUN}`, undefined, 21);
  migrate(w.db.name);
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-lsmtp", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = savingFromNow(createFeeScheduleHandlers({ door, withCompany }));
  const post = (url: string, method: string, body: unknown, c?: string) =>
    new Request(url, {
      method,
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  const cookie = async (who: Person, company = w.A): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(post(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const mail = [...code.sent].reverse().find((m) => m.email === email);
    const otp = mail?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      post(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        post(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    return c;
  };
  return { w, h, cookie };
}

const LAW_ON = [
  { code: "pit", rateBasisPoints: 200, included: true },
  { code: "registration", rateBasisPoints: 50, included: true },
];
const draft = (brokerage: number, name?: string) => ({
  items: [
    ...LAW_ON,
    { code: "brokerage", rateBasisPoints: brokerage, included: true, ...(name ? { name } : {}) },
  ],
});
interface VersionJson {
  id: number;
  validFrom: string | null;
  items: FeeItemValue[];
  changedByName: string | null;
}
const versionsJson = async (res: Response): Promise<VersionJson[]> =>
  ((await res.json()) as { versions: VersionJson[] }).versions;
const brokerageOf = (v: VersionJson) =>
  v.items.find((i) => i.code === "brokerage")?.rateBasisPoints;

describe("E2, AC-2: Lưu mức giữ mức cũ", () => {
  let api: Awaited<ReturnType<typeof apiWorld>>;
  beforeAll(async () => {
    api = await apiWorld("luu");
    await api.w.db.owner.query(
      "update company_members set name = '[Tên] CA' where company_id = $1 and user_id = $2",
      [api.w.A, api.w.id.CA],
    );
  }, 120_000);
  afterAll(async () => {
    if (api) await dropWorld(api.w);
  });
  const read = async (cookie: string) =>
    versionsJson(await api.h.read(req("GET", undefined, cookie)));

  it("luu-6-lan: hai mức sau lần đầu, ba sau lần hai; không đổi và gửi sai không thêm; đổi tên thêm một; mức cũ không sửa, không xoá được", async () => {
    const { w, h, cookie } = api;
    const ca = await cookie("CA");
    // 1. Lần đầu: «từ trước» (mặc định) và mức mới (môi giới 2%) mang người và lúc.
    expect((await h.save(req("PUT", draft(200), ca))).status).toBe(200);
    let v = await read(ca);
    expect(v.map(brokerageOf), "luu-6-lan: lan-dau 2 mức").toEqual([200, 100]);
    expect(v[1]!.validFrom).toBeNull();
    expect(v[1]!.items).toEqual(defaultFeeSchedule());
    expect(v[0]!.changedByName).toBe("[Tên] CA");
    expect(Date.parse(v[0]!.validFrom!)).toBeGreaterThan(Date.now() - 60_000);
    // 2. Lần hai: ba mức, hai mức trước so trọn danh sách khoản bằng bản chụp trước.
    const snapshot = JSON.parse(JSON.stringify(v)) as VersionJson[];
    expect((await h.save(req("PUT", draft(100), ca))).status).toBe(200);
    v = await read(ca);
    expect(v.map(brokerageOf), "luu-6-lan: lan-hai 3 mức").toEqual([100, 200, 100]);
    expect(v.slice(1), "luu-6-lan: muc-cu-giu-nguyen").toEqual(snapshot);
    // 3. Lưu không đổi gì; 4. gửi sai (400).
    expect((await h.save(req("PUT", draft(100), ca))).status).toBe(200);
    expect((await read(ca)).length, "luu-6-lan: khong-doi").toBe(3);
    expect((await h.save(req("PUT", draft(600), ca))).status).toBe(400);
    expect((await read(ca)).length, "luu-6-lan: gui-sai").toBe(3);
    // 5. Vai ứng dụng gọi thẳng: sửa và xoá một mức bị từ chối; các mức cũ vẫn nguyên.
    const before5 = await read(ca);
    for (const sql of [
      "update company_fee_schedule_versions set items = '[]'::jsonb",
      "delete from company_fee_schedule_versions",
    ]) {
      await asPerson(w, "CA", w.A, (c) => c.query(sql)).catch(() => undefined);
    }
    expect(await read(ca), "luu-6-lan: muc-cu-giu-nguyen").toEqual(before5);
    for (const sql of [
      "update company_fee_schedule_versions set items = '[]'::jsonb",
      "delete from company_fee_schedule_versions",
    ]) {
      await expect(
        asPerson(w, "CA", w.A, (c) => c.query(sql)),
        `luu-6-lan: ${sql}`,
      ).rejects.toThrow(/permission denied/);
    }
    // 6. Đổi tên khoản riêng: thêm một mức mang tên mới.
    expect((await h.save(req("PUT", draft(100, "[Hoa hồng]"), ca))).status).toBe(200);
    v = await read(ca);
    expect(v, "luu-6-lan: doi-ten").toHaveLength(4);
    expect(v[0]!.items.find((i) => i.code === "brokerage")?.name).toBe("[Hoa hồng]");
  });

  it("vai đọc thấy các mức, chỉ Quản trị sàn thêm được, kể cả gọi thẳng dưới vai ứng dụng", async () => {
    const { w, h, cookie } = api;
    const la = await cookie("LA");
    expect((await read(la)).length).toBeGreaterThan(1);
    expect((await h.save(req("PUT", draft(300), la))).status).toBe(403);
    await expect(
      asPerson(w, "LA", w.A, (c) =>
        c.query(
          `insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name)
           values ($1, '[{"code":"pit"}]', $2, '[Tên]')`,
          [w.A, w.id.LA],
        ),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  // The first save opens its transaction, then waits (pg_sleep) before taking the company's lock; the second starts
  // later and writes first. Start times taken after the lock follow the order of writing; taken at the start of the
  // transaction (now()) they would not.
  it("luu-song-song: lúc bắt đầu tăng theo thứ tự ghi, mức mới nhất bằng trọn mức đang áp", async () => {
    const { w, h, cookie } = api;
    const ca = await cookie("CA");
    // This save opens its transaction first and writes last. What it saw is read after the other save is done, still in
    // that transaction: read in a new one, the start times would no longer be measured.
    const late = await withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, async (c) => {
      const within: RunAs = (fn) => fn(c);
      await c.query("select now()");
      expect((await h.save(req("PUT", draft(260), ca))).status).toBe(200);
      const seen = feeVersionSeen(await readFeeSchedule(within));
      return saveFeeSchedule(within, w.id.CA, draft(240).items, seen);
    });
    expect(late.ok).toBe(true);
    const rows = (
      await w.db.owner.query<{ id: string; valid_from: Date; items: FeeItemValue[] }>(
        "select id, valid_from, items from company_fee_schedule_versions where company_id = $1 and valid_from is not null order by id",
        [w.A],
      )
    ).rows;
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i]!.valid_from.getTime(), "luu-song-song: thu-tu").toBeGreaterThan(
        rows[i - 1]!.valid_from.getTime(),
      );
    }
    const last = rows[rows.length - 1]!;
    expect(last.items.find((i) => i.code === "brokerage")?.rateBasisPoints).toBe(240);
    const now = (await (await h.read(req("GET", undefined, ca))).json()) as {
      items: { code: string; rateBasisPoints: number; included: boolean }[];
    };
    expect(
      last.items.map((i) => [i.code, i.rateBasisPoints, i.included]),
      "luu-song-song: muc-moi-nhat",
    ).toEqual(now.items.map((i) => [i.code, i.rateBasisPoints, i.included]));
    // Two saves made from one version: only one goes in.
    const before = await versionsOf(w, w.A);
    const seenVersion = latestId(before);
    const both = await Promise.all(
      [270, 280].map((rate) => h.save(req("PUT", { ...draft(rate), seenVersion }, ca))),
    );
    expect(both.map((r) => r.status).sort(), "luu-song-song: chi-mot").toEqual([200, 409]);
    expect((await versionsOf(w, w.A)).length, "luu-song-song: chi-mot").toBe(before.length + 1);
  });

  // Declared behaviour (design «Giờ và thứ tự»): a price written while a save is open but has not written its version
  // yet is set before the new version starts, so it stays under the old one.
  it("dua-gia-va-luu: giá ghi giữa lần Lưu chưa commit thuộc mức cũ", async () => {
    const { w } = api;
    const id = "00000000-0000-4000-8000-0000000000aa";
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price, fee_inclusion) values ($1, $2, 'Active', 3000000000, 'Included')",
      [id, w.A],
    );
    const oldVersions = await versionsOf(w, w.A);
    const slow: RunAs = (fn) =>
      withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, async (c) => {
        await c.query("select pg_sleep(0.5)");
        return fn(c);
      });
    const seen = latestId(oldVersions);
    const saving = saveFeeSchedule(slow, w.id.CA, draft(320).items, seen);
    await new Promise((r) => setTimeout(r, 150));
    await w.db.owner.query("update listings set list_price = 3100000000 where id = $1", [id]);
    expect((await saving).ok).toBe(true);
    const at = (
      await w.db.owner.query<{ price_set_at: Date }>(
        "select price_set_at from listings where id = $1",
        [id],
      )
    ).rows[0]!.price_set_at;
    const all = await versionsOf(w, w.A);
    expect(all.length).toBe(oldVersions.length + 1);
    expect(feeVersionAt(all, at).id, "dua-gia-va-luu: muc-cu").toBe(
      feeVersionAt(oldVersions, at).id,
    );
  });
});

describe("E2: sàn tạo sau migration 024", () => {
  let api: Awaited<ReturnType<typeof apiWorld>>;
  beforeAll(async () => {
    api = await apiWorld("san_moi");
    await api.w.db.owner.query("delete from company_fee_schedule_versions where company_id = $1", [
      api.w.A,
    ]);
  }, 120_000);
  afterAll(async () => {
    if (api) await dropWorld(api.w);
  });

  it("san-moi: lần Lưu đầu ghi mức trước đó rồi mức mới; giá đặt trước lần Lưu giữ Về tay", async () => {
    const { w, h, cookie } = api;
    const ca = await cookie("CA");
    const id = "00000000-0000-4000-8000-0000000000bb";
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price, fee_inclusion) values ($1, $2, 'Active', 3000000000, 'Included')",
      [id, w.A],
    );
    expect((await h.save(req("PUT", draft(200), ca))).status).toBe(200);
    const v = await versionsOf(w, w.A);
    expect(v).toHaveLength(2);
    const at = (
      await w.db.owner.query<{ price_set_at: Date }>(
        "select price_set_at from listings where id = $1",
        [id],
      )
    ).rows[0]!.price_set_at;
    expect(
      netToSeller(3_000_000_000, "Included", feeVersionAt(v, at).items),
      "san-moi: ve-tay-giu",
    ).toBe(2_895_000_000);
  });
});

// AC-1 at the database: every write path of a listing, through the product's real door, either sets price_set_at to
// the database time of that write (the price or the fee condition changed, or the listing is new) or keeps it exactly.
const listingWorlds: World[] = [];
afterEach(async () => {
  for (const w of listingWorlds.splice(0)) await dropWorld(w);
});

/** A world with every migration and the sample catalog, signed in through the real code door of identity. */
async function listingWorld(suffix: string) {
  const w = await world(`lsmtp_${suffix}_${RUN}`);
  listingWorlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-lua-ghi", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const listings = createListingsHandlers({ door, withCompany });
  const imports = keepingAll(createImportsHandlers({ door, withCompany }));
  const adds = createAddListingHandlers({ door, withCompany });
  const send = (url: string, method: string, body: unknown, c?: string) =>
    new Request(url, {
      method,
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  const cookies = new Map<Person, string>();
  const cookie = async (who: Person): Promise<string> => {
    const have = cookies.get(who);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(send(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...code.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      send(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== w.A) {
      const chosen = await auth.chooseCompany(
        send(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, c),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    cookies.set(who, c);
    return c;
  };
  /** PATCH /api/v1/listings/[id] with the body the screens send: the version edited and one change. */
  const patch = async (who: Person, id: string, change: unknown) => {
    const version = (
      await w.db.owner.query<{ version: number }>("select version from listings where id = $1", [
        id,
      ])
    ).rows[0]!.version;
    const res = await listings.change(
      send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", { version, change }, await cookie(who)),
      id,
    );
    expect(res.status, `PATCH ${JSON.stringify(change)}`).toBe(200);
  };
  /** POST /api/v1/listings: the hand-made add of row 12, with the body its form sends. Returns the new listing's id. */
  const add = async (who: Person, body: unknown): Promise<string> => {
    const res = await adds.add(send(`${ORIGIN}/api/v1/listings`, "POST", body, await cookie(who)));
    expect(res.status, `POST /api/v1/listings ${JSON.stringify(body)}`).toBe(201);
    return ((await res.json()) as { id: string }).id;
  };
  /** One import through the real door of row 11: preview, open, then one batch when the preview lets it apply. */
  const importFile = async (who: Person, headers: string[], rows: string[][], choices: unknown) => {
    const run = async (path: string, body: unknown, id?: string) => {
      const r = send(`${ORIGIN}/api/v1/imports${path}`, "POST", body, await cookie(who));
      const res =
        path === "/preview"
          ? await imports.preview(r)
          : path === ""
            ? await imports.open(r)
            : await imports.batch(r, id!);
      return { status: res.status, body: (await res.json()) as Record<string, unknown> };
    };
    const preview = await run("/preview", { headers, rows, choices });
    expect(preview.status).toBe(200);
    const p = preview.body as { counts: Record<string, number>; createCount: number };
    const open = await run("", {
      headers,
      rows,
      choices,
      fileName: "bang-hang.xlsx",
      sheetName: "Sheet1",
      expected: { ...p.counts, createCount: p.createCount },
    });
    if (open.status !== 201) return { preview: p, open: open.status, id: null };
    const id = (open.body as { id: string }).id;
    const batch = await run(
      `/${id}/batches`,
      { headers, rows, choices, batchNo: 0, rowOffset: 0, last: true },
      id,
    );
    expect(batch.status).toBe(200);
    return { preview: p, open: open.status, id, created: batch.body["created"] };
  };
  /** The database clock, in microseconds. */
  const clock = async () =>
    BigInt(
      (
        await w.db.owner.query<{ t: string }>(
          "select (extract(epoch from clock_timestamp()) * 1000000)::bigint::text as t",
        )
      ).rows[0]!.t,
    );
  /** A listing's price_set_at in microseconds (null when the listing or the value is absent). */
  const stamp = async (id: string): Promise<bigint | null> => {
    const r = await w.db.owner.query<{ t: string | null }>(
      "select (extract(epoch from price_set_at) * 1000000)::bigint::text as t from listings where id = $1",
      [id],
    );
    const t = r.rows[0]?.t;
    return t === undefined || t === null ? null : BigInt(t);
  };
  return { w, patch, add, importFile, clock, stamp };
}

describe("lối ghi giữ hay đặt lúc đặt giá (AC-1)", () => {
  it("lua-ghi-10-o: six write paths set price_set_at to the time of the write, four keep it exactly", async () => {
    const { w, patch, importFile, clock, stamp } = await listingWorld("lua_ghi");
    let count = 0;
    /** Runs one write; the stamp afterwards must be new and lie within the database clock around the write. */
    const sets = async (
      key: string,
      id: string | (() => string),
      write: () => Promise<unknown>,
    ) => {
      const before = typeof id === "string" ? await stamp(id) : null;
      const t0 = await clock();
      await write();
      const t1 = await clock();
      const after = await stamp(typeof id === "string" ? id : id());
      expect(
        after !== null && after !== before && after >= t0 && after <= t1,
        `lua-ghi-10-o: ${key}`,
      ).toBe(true);
      count += 1;
    };
    /** Runs one write; the stamp must stay the same value (IS NOT DISTINCT FROM: empty equals empty). */
    const keeps = async (key: string, id: string, write: () => Promise<unknown>) => {
      const before = await stamp(id);
      await write();
      expect(await stamp(id), `lua-ghi-10-o: ${key}`).toBe(before);
      count += 1;
    };

    // Three catalog units by their original code: two for the import, one for the create door.
    const units = (
      await w.db.owner.query<{ code: string; upi: string }>(
        `select a.value as code, u.upi
           from catalog_aliases a join catalog_units u on u.unit_key = a.object_key
          where a.kind = 'ma_goc' order by a.value limit 2`,
      )
    ).rows;
    // «Giá BP» is Giá chào with the fee condition Bao phí (Included); the pending unit's row has no price.
    const headers = ["Mã căn", "Block", "Giá BP"];
    const rows = [
      [units[0]!.code, "[MAU] Toà", "3500000000"],
      ["SA5-99.99", "Sapphire 9", ""],
    ];
    const choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { standard: "Unit.buildingName" } } },
      units: { "sa5-99.99": { pending: true } },
    };

    // 5. nhap-tep-moi: a new listing created by the import door.
    let runId = "";
    await sets(
      "nhap-tep-moi",
      () => listingIdOf(runId, 0),
      async () => {
        const r = await importFile("LA", headers, rows, choices);
        expect(r.created).toBe(2);
        runId = r.id!;
      },
    );
    const priced = listingIdOf(runId, 0);
    const empty = listingIdOf(runId, 1);
    expect(
      (
        await w.db.owner.query(
          "select list_price::text, fee_inclusion from listings where id = $1",
          [priced],
        )
      ).rows[0],
    ).toEqual({ list_price: "3500000000", fee_inclusion: "Included" });

    // 4. tao-tin: the create door of listings (createListings), the server door the import uses — there is no
    // hand-made create screen or HTTP route yet (row 12). Run as the list agent, in that agent's import.
    const created = crypto.randomUUID();
    const other = (
      await w.db.owner.query<{ upi: string }>(
        `select upi from catalog_units where upi <> $1 order by upi limit 1`,
        [units[0]!.upi],
      )
    ).rows[0]!.upi;
    await sets(
      "tao-tin",
      () => created,
      () =>
        withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
          createListings(c, w.A, runId, [
            {
              id: created,
              unit: { upi: other },
              listAgentUserId: w.id.LA,
              listAgentFullName: "[Tên] LA",
              standardStatus: "Incomplete",
              listPrice: 2_800_000_000,
              feeInclusion: "Included",
              furnished: null,
              occupantType: null,
              withdrawnReason: null,
              legalStatus: null,
              financing: null,
              customFields: {},
              lastConfirmedAt: null,
            },
          ]),
        ),
    );

    // 1. gia-tren-o: the grid cell's edit of Giá chào (use-listing-cell-edit: { field: "listPrice" }).
    await sets("gia-tren-o", priced, () =>
      patch("LA", priced, { field: "listPrice", listPrice: 3_600_000_000 }),
    );
    // 2. gia-trang-chi-tiet: the record page's «Lưu» in edit sends the price, the unit attributes and the details as one
    // { field: "record" } change (VP10-4, listing-record-edit.tsx changeOf) — its own door, not the grid cell's.
    await sets("gia-trang-chi-tiet", priced, () =>
      patch("LA", priced, {
        field: "record",
        listPrice: 3_500_000_000,
        unitAttributes: { livingArea: 70 },
      }),
    );
    // 3. dieu-kien-phi: Bao phí → Không bao phí.
    await sets("dieu-kien-phi", priced, () =>
      patch("LA", priced, { field: "feeInclusion", feeInclusion: "Excluded" }),
    );
    // 6. rong-thanh-co-gia: the pending unit's listing had no price and gets one.
    expect(
      (await w.db.owner.query("select list_price from listings where id = $1", [empty])).rows[0],
    ).toEqual({ list_price: null });
    await sets("rong-thanh-co-gia", empty, () =>
      patch("LA", empty, { field: "listPrice", listPrice: 950_000_000 }),
    );

    // 7. nhap-lai: the same file again, same Giá chào. Its unit is already listed, so the import door writes nothing on
    // the listing (it has no upsert: a listed row is only marked «already-listed»). This lane never reaches the trigger:
    // it proves the door reads the row and leaves it alone (fate «listed», the row's xmin unchanged). The trigger's own
    // hold, on a write that sends price_set_at along without a new price, is the case gui-kem-cot.
    const xmin = async (id: string) =>
      (
        await w.db.owner.query<{ x: string }>(
          "select xmin::text as x from listings where id = $1",
          [id],
        )
      ).rows[0]!.x;
    const xminBefore = await xmin(priced);
    await keeps("nhap-lai", priced, async () => {
      const r = await importFile("LA", headers, rows, choices);
      const seen = r.preview as unknown as { createCount: number; rows: { fate: string }[] };
      expect(seen.createCount, "lua-ghi-10-o: nhap-lai không tạo tin").toBe(0);
      expect(
        seen.rows.some((x) => x.fate === "listed"),
        "lua-ghi-10-o: nhap-lai — cửa nhập thấy tin đã có",
      ).toBe(true);
      expect(r.id).toBeNull();
    });
    expect(await xmin(priced), "lua-ghi-10-o: nhap-lai không ghi lên dòng").toBe(xminBefore);
    // 8. dien-tich: the listing's own Diện tích.
    await keeps("dien-tich", priced, () =>
      patch("LA", priced, { field: "unitAttributes", livingArea: 72.5 }),
    );
    // 9. trang-thai: Incomplete → Hold.
    await keeps("trang-thai", priced, () =>
      patch("LA", priced, { field: "standardStatus", standardStatus: "Hold" }),
    );
    // 10. xac-nhan: confirmed with the owner at the same price — the API has no confirm-only change; every change
    // stamps last_confirmed_at, and the price sent again unchanged is the confirmation that touches Giá chào.
    const confirmedBefore = (
      await w.db.owner.query<{ t: Date }>(
        "select last_confirmed_at as t from listings where id = $1",
        [priced],
      )
    ).rows[0]!.t;
    await keeps("xac-nhan", priced, () =>
      patch("LA", priced, { field: "listPrice", listPrice: 3_500_000_000 }),
    );
    const confirmedAfter = (
      await w.db.owner.query<{ t: Date }>(
        "select last_confirmed_at as t from listings where id = $1",
        [priced],
      )
    ).rows[0]!.t;
    expect(confirmedAfter.getTime()).toBeGreaterThan(confirmedBefore.getTime());

    expect(count).toBe(10);
    console.log("lua-ghi-10-o: 10 lối (nhap-lai: cửa nhập không ghi lên dòng)");
  }, 120_000);

  // Row 12's join (tests/them-can-canh-noi.test.ts, them-can A7): the hand-made add, POST /api/v1/listings, is a create
  // like tao-tin, so it sets price_set_at to the database time of the write — with a price, and without one, since
  // AC-3 counts «tạo tin» among the paths that set it and the trigger stamps every insert.
  it("lua-ghi-tao-tin-tay: the hand-made add sets price_set_at to the time of the write, with or without a price", async () => {
    const { w, add, clock, stamp } = await listingWorld("tao_tay");
    const units = (
      await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi limit 2")
    ).rows;
    const ids: Record<string, string> = {};
    for (const [key, body] of [
      ["co-gia", { unit: { upi: units[0]!.upi }, listPrice: "2,9 tỷ" }],
      ["khong-gia", { unit: { upi: units[1]!.upi } }],
    ] as const) {
      const t0 = await clock();
      const id = await add("LA", body);
      const t1 = await clock();
      const after = await stamp(id);
      expect(after !== null && after >= t0 && after <= t1, `lua-ghi-tao-tin-tay: ${key}`).toBe(
        true,
      );
      ids[key] = id;
    }
    const prices = (
      await w.db.owner.query<{ id: string; p: string | null }>(
        "select id::text, list_price::text as p from listings where id = any($1::uuid[])",
        [Object.values(ids)],
      )
    ).rows;
    expect(Object.fromEntries(prices.map((r) => [r.id, r.p]))).toEqual({
      [ids["co-gia"]!]: "2900000000",
      [ids["khong-gia"]!]: null,
    });
  }, 120_000);
});

// E9-db / AC-9: the four roles of A, reading and adding a version, at the API and under the API role directly — 16 cells.
describe("E9-db, AC-9: quyền theo vai", () => {
  let api: Awaited<ReturnType<typeof apiWorld>>;
  beforeAll(async () => {
    api = await apiWorld("vai");
  }, 120_000);
  afterAll(async () => {
    if (api) await dropWorld(api.w);
  });

  it("vai-16-o: bốn vai đọc được các mức; chỉ Quản trị sàn thêm mức, ở API và dưới vai ứng dụng", async () => {
    const { w, h, cookie } = api;
    const roles = [
      ["LA", "ListAgent"],
      ["BA", "BuyerAgent"],
      ["TL", "TeamLead"],
      ["CA", "CompanyAdmin"],
    ] as const;
    let cells = 0;
    for (const [who, role] of roles) {
      const c = await cookie(who);
      const read = await h.read(req("GET", undefined, c));
      expect(read.status, `vai-16-o: ${role} đọc API`).toBe(200);
      expect((await versionsJson(read)).length, `vai-16-o: ${role} đọc API`).toBeGreaterThan(0);
      cells += 1;
      const rows = await asPerson(w, who, w.A, (cl) =>
        cl.query("select count(*)::int as n from company_fee_schedule_versions"),
      );
      expect(
        (rows.rows[0] as { n: number }).n,
        `vai-16-o: ${role} đọc cơ sở dữ liệu`,
      ).toBeGreaterThan(0);
      cells += 1;
      const save = await h.save(req("PUT", draft(who === "CA" ? 170 : 180), c));
      expect(save.status, `vai-16-o: ${role} thêm API`).toBe(who === "CA" ? 200 : 403);
      cells += 1;
      const insert = asPerson(w, who, w.A, (cl) =>
        cl.query(
          `insert into company_fee_schedule_versions (company_id, items, changed_by, changed_by_name)
           values ($1, '[{"code":"pit"}]', $2, '[Tên]')`,
          [w.A, w.id[who]],
        ),
      );
      if (who === "CA") await expect(insert, `vai-16-o: ${role} thêm thẳng`).resolves.toBeDefined();
      else
        await expect(insert, `vai-16-o: ${role} thêm thẳng`).rejects.toThrow(/row-level security/);
      cells += 1;
    }
    expect(cells).toBe(16);
    console.log(`vai-16-o: ${cells} ô`);
  });
});

// The trigger's «keep the old value» branch: no write path sends price_set_at today (the import has no upsert — row 11
// skips a unit already listed), so the only writer that could is a statement naming the column. Under the API role, a
// write that sends an earlier price_set_at without changing the price keeps the old value.
describe("E3: lối ghi gửi kèm lúc đặt giá", () => {
  let api: Awaited<ReturnType<typeof apiWorld>>;
  beforeAll(async () => {
    api = await apiWorld("gui_kem");
  }, 120_000);
  afterAll(async () => {
    if (api) await dropWorld(api.w);
  });

  it("gui-kem-cot: gửi kèm price_set_at mà không đổi giá thì giữ nguyên", async () => {
    const { w } = api;
    const id = "00000000-0000-4000-8000-0000000000cc";
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price, fee_inclusion) values ($1, $2, 'Active', 3000000000, 'Included')",
      [id, w.A],
    );
    const at = async () =>
      (
        await w.db.owner.query<{ p: Date }>(
          "select price_set_at as p from listings where id = $1",
          [id],
        )
      ).rows[0]!.p.getTime();
    const before = await at();
    // The list agent may update listings company-wide (updateListing); the statement must touch the row.
    const r = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      c.query(
        "update listings set price_set_at = '2020-01-01T00:00:00Z', list_price = list_price where id = $1",
        [id],
      ),
    );
    expect(r.rowCount, "lua-ghi-10-o: gui-kem-cot chạm đúng một tin").toBe(1);
    expect(await at(), "lua-ghi-10-o: gui-kem-cot").toBe(before);
  });
});
