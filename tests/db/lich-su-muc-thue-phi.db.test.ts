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
import { createFeeScheduleHandlers } from "@/modules/company-config/fee-schedule-http";
import { readFeeItems, saveFeeSchedule } from "@/modules/company-config/fee-store";
import type { RunAs } from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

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
    const versions = await versionsOf(w, w.B);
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

// E2 / AC-2: saving the schedule through the API keeps every version. Company A starts at the default (its «from before»
// version written by migration 023); CA saves, LA reads.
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
  // Companies made before migration 023, as on the real database: each gets its «from before» version.
  const w = await world(`lsmtp_${suffix}`, undefined, 21);
  migrate(w.db.name);
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-lsmtp", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createFeeScheduleHandlers({ door, withCompany });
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
    const slow: RunAs = (fn) =>
      withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, async (c) => {
        await c.query("select pg_sleep(0.5)");
        return fn(c);
      });
    const first = saveFeeSchedule(slow, w.id.CA, draft(240).items);
    await new Promise((r) => setTimeout(r, 150));
    const second = h.save(req("PUT", draft(260), ca));
    const [r1, r2] = await Promise.all([first, second]);
    expect(r1.ok).toBe(true);
    expect(r2.status).toBe(200);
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
    const saving = saveFeeSchedule(slow, w.id.CA, draft(320).items);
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

describe("E2: sàn tạo sau migration 023", () => {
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
