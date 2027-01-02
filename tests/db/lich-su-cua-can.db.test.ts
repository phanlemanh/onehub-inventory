// Row 3c (lich-su-cua-can), evals E1, E1b and E2–E6 in the database: the history table `listing_events` (migration 030) keeps
// to its company, takes an event only under the person's own id, is never changed or deleted — not even by the owner of
// the table — and an event leaves only with its listing. Through the identity module's door, withCompany, under the API
// role, on this lane's Postgres. Company A holds LA, BA, TL, CA; B holds X and Y (CompanyAdmin).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { afterEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany, type DbClient, type DbPool } from "@/modules/identity/with-company";
import { NO_CHOICES, valueKey } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { listingIdOf } from "@/modules/imports/server";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers, type ListingsDeps } from "@/modules/listings/listings-http";
import { createEventsHandlers, HISTORY_LIMIT } from "@/modules/listings/server";
import { setFileValues } from "@/modules/listings/server";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

// The catalog's server door is imported by the handlers; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ROOT = join(__dirname, "..", "..");
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const code = (err: unknown) => (err as { code?: string }).code;

/** One listing in each company and one event on A's, written by the owner. */
async function eventWorld(suffix: string, breakSql?: string) {
  const w = await world(`lich_su_${suffix}_${process.pid}`);
  worlds.push(w);
  const listing = async (company: string) => {
    const id = crypto.randomUUID();
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
      [id, company],
    );
    return id;
  };
  const a = await listing(w.A);
  const b = await listing(w.B);
  await w.db.owner.query(
    `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
     values ($1, $2, 'Created', $3, '{ListAgent}')`,
    [w.A, a, w.id.LA],
  );
  if (breakSql) await w.db.owner.query(breakSql);
  return { w, a, b };
}

type Cell = { cell: string; fails: string | null };

/** Run `write` as `who` in `company`; how many rows it touched, or the refusal's error code. */
async function attempt(
  w: World,
  who: Person,
  company: string,
  sql: string,
  values: unknown[],
): Promise<number | string> {
  return asPerson(w, who, company, async (c) => {
    try {
      return (await c.query(sql, values)).rowCount ?? 0;
    } catch (err) {
      return code(err) ?? "?";
    }
  });
}

async function owner(w: World, sql: string, values: unknown[] = []): Promise<number | string> {
  try {
    return (await w.db.owner.query(sql, values)).rowCount ?? 0;
  } catch (err) {
    return (err as Error).message.includes("listing_events_append_only")
      ? "append-only"
      : String(err);
  }
}

const INSERT = `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
                values ($1, $2, 'PriceChanged', $3, '{ListAgent}')`;

/** The twelve cells of AC-1: 2 companies × read, add, change, remove; another's id; the owner; the cascade. */
async function cells(w: World, a: string, b: string): Promise<Cell[]> {
  const out: Cell[] = [];
  const cell = (name: string, ok: boolean, why: string) =>
    out.push({ cell: name, fails: ok ? null : `cach-ly-12-o: ${why}` });
  const readA = await asPerson(
    w,
    "LA",
    w.A,
    async (c) => (await c.query("select 1 from listing_events")).rowCount,
  );
  cell("A đọc", readA === 1, `sàn A thấy ${readA} việc của mình`);
  const readB = await asPerson(
    w,
    "Y",
    w.B,
    async (c) =>
      (await c.query("select 1 from listing_events where company_id = $1", [w.A])).rowCount,
  );
  cell("B đọc", readB === 0, "sàn B đọc được");
  const addA = await attempt(w, "LA", w.A, INSERT, [w.A, a, w.id.LA]);
  cell("A thêm", addA === 1, `sàn A thêm được ${addA}`);
  const addB = await attempt(w, "X", w.B, INSERT, [w.A, a, w.id.X]);
  cell("B thêm", addB === "42501", "sàn B thêm được vào A");
  const changeA = await attempt(w, "LA", w.A, "update listing_events set kind = 'Created'", []);
  cell("A sửa", changeA === "42501", "sửa được");
  const changeB = await attempt(w, "Y", w.B, "update listing_events set kind = 'Created'", []);
  cell("B sửa", changeB === "42501" || changeB === 0, "sàn B sửa được");
  const removeA = await attempt(w, "LA", w.A, "delete from listing_events", []);
  cell("A xoá", removeA === "42501", "xoá được");
  const removeB = await attempt(w, "Y", w.B, "delete from listing_events", []);
  cell("B xoá", removeB === "42501" || removeB === 0, "sàn B xoá được");
  const asOther = await attempt(w, "LA", w.A, INSERT, [w.A, a, w.id.TL]);
  cell("thêm dưới mã người khác", asOther === "42501", "thêm được dưới mã người khác");
  const ownerChange = await owner(w, "update listing_events set kind = 'Created'");
  cell("chủ bảng sửa", ownerChange === "append-only", "chủ bảng sửa được");
  const ownerRemove = await owner(w, "delete from listing_events");
  cell("chủ bảng xoá", ownerRemove === "append-only", "chủ bảng xoá được");
  await w.db.owner.query("delete from listings where id = $1", [a]);
  const left = await w.db.owner.query("select 1 from listing_events where listing_id = $1", [a]);
  const otherLeft = await w.db.owner.query("select 1 from listings where id = $1", [b]);
  cell(
    "dây chuyền",
    left.rowCount === 0 && otherLeft.rowCount === 1,
    "việc còn sau khi lần chào bị gỡ",
  );
  return out;
}

describe("cach-ly-12-o", () => {
  it("the history keeps to its company, takes only one's own events, and is append-only", async () => {
    const { w, a, b } = await eventWorld("lanh");
    const got = await cells(w, a, b);
    expect(got).toHaveLength(12);
    expect(got.flatMap((c) => (c.fails ? [c.fails] : []))).toEqual([]);
  });

  it("pha-thu-cap-update: goes red when an event can be changed (update granted, append-only trigger gone)", async () => {
    const pha = readFileSync(join(ROOT, "db/tests/pha-thu/lich-su-cap-update.sql"), "utf8");
    const { w, a, b } = await eventWorld("pha_sua", pha);
    const fails = (await cells(w, a, b)).flatMap((c) => (c.fails ? [c.fails] : []));
    expect(fails).toContain("cach-ly-12-o: sửa được");
  });

  it("pha-thu-khong-ep-rls: goes red when the history table keeps no row rule", async () => {
    const { w, a, b } = await eventWorld(
      "pha_rls",
      "alter table listing_events disable row level security",
    );
    const fails = (await cells(w, a, b)).flatMap((c) => (c.fails ? [c.fails] : []));
    expect(fails).toContain("cach-ly-12-o: sàn B đọc được");
  });
});

// ---- Write paths (E2–E6): through the real handlers of PATCH /api/v1/listings/[id] and of the import, signed in.

const ORIGIN = "http://127.0.0.1:3492";
const NOW = new Date("2026-11-29T03:00:00.000Z");
/** The company field the custom path writes; its kind lets the history keep old → new. */
const CUSTOM = { code: "huong_ban_cong", kind: "single_select" } as const;

async function apiWorld(suffix: string) {
  const w = await world(`lich_su_${suffix}_${process.pid}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-lich-su", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const options = {
    customCheck: async () => () => ({ ok: true as const }),
    customKinds: async () => ({ [CUSTOM.code]: CUSTOM.kind }),
  };
  const handlers = (wc: ListingsDeps["withCompany"] = withCompany) =>
    createListingsHandlers({ door, withCompany: wc, now: () => NOW });
  const h = handlers();
  // A transaction that fails after the handler's work, the event included: everything rolls back.
  const falling = handlers(
    <T>(
      pool: DbPool,
      ctx: { userId: string; companyId: string },
      fn: (c: DbClient) => Promise<T>,
    ) =>
      withCompany(pool, ctx, async (c) => {
        await fn(c);
        throw new Error("rơi giữa giao dịch");
      }),
  );
  const cookies = new Map<string, string>();
  const send = (url: string, method: string, body: unknown, c?: string) =>
    new Request(url, {
      method,
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  /** A signed-in session of `who` with `company` chosen (A unless a cell reads as company B). */
  const cookie = async (who: Person, company = w.A): Promise<string> => {
    const have = cookies.get(`${who}@${company}`);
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
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        send(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    cookies.set(`${who}@${company}`, c);
    return c;
  };
  const patch = async (who: Person, id: string, body: unknown, through = h) =>
    (
      await through.change(
        send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie(who)),
        id,
        options,
      )
    ).status;
  const units = sampleCatalog().units;
  let next = 0;
  /** One Active listing of A on a free catalog unit, with a value in every field a path changes. */
  const listing = async () => {
    const upi = units[next++]!.upi;
    const id = crypto.randomUUID();
    await w.db.owner.query(
      `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, furnished, occupant_type,
         legal_status, financing, custom_fields, living_area, living_area_source, floor, floor_source, bedrooms_total,
         bedrooms_total_source, direction_faces, direction_faces_source, property_sub_type, property_sub_type_source)
       values ($1, $2, 'Active', 3000000000, 'Excluded', 'Furnished', 'Owner', 'Sổ hồng [Tên] 0900 000 001',
         'Vay [Tên]', $3::jsonb, 70.5, 'Typed', '12', 'File', 2, 'Typed', 'Đông', 'Typed', 'Condominium', 'Typed')`,
      [id, w.A, JSON.stringify({ [CUSTOM.code]: "Đông" })],
    );
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, w.A, upi],
    );
    return { id, upi };
  };
  const freeUpi = () => units[next++]!.upi;
  const events = async (id: string) =>
    (
      await w.db.owner.query<{
        kind: string;
        change: Record<string, unknown>;
        actor_user_id: string;
        actor_roles: string[];
      }>(
        "select kind, change, actor_user_id, actor_roles from listing_events where listing_id = $1 order by seq",
        [id],
      )
    ).rows;
  const version = async (id: string) =>
    (
      await w.db.owner.query<{ version: number }>("select version from listings where id = $1", [
        id,
      ])
    ).rows[0]!.version;
  const imports = keepingAll(createImportsHandlers({ door, withCompany }));
  const importAs = (who: Person) => async (path: string, body: unknown, id?: string) => {
    const r = send(`${ORIGIN}/api/v1/imports${path}`, "POST", body, await cookie(who));
    const res =
      path === "/preview"
        ? await imports.preview(r)
        : path === ""
          ? await imports.open(r)
          : path.endsWith("/undo")
            ? await imports.undo(r, id!)
            : await imports.batch(r, id!);
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  const history = createEventsHandlers({ door, withCompany });
  const read = async (who: Person, id: string, company = w.A) => {
    const res = await history.read(
      new Request(`${ORIGIN}/api/v1/listings/${id}/events`, {
        headers: { cookie: await cookie(who, company) },
      }),
      id,
    );
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  const adds = createAddListingHandlers({ door, withCompany });
  /** POST /api/v1/listings: the hand-made add of row 12, with the body its form sends. Returns the new listing's id. */
  const add = async (who: Person, body: unknown): Promise<string> => {
    const res = await adds.add(send(`${ORIGIN}/api/v1/listings`, "POST", body, await cookie(who)));
    expect(res.status, `POST /api/v1/listings ${JSON.stringify(body)}`).toBe(201);
    return ((await res.json()) as { id: string }).id;
  };
  return { w, patch, falling, listing, freeUpi, events, version, importAs, read, add };
}

type Want = { kind: string; key: string; trace: Record<string, unknown> };
type WritePath = {
  path: string;
  changed: (e: { freeUpi: () => string }) => Record<string, unknown>;
  same: (l: { upi: string }) => Record<string, unknown>;
  want: (l: { upi: string }, changed: Record<string, unknown>) => Want;
  /** What the server answers to the same value again: 200 (saved, nothing changed) unless the path refuses it. */
  sameStatus?: number;
};

const ft = (from: unknown, to: unknown) => ({ from, to });
const fa = (from: unknown, to: unknown, sourceFrom: unknown, sourceTo: unknown) => ({
  from,
  to,
  sourceFrom,
  sourceTo,
});

/** The 17 write paths of evals.yaml (Gate 1.5 point d adds `unit`), written before the code. */
const WRITE_PATHS: WritePath[] = [
  {
    path: "listPrice",
    changed: () => ({ field: "listPrice", listPrice: 2800000000 }),
    same: () => ({ field: "listPrice", listPrice: 3000000000 }),
    want: () => ({ kind: "PriceChanged", key: "listPrice", trace: ft(3000000000, 2800000000) }),
  },
  {
    path: "feeInclusion",
    changed: () => ({ field: "feeInclusion", feeInclusion: "Included" }),
    same: () => ({ field: "feeInclusion", feeInclusion: "Excluded" }),
    want: () => ({ kind: "PriceChanged", key: "feeInclusion", trace: ft("Excluded", "Included") }),
  },
  {
    path: "standardStatus",
    sameStatus: 400, // a status or unit cannot move to itself: refused, nothing written
    changed: () => ({ field: "standardStatus", standardStatus: "Hold" }),
    same: () => ({ field: "standardStatus", standardStatus: "Active" }),
    want: () => ({ kind: "StatusChanged", key: "standardStatus", trace: ft("Active", "Hold") }),
  },
  {
    path: "Closed",
    sameStatus: 400, // a status or unit cannot move to itself: refused, nothing written
    changed: () => ({
      field: "standardStatus",
      standardStatus: "Closed",
      closePrice: 2900000000,
      closeDate: "2026-11-28",
    }),
    same: () => ({ field: "standardStatus", standardStatus: "Active" }),
    want: () => ({ kind: "StatusChanged", key: "closePrice", trace: ft(null, 2900000000) }),
  },
  {
    path: "Withdrawn",
    sameStatus: 400, // a status or unit cannot move to itself: refused, nothing written
    changed: () => ({
      field: "standardStatus",
      standardStatus: "Withdrawn",
      withdrawnReason: "unreachable",
    }),
    same: () => ({ field: "standardStatus", standardStatus: "Active" }),
    want: () => ({ kind: "StatusChanged", key: "withdrawnReason", trace: ft(null, "unreachable") }),
  },
  {
    path: "legalStatus",
    changed: () => ({ field: "details", legalStatus: "Sổ đỏ [Tên] 0900 000 002" }),
    same: () => ({ field: "details", legalStatus: "Sổ hồng [Tên] 0900 000 001" }),
    want: () => ({ kind: "DetailsChanged", key: "legalStatus", trace: { changed: true } }),
  },
  {
    path: "furnished",
    changed: () => ({ field: "details", furnished: "Unfurnished" }),
    same: () => ({ field: "details", furnished: "Furnished" }),
    want: () => ({
      kind: "DetailsChanged",
      key: "furnished",
      trace: ft("Furnished", "Unfurnished"),
    }),
  },
  {
    path: "financing",
    changed: () => ({ field: "details", financing: "Trả thẳng" }),
    same: () => ({ field: "details", financing: "Vay [Tên]" }),
    want: () => ({ kind: "DetailsChanged", key: "financing", trace: { changed: true } }),
  },
  {
    path: "occupantType",
    changed: () => ({ field: "details", occupantType: "Vacant" }),
    same: () => ({ field: "details", occupantType: "Owner" }),
    want: () => ({ kind: "DetailsChanged", key: "occupantType", trace: ft("Owner", "Vacant") }),
  },
  {
    path: "customField",
    changed: () => ({ field: "customField", code: CUSTOM.code, value: "Tây" }),
    same: () => ({ field: "customField", code: CUSTOM.code, value: "Đông" }),
    want: () => ({
      kind: "DetailsChanged",
      key: `customFields.${CUSTOM.code}`,
      trace: ft("Đông", "Tây"),
    }),
  },
  {
    path: "livingArea",
    changed: () => ({ field: "unitAttributes", livingArea: 72 }),
    same: () => ({ field: "unitAttributes", livingArea: 70.5 }),
    want: () => ({
      kind: "DetailsChanged",
      key: "livingArea",
      trace: fa(70.5, 72, "Typed", "Typed"),
    }),
  },
  {
    path: "floor",
    changed: () => ({ field: "unitAttributes", floor: "14" }),
    same: () => ({ field: "unitAttributes", floor: "12", sources: { floor: "File" } }),
    want: () => ({ kind: "DetailsChanged", key: "floor", trace: fa("12", "14", "File", "Typed") }),
  },
  {
    path: "bedroomsTotal",
    changed: () => ({ field: "unitAttributes", bedroomsTotal: 3 }),
    same: () => ({ field: "unitAttributes", bedroomsTotal: 2 }),
    want: () => ({
      kind: "DetailsChanged",
      key: "bedroomsTotal",
      trace: fa(2, 3, "Typed", "Typed"),
    }),
  },
  {
    path: "directionFaces",
    changed: () => ({ field: "unitAttributes", directionFaces: "Bắc" }),
    same: () => ({ field: "unitAttributes", directionFaces: "Đông" }),
    want: () => ({
      kind: "DetailsChanged",
      key: "directionFaces",
      trace: fa("Đông", "Bắc", "Typed", "Typed"),
    }),
  },
  {
    path: "propertySubType",
    changed: () => ({ field: "unitAttributes", propertySubType: "Townhouse" }),
    same: () => ({ field: "unitAttributes", propertySubType: "Condominium" }),
    want: () => ({
      kind: "DetailsChanged",
      key: "propertySubType",
      trace: fa("Condominium", "Townhouse", "Typed", "Typed"),
    }),
  },
  {
    path: "lấy lại theo Danh bạ",
    changed: () => ({ field: "unitAttributes", livingArea: null }),
    same: () => ({ field: "unitAttributes", livingArea: 70.5 }),
    want: () => ({
      kind: "DetailsChanged",
      key: "livingArea",
      trace: fa(70.5, null, "Typed", null),
    }),
  },
  {
    path: "unit",
    sameStatus: 400, // a status or unit cannot move to itself: refused, nothing written
    changed: (e) => ({ field: "unit", upi: e.freeUpi() }),
    same: (l) => ({ field: "unit", upi: l.upi }),
    want: (l, c) => ({ kind: "DetailsChanged", key: "unit", trace: ft(l.upi, c["upi"]) }),
  },
];

const OUTCOMES = ["lưu", "403", "409", "400", "rơi", "không đổi"] as const;

describe("duong-ghi-102-o", () => {
  it("each write path × each outcome writes exactly the events it should, in the same transaction", async () => {
    const e = await apiWorld("duong_ghi");
    const cells: string[] = [];
    const fails: string[] = [];
    for (const p of WRITE_PATHS)
      for (const o of OUTCOMES) {
        cells.push(`${p.path} × ${o}`);
        const l = await e.listing();
        const v = await e.version(l.id);
        const changed = p.changed(e);
        const status =
          o === "lưu"
            ? await e.patch("LA", l.id, { version: v, change: changed })
            : o === "403"
              ? await e.patch("CA", l.id, { version: v, change: changed })
              : o === "409"
                ? await e.patch("LA", l.id, { version: v + 1, change: changed })
                : o === "400"
                  ? await e.patch("LA", l.id, { version: v, change: { ...changed, khac: 1 } })
                  : o === "rơi"
                    ? await e.patch("LA", l.id, { version: v, change: changed }, e.falling)
                    : await e.patch("LA", l.id, { version: v, change: p.same(l) });
        const got = await e.events(l.id);
        const where = `duong-ghi-102-o: ${p.path} × ${o}`;
        if (o === "lưu") {
          const want = p.want(l, changed);
          if (status !== 200) fails.push(`${where} trả ${status}`);
          else if (got.length !== 1) fails.push(`${where} ghi ${got.length} việc`);
          else if (got[0]!.kind !== want.kind) fails.push(`${where} ghi ${got[0]!.kind}`);
          else if (!isDeepStrictEqual(got[0]!.change[want.key], want.trace))
            fails.push(`${where}: giá thiếu cũ — ${JSON.stringify(got[0]!.change[want.key])}`);
          else if (
            got[0]!.actor_user_id !== e.w.id.LA ||
            got[0]!.actor_roles.join() !== "ListAgent"
          )
            fails.push(`${where}: sai người làm`);
        } else {
          const want = { "403": 403, "409": 409, "400": 400, rơi: 500 }[o as "403"];
          const expected = o === "không đổi" ? (p.sameStatus ?? 200) : want;
          if (status !== expected) fails.push(`${where} trả ${status}, chờ ${expected}`);
          if (got.length !== 0)
            fails.push(`${o === "409" ? "duong-ghi-102-o: 409" : where} ghi ${got.length} việc`);
        }
      }
    expect(cells).toHaveLength(102);
    expect(fails).toEqual([]);
  }, 180_000);
});

describe("xac-nhan-4-vai", () => {
  it("three roles confirm (200, one OwnerConfirmed, «Xác nhận lúc» now); the company admin is refused and writes none", async () => {
    const e = await apiWorld("xac_nhan");
    const rows: string[] = [];
    for (const who of ["LA", "BA", "TL", "CA"] as const) {
      const l = await e.listing();
      await e.w.db.owner.query(
        "update listings set last_confirmed_at = '2026-11-01' where id = $1",
        [l.id],
      );
      const status = await e.patch(who, l.id, {
        version: await e.version(l.id),
        change: { field: "ownerConfirmed" },
      });
      const got = await e.events(l.id);
      const at = (
        await e.w.db.owner.query<{ at: Date }>(
          "select last_confirmed_at as at from listings where id = $1",
          [l.id],
        )
      ).rows[0]!.at;
      rows.push(
        `${who} ${status} ${got.map((x) => x.kind).join(",") || "-"} ${at.toISOString() === NOW.toISOString()}`,
      );
    }
    expect(rows).toHaveLength(4);
    expect(rows).toEqual([
      "LA 200 OwnerConfirmed true",
      "BA 200 OwnerConfirmed true",
      "TL 200 OwnerConfirmed true",
      "CA 403 - false",
    ]);
  }, 120_000);
});

describe("vai-luc-lam", () => {
  it("an event keeps the roles the person held when it was written", async () => {
    const e = await apiWorld("vai_luc_lam");
    const l = await e.listing();
    expect(
      await e.patch("LA", l.id, {
        version: await e.version(l.id),
        change: { field: "ownerConfirmed" },
      }),
    ).toBe(200);
    await e.w.db.owner.query(
      "update company_members set roles = '{TeamLead}' where user_id = $1 and company_id = $2",
      [e.w.id.LA, e.w.A],
    );
    expect((await e.events(l.id)).map((x) => x.actor_roles)).toEqual([["ListAgent"]]);
  }, 60_000);
});

describe("doc-lai-khong-ghi", () => {
  it("the one-time re-read of an older import fills values and writes no event", async () => {
    const e = await apiWorld("doc_lai");
    const l = await e.listing();
    await e.w.db.owner.query(
      `update listings set living_area = null, living_area_source = null, floor = null, floor_source = null,
         bedrooms_total = null, bedrooms_total_source = null, direction_faces = null, direction_faces_source = null,
         property_sub_type = null, property_sub_type_source = null where id = $1`,
      [l.id],
    );
    const set = await asPerson(e.w, "LA", e.w.A, (c) => setFileValues(c, l.id, { livingArea: 80 }));
    expect(set).toBe("set");
    expect(await e.events(l.id)).toEqual([]);
  }, 60_000);
});

describe("nhap-tao-n-viec, hoan-tac-van-go-duoc, hoan-tac-nhap-xoa-day-chuyen", () => {
  it("an import of N listings writes N «Tạo lần chào», with the importer's role; undo still removes the untouched ones and their events", async () => {
    const e = await apiWorld("nhap");
    const codes = (
      await e.w.db.owner.query<{ code: string }>(
        `select a.value as code from catalog_aliases a join catalog_units u on u.unit_key = a.object_key
          where a.kind = 'ma_goc' order by a.value limit 3`,
      )
    ).rows.map((r) => r.code);
    const headers = ["Mã căn", "Block"];
    const rows = codes.map((c) => [c, "[MAU] Toà"]);
    const choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { standard: "Unit.buildingName" } } },
    };
    void valueKey;
    const run = e.importAs("LA");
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
    expect(open.status).toBe(201);
    const runId = (open.body as { id: string }).id;
    const batch = await run(
      `/${runId}/batches`,
      { headers, rows, choices, batchNo: 0, rowOffset: 0, last: true },
      runId,
    );
    expect(batch.status).toBe(200);
    const ids = rows.map((_, i) => listingIdOf(runId, i));
    const created = await Promise.all(ids.map((id) => e.events(id)));
    expect(
      created.map((x) => x.map((y) => [y.kind, y.change, y.actor_user_id, y.actor_roles])),
    ).toEqual(
      ids.map(() => [
        ["Created", { source: "File", importRunId: runId }, e.w.id.LA, ["ListAgent"]],
      ]),
    );
    // hoan-tac-van-go-duoc: one listing changed since; undo removes the other two with their events.
    expect(
      await e.patch("LA", ids[0]!, {
        version: 1,
        change: { field: "listPrice", listPrice: 2500000000 },
      }),
    ).toBe(200);
    const undo = await run(`/${runId}/undo`, {}, runId);
    expect(undo.status).toBe(200);
    expect((await e.events(ids[0]!)).map((x) => x.kind)).toEqual(["Created", "PriceChanged"]);
    expect([(await e.events(ids[1]!)).length, (await e.events(ids[2]!)).length]).toEqual([0, 0]);
  }, 120_000);
});

// Row 12's join (tests/them-can-canh-noi.test.ts, them-can A6): a listing added by hand has no import run, so its one
// «Tạo lần chào» says it was typed, and goes through the same history write as every other path.
describe("tao-tin-tay-mot-viec", () => {
  it("a hand-made add (POST /api/v1/listings) writes one «Tạo lần chào», typed, with the adder's role", async () => {
    const e = await apiWorld("tao_tay");
    const id = await e.add("LA", { unit: { upi: e.freeUpi() } });
    expect(
      (await e.events(id)).map((x) => [x.kind, x.change, x.actor_user_id, x.actor_roles]),
    ).toEqual([["Created", { source: "Typed" }, e.w.id.LA, ["ListAgent"]]]);
  }, 60_000);
});

// ---- Read path (E10): GET /api/v1/listings/{id}/events.

// Row 14a (ghi-cuoc-goi) adds the unit's calls to the owner to the same read.
const BODY_KEYS = ["calls", "events", "startedOn", "truncated"];
const EVENT_KEYS = ["actorRoles", "change", "isMe", "kind", "listingNumber", "occurredAt"];

describe("cua-doc-3-ca", () => {
  it("one's own company reads (200); another company's listing and an unknown id answer the same 404", async () => {
    const e = await apiWorld("cua_doc");
    const mine = await e.listing();
    const theirs = crypto.randomUUID();
    await e.w.db.owner.query(
      "insert into listings (id, company_id, standard_status) values ($1, $2, 'Incomplete')",
      [theirs, e.w.B],
    );
    const own = await e.read("LA", mine.id);
    const other = await e.read("LA", theirs);
    const none = await e.read("LA", crypto.randomUUID());
    expect([own.status, other.status, none.status]).toEqual([200, 404, 404]);
    expect(other.body).toEqual(none.body);
  }, 60_000);

  // Both ways (d-20261207T230140Z-58): company B's admin, who may read listings, reads its own and meets A's listing as
  // the unknown id; the positive control keeps the 404 from coming from a refused role.
  it("cua-doc-hai-chieu: B reads its own (200) and A's listing answers B the same 404 as an unknown id", async () => {
    const e = await apiWorld("hai_chieu");
    const ofA = await e.listing();
    const ofB = crypto.randomUUID();
    await e.w.db.owner.query(
      "insert into listings (id, company_id, standard_status) values ($1, $2, 'Incomplete')",
      [ofB, e.w.B],
    );
    const aReadsB = await e.read("LA", ofB);
    const bOwn = await e.read("Y", ofB, e.w.B);
    const bReadsA = await e.read("Y", ofA.id, e.w.B);
    const bNone = await e.read("Y", crypto.randomUUID(), e.w.B);
    expect([aReadsB.status, bOwn.status, bReadsA.status, bNone.status]).toEqual([
      404, 200, 404, 404,
    ]);
    expect(bReadsA.body).toEqual(bNone.body);
  }, 60_000);
});

describe("khoa-tra-ve", () => {
  it("the body and each event carry exactly the keys of the contract, role codes only", async () => {
    const e = await apiWorld("khoa");
    const l = await e.listing();
    expect(
      await e.patch("LA", l.id, {
        version: await e.version(l.id),
        change: { field: "ownerConfirmed" },
      }),
    ).toBe(200);
    const { body } = await e.read("BA", l.id);
    const extra = (have: string[], want: string[]) => [
      ...have.filter((k) => !want.includes(k)).map((k) => `khoa-tra-ve: thừa khoá ${k}`),
      ...want.filter((k) => !have.includes(k)).map((k) => `khoa-tra-ve: thiếu khoá ${k}`),
    ];
    const ev = (body["events"] as Record<string, unknown>[])[0]!;
    expect([
      ...extra(Object.keys(body).sort(), BODY_KEYS),
      ...extra(Object.keys(ev).sort(), EVENT_KEYS),
    ]).toEqual([]);
    expect(ev).toMatchObject({
      kind: "OwnerConfirmed",
      actorRoles: ["ListAgent"],
      isMe: false,
      listingNumber: 1,
    });
    expect((await e.read("LA", l.id)).body["events"]).toMatchObject([{ isMe: true }]);
  }, 60_000);
});

describe("phap-ly-co-ten-khong-ra", () => {
  it("a legal status typed with a name and a phone number reaches neither the history nor the read", async () => {
    const e = await apiWorld("phap_ly");
    const l = await e.listing();
    const words = "Sổ hồng chính chủ [Tên] 0900 000 009";
    expect(
      await e.patch("LA", l.id, {
        version: await e.version(l.id),
        change: { field: "details", legalStatus: words },
      }),
    ).toBe(200);
    const stored = JSON.stringify(await e.events(l.id));
    const read = JSON.stringify((await e.read("LA", l.id)).body);
    for (const text of [stored, read]) {
      expect(text).not.toContain("[Tên]");
      expect(text).not.toContain("0900 000");
    }
    expect((await e.events(l.id))[0]!.change).toEqual({ legalStatus: { changed: true } });
  }, 60_000);
});

describe("trang-khach-khong-viec", () => {
  it("no role but the API role reads the history, and the sharing module never touches it (SP-4)", async () => {
    const e = await apiWorld("trang_khach");
    const roles = (
      await e.w.db.owner.query<{ r: string }>(
        `select r.rolname as r from pg_roles r
          where r.rolname not in ('quy_hang_app') and not r.rolsuper
            and r.rolname not like 'pg\\_%' and has_table_privilege(r.oid, 'listing_events', 'SELECT')
            and r.oid <> (select relowner from pg_class where relname = 'listing_events')`,
      )
    ).rows.map((x) => x.r);
    expect(roles).toEqual([]);
    const dir = join(ROOT, "src/modules/sharing");
    const scan = (d: string): string[] =>
      readdirSync(d).flatMap((f) => {
        const p = join(d, f);
        return statSync(p).isDirectory() ? scan(p) : [readFileSync(p, "utf8")];
      });
    expect(scan(dir).filter((t) => /listing_events|eventsOf|\/events\b/.test(t))).toEqual([]);
  }, 60_000);
});

describe("paste-undo-80", () => {
  it("40 pasted cells and their undo are 80 events, newest first", async () => {
    const e = await apiWorld("dan_80");
    const l = await e.listing();
    for (let i = 0; i < 40; i++)
      expect(
        await e.patch("LA", l.id, {
          version: await e.version(l.id),
          change: { field: "listPrice", listPrice: 3000000000 + (i + 1) * 1000000 },
        }),
      ).toBe(200);
    for (let i = 39; i >= 0; i--)
      expect(
        await e.patch("LA", l.id, {
          version: await e.version(l.id),
          change: { field: "listPrice", listPrice: 3000000000 + i * 1000000 },
        }),
      ).toBe(200);
    const events = (await e.read("LA", l.id)).body["events"] as {
      change: { listPrice: { to: number } };
    }[];
    expect(events).toHaveLength(80);
    expect(events[0]!.change.listPrice.to).toBe(3000000000);
    expect(events[79]!.change.listPrice.to).toBe(3001000000);
  }, 180_000);
});

describe("chua-gan-can", () => {
  it("a listing on a pending unit reads its own events only; a catalog unit reads every listing's, numbered", async () => {
    const e = await apiWorld("chua_gan");
    const first = await e.listing();
    await e.w.db.owner.query(
      "update listings set standard_status = 'Withdrawn', withdrawn_reason = 'unreachable', original_entry_timestamp = '2025-03-01' where id = $1",
      [first.id],
    );
    await e.w.db.owner.query("update listing_units set open = false where listing_id = $1", [
      first.id,
    ]);
    const second = crypto.randomUUID();
    await e.w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Active', 3000000000)",
      [second, e.w.A],
    );
    await e.w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [second, e.w.A, first.upi],
    );
    expect(
      await e.patch("LA", second, {
        version: 1,
        change: { field: "listPrice", listPrice: 2900000000 },
      }),
    ).toBe(200);
    await e.w.db.owner.query(
      `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles) values ($1, $2, 'OwnerConfirmed', $3, '{ListAgent}')`,
      [e.w.A, first.id, e.w.id.LA],
    );
    const both = (await e.read("TL", second)).body;
    expect(
      (both["events"] as { listingNumber: number }[]).map((x) => x.listingNumber).sort(),
    ).toEqual([1, 2]);
    // Neither listing has its «Tạo lần chào»: both are older than the log, so the history says where it begins.
    // A moment, never a day cut in the database's zone (G-3011-2): the record words it in Vietnam time.
    expect(both["startedOn"]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const pending = await e.w.db.owner.query<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code, building_text) values ($1, 'SA5-99.99', '[MAU] B1') returning id",
      [e.w.A],
    );
    {
      const lone = crypto.randomUUID();
      await e.w.db.owner.query(
        "insert into listings (id, company_id, standard_status) values ($1, $2, 'Incomplete')",
        [lone, e.w.A],
      );
      await e.w.db.owner.query(
        "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
        [lone, e.w.A, pending.rows[0]!.id],
      );
      expect(await e.patch("LA", lone, { version: 1, change: { field: "ownerConfirmed" } })).toBe(
        200,
      );
      const own = (await e.read("LA", lone)).body["events"] as { listingNumber: number }[];
      expect(own.map((x) => x.listingNumber)).toEqual([1]);
    }
  }, 120_000);
});

describe("cat-501", () => {
  it("501 events → 500 returned and truncated, never cut in silence", async () => {
    const e = await apiWorld("cat_501");
    const l = await e.listing();
    await e.w.db.owner.query(
      `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
       select $1, $2, 'OwnerConfirmed', $3, '{ListAgent}', now() - make_interval(mins => g) from generate_series(1, 501) g`,
      [e.w.A, l.id, e.w.id.LA],
    );
    const { body } = await e.read("LA", l.id);
    expect([(body["events"] as unknown[]).length, body["truncated"], HISTORY_LIMIT]).toEqual([
      500,
      true,
      500,
    ]);
  }, 60_000);
});
