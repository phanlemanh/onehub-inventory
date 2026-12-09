// Row 13 (so-chu-nha, _acceptance/so-chu-nha/evals.yaml E1, E2, E4, E5, E6, E7, E8 — the database halves), on this
// lane's Postgres (migration 022). Company A holds the people of the permission-table world: P = LA (ListAgent, keeps
// listing X and its earlier, closed listing X0 of the same unit), Q = X (ListAgent of A, keeps listing Y), the team
// lead TL, the buyer agent BA and the company admin CA; listing N of A has no keeper. Company B: Y, there CompanyAdmin
// and TeamLead, keeps listing Z. Fixtures are written as the owner; everything the product does goes through the door,
// withCompany, under the API role — the same statements the /api/v1 owner commands run (Task 2 of the plan).
import { execFileSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { startOwnCluster, type OwnCluster } from "./rieng-cum";
import { tempDir } from "../support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
/** The digits every scan looks for: 0900 000 012 without its leading 0, so «+84 900 000 012» is caught too. */
const NEEDLE = "900000012";
const OWNER_01 = { fullName: "[Tên] Chủ 01", phone: "0900000012", type: "Seller" as const };

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const code = (err: unknown) => (err as { code?: string }).code;

interface Fixture {
  w: World;
  /** Listings: X kept by P, X0 the earlier closed listing of X's unit kept by P, Y kept by Q, N kept by nobody (A); Z (B). */
  X: string;
  X0: string;
  Y: string;
  N: string;
  Z: string;
}

async function make(suffix: string): Promise<Fixture> {
  const w = await world(`chu_nha_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  const catalog = sampleCatalog();
  for (const s of catalogLoadStatements(catalog)) await o.query(s.text, s.values);
  await o.query(
    "update company_members set roles = '{CompanyAdmin,TeamLead}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  const units = catalog.units;
  const listing = async (
    company: string,
    keeper: Person | null,
    upi: string,
    closed = false,
  ): Promise<string> => {
    const id = crypto.randomUUID();
    await o.query(
      `insert into listings (id, company_id, standard_status, list_price, close_price, close_date, list_agent_user_id,
                             list_agent_full_name)
       values ($1, $2, $3, 3000000000, $4, $5, $6, $7)`,
      [
        id,
        company,
        closed ? "Closed" : "Incomplete",
        closed ? 3000000000 : null,
        closed ? "2026-11-01" : null,
        keeper ? w.id[keeper] : null,
        keeper ? `[Tên] ${keeper}` : null,
      ],
    );
    await o.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
      [id, company, upi, !closed],
    );
    return id;
  };
  const X0 = await listing(w.A, "LA", units[0]!.upi, true);
  const X = await listing(w.A, "LA", units[0]!.upi);
  const Y = await listing(w.A, "X", units[1]!.upi);
  const N = await listing(w.A, null, units[2]!.upi);
  const Z = await listing(w.B, "Y", units[3]!.upi);
  return { w, X, X0, Y, N, Z };
}

// ---- The owner commands as the server runs them, on one client of the door.

interface Recorded {
  ownerId: string;
  contactId: string;
  linkedExisting: boolean;
}

/**
 * «Ghi chủ nhà»: the contact that already has the number (the narrow privileged function names it, even when the
 * person cannot read it), else a new contact — a race with another person on the same number ends on the unique key,
 * and the second lookup finds the winner's contact; then the link. `between` runs after the first lookup (a barrier
 * for the concurrent case).
 */
async function record(
  c: DbClient,
  w: World,
  who: Person,
  company: string,
  listingId: string,
  input: { fullName: string; phone: string; type: "Seller" | "Landlord" },
  between?: () => Promise<void>,
): Promise<Recorded> {
  const lookup = async () =>
    (
      (await c.query("select app.contact_for_phone($1) as id", [input.phone])).rows[0] as {
        id: string | null;
      }
    ).id;
  let contactId = await lookup();
  await between?.();
  let linkedExisting = contactId !== null;
  if (contactId === null) {
    const id = crypto.randomUUID();
    // Not `on conflict do nothing`: Postgres checks an ON CONFLICT insert against the read rule too, and a new contact
    // is not readable before its link exists. The loser of a race gets the unique key's error inside a savepoint.
    await c.query("savepoint ghi_lien_he");
    try {
      await c.query(
        `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
         values ($1, $2, $3, $4, $5, $5, $6)`,
        [id, company, input.fullName, [input.type], input.phone, w.id[who]],
      );
    } catch (err) {
      if ((err as { constraint?: string }).constraint !== "contacts_one_number_one_contact")
        throw err;
      await c.query("rollback to savepoint ghi_lien_he");
    }
    contactId = await lookup();
    linkedExisting = contactId !== id;
  }
  const ownerId = crypto.randomUUID();
  await c.query(
    `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, $4, $5, $6)`,
    [ownerId, company, contactId, listingId, input.type, w.id[who]],
  );
  return { ownerId, contactId: contactId!, linkedExisting };
}

/** «Hiện số»: the number of an owner not removed, read and marked in the same transaction; null when not found. */
async function reveal(
  c: DbClient,
  w: World,
  who: Person,
  company: string,
  ownerId: string,
): Promise<string | null> {
  // Row 13a (migration 028): the API role reads no number; the numbers come only through app.contact_phones.
  const { rows } = await c.query(
    `select o.listing_id, o.contact_id, app.contact_phones(o.contact_id) as phones from listing_owners o
      where o.id = $1 and o.removed_at is null`,
    [ownerId],
  );
  const r = rows[0] as { phones: string[]; listing_id: string; contact_id: string } | undefined;
  if (!r || r.phones.length === 0) return null;
  await c.query(
    "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)",
    [company, r.listing_id, r.contact_id, w.id[who]],
  );
  return r.phones.join(", ");
}

/** «Gỡ khỏi căn»: one owner not yet removed gets its removal; the number of rows changed. */
async function remove(c: DbClient, w: World, who: Person, ownerId: string): Promise<number> {
  const r = await c.query(
    "update listing_owners set removed_at = now(), removed_by = $2 where id = $1 and removed_at is null",
    [ownerId, w.id[who]],
  );
  return r.rowCount ?? 0;
}

/** «Chủ nhà» of a listing as the list gives it: name and last three digits, owners not removed. */
async function list(
  c: DbClient,
  listingId: string,
): Promise<{ id: string; name: string; tail: string }[]> {
  const { rows } = await c.query(
    `select o.id, c.full_name as name, c.phone_tail as tail from listing_owners o
       join contacts c on c.id = o.contact_id and c.company_id = o.company_id
      where o.listing_id = $1 and o.removed_at is null order by o.created_at`,
    [listingId],
  );
  return rows as { id: string; name: string; tail: string }[];
}

/** Runs `fn` as `who` through the door and commits. */
const as = <T>(w: World, who: Person, company: string, fn: (c: DbClient) => Promise<T>) =>
  withCompany(w.pool, { userId: w.id[who], companyId: company }, fn);

/** The error code a door call ends with, or "ok". */
async function outcome(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return "ok";
  } catch (err) {
    return code(err) ?? String(err);
  }
}

const n = async (w: World, sql: string, params: unknown[] = []) =>
  Number(((await w.db.owner.query<{ n: string }>(sql, params)).rows[0] as { n: string }).n);

// ---- The number never sits on a listing or a reveal: every text-like column, compared on digits only.

/** `table.column` of every row matching `where` whose value, stripped to digits, holds NEEDLE. */
async function digitHits(o: pg.Client, table: string, where = "true", params: unknown[] = []) {
  const { rows: cols } = await o.query<{ column_name: string }>(
    `select column_name from information_schema.columns
      where table_schema = 'public' and table_name = $1
        and data_type in ('text', 'character varying', 'character', 'json', 'jsonb', 'ARRAY')
      order by ordinal_position`,
    [table],
  );
  const hits: string[] = [];
  for (const { column_name } of cols) {
    const { rows } = await o.query<{ v: string | null }>(
      `select ${column_name}::text as v from ${table} where ${where}`,
      params,
    );
    if (rows.some((r) => (r.v ?? "").replace(/\D/g, "").includes(NEEDLE)))
      hits.push(`${table}.${column_name}`);
  }
  return { scanned: cols.length, hits };
}

describe("ghi chủ nhà", () => {
  it("ghi chủ nhà: one record adds one contact of A with 0900000012 and one Seller link to X; no text column of listings holds the number", async () => {
    const { w, X } = await make("ghi");
    const before = await digitHits(w.db.owner, "listings", "id = $1", [X]);
    const contactsBefore = await n(w, "select count(*) as n from contacts where company_id = $1", [
      w.A,
    ]);
    const r = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    expect(r.linkedExisting).toBe(false);
    expect(await n(w, "select count(*) as n from contacts where company_id = $1", [w.A])).toBe(
      contactsBefore + 1,
    );
    expect(
      (
        await w.db.owner.query(
          "select full_name, phones, phone_key, contact_types, created_by from contacts where id = $1",
          [r.contactId],
        )
      ).rows,
    ).toEqual([
      {
        full_name: "[Tên] Chủ 01",
        phones: "0900000012",
        phone_key: "0900000012",
        contact_types: ["Seller"],
        created_by: w.id.LA,
      },
    ]);
    expect(
      (
        await w.db.owner.query(
          "select listing_id, contact_type, created_by, removed_at from listing_owners where company_id = $1",
          [w.A],
        )
      ).rows,
    ).toEqual([{ listing_id: X, contact_type: "Seller", created_by: w.id.LA, removed_at: null }]);
    const after = await digitHits(w.db.owner, "listings", "id = $1", [X]);
    expect(before.hits).toEqual([]);
    expect(after.hits, "listings row holds the owner number").toEqual([]);
    expect(after.scanned).toBeGreaterThan(5);
    // The list carries the last three digits only.
    expect(await as(w, "LA", w.A, (c) => list(c, X))).toEqual([
      { id: r.ownerId, name: "[Tên] Chủ 01", tail: "012" },
    ]);
  });

  it("ghi chủ nhà: positive controls — «0900 000 012» and «+84 900 000 012» put on a column of X are caught by the scan", async () => {
    const { w, X } = await make("ghi_doi_chung");
    const o = w.db.owner;
    for (const [sql, value] of [
      ["update listings set legal_status = $2 where id = $1", "0900 000 012"],
      ["update listings set legal_status = $2 where id = $1", "+84 900 000 012"],
      [
        "update listings set custom_fields = jsonb_build_object('ghi_chu', $2::text) where id = $1",
        "+84 900 000 012",
      ],
    ] as const) {
      await o.query("begin");
      try {
        await o.query(sql, [X, value]);
        const { hits } = await digitHits(o, "listings", "id = $1", [X]);
        expect(hits.length, `${value} not caught`).toBe(1);
      } finally {
        await o.query("rollback");
      }
    }
    expect((await digitHits(o, "listings", "id = $1", [X])).hits).toEqual([]);
  });

  it("ghi chủ nhà: «Hoàn tác» is one removal — the link gets removed_at, the new contact stays whole", async () => {
    const { w, X } = await make("hoan_tac");
    const r = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    expect(await as(w, "LA", w.A, (c) => remove(c, w, "LA", r.ownerId))).toBe(1);
    const { rows } = await w.db.owner.query<{ removed_at: Date | null }>(
      "select removed_at from listing_owners where id = $1",
      [r.ownerId],
    );
    expect(rows[0]!.removed_at).not.toBeNull();
    expect(
      await n(w, "select count(*) as n from contacts where id = $1 and phones = '0900000012'", [
        r.contactId,
      ]),
    ).toBe(1);
  });
});

describe("một người một liên hệ", () => {
  it("một người một liên hệ: Q links Y to the contact of X whose number it cannot read; P again on X is refused; B gets its own contact", async () => {
    const { w, X, Y, Z } = await make("mot_nguoi");
    const first = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    const contactsOfA = () =>
      n(w, "select count(*) as n from contacts where company_id = $1", [w.A]);
    const linksOfA = () =>
      n(w, "select count(*) as n from listing_owners where company_id = $1", [w.A]);
    const count = await contactsOfA();
    // Q does not read the number of X's owner (row 13a: the contact row is on the contacts list, its numbers are not)…
    expect(
      await asPerson(
        w,
        "X",
        w.A,
        async (c) =>
          (
            (await c.query("select cardinality(app.contact_phones($1)) as n", [first.contactId]))
              .rows[0] as { n: number }
          ).n,
      ),
    ).toBe(0);
    // …and «+84 900 000 012» read by the phone rule is the same number: Y links the same contact.
    const second = await as(w, "X", w.A, (c) =>
      record(c, w, "X", w.A, Y, { fullName: "[Tên] Khác", phone: "0900000012", type: "Seller" }),
    );
    expect(second.linkedExisting).toBe(true);
    expect(second.contactId).toBe(first.contactId);
    expect(await contactsOfA()).toBe(count);
    // The saved name, read back by Q through its own link.
    expect(await as(w, "X", w.A, (c) => list(c, Y))).toEqual([
      { id: second.ownerId, name: "[Tên] Chủ 01", tail: "012" },
    ]);
    // P records the same number on X again: refused by the one-link rule, no row added.
    const links = await linksOfA();
    expect(await outcome(as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01)))).toBe(
      "23505",
    );
    expect(await linksOfA()).toBe(links);
    // The same number in B is a contact of B.
    const ofB = await as(w, "Y", w.B, (c) => record(c, w, "Y", w.B, Z, OWNER_01));
    expect(ofB.linkedExisting).toBe(false);
    expect(ofB.contactId).not.toBe(first.contactId);
    expect(
      await n(
        w,
        "select count(*) as n from contacts where company_id = $1 and phone_key = '0900000012'",
        [w.B],
      ),
    ).toBe(1);
    expect(await contactsOfA()).toBe(count);
  });

  it("một người một liên hệ: two agents recording the same number at the same moment make one contact", async () => {
    const { w, X, Y } = await make("dong_thoi");
    // Both look the number up (none yet) before either inserts.
    let arrived = 0;
    let open!: () => void;
    const gate = new Promise<void>((r) => (open = r));
    const barrier = async () => {
      arrived += 1;
      if (arrived === 2) open();
      await gate;
    };
    const input = { fullName: "[Tên] Chủ 20", phone: "0900000020", type: "Seller" as const };
    const [a, b] = await Promise.all([
      as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, input, barrier)),
      as(w, "X", w.A, (c) => record(c, w, "X", w.A, Y, input, barrier)),
    ]);
    expect(a.contactId).toBe(b.contactId);
    expect([a.linkedExisting, b.linkedExisting].sort()).toEqual([false, true]);
    expect(
      await n(
        w,
        "select count(*) as n from contacts where company_id = $1 and phone_key = '0900000020'",
        [w.A],
      ),
    ).toBe(1);
    expect(
      await n(w, "select count(*) as n from listing_owners where contact_id = $1", [a.contactId]),
    ).toBe(2);
  });
});

describe("mở số", () => {
  it("mở số: one reveal adds exactly one mark (person, listing, contact, time); no column of owner_phone_reveals is text or holds the number", async () => {
    const { w, X } = await make("mo_so");
    const r = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    expect(await n(w, "select count(*) as n from owner_phone_reveals")).toBe(0);
    expect(await as(w, "LA", w.A, (c) => reveal(c, w, "LA", w.A, r.ownerId))).toBe("0900000012");
    const { rows } = await w.db.owner.query(
      "select company_id, listing_id, contact_id, user_id, revealed_at is not null as at from owner_phone_reveals",
    );
    expect(rows).toEqual([
      { company_id: w.A, listing_id: X, contact_id: r.contactId, user_id: w.id.LA, at: true },
    ]);
    const { rows: types } = await w.db.owner.query<{ column_name: string; data_type: string }>(
      `select column_name, data_type from information_schema.columns
        where table_schema = 'public' and table_name = 'owner_phone_reveals' order by ordinal_position`,
    );
    expect(types.map((t) => `${t.column_name}:${t.data_type}`)).toEqual([
      "id:uuid",
      "company_id:uuid",
      "listing_id:uuid",
      "contact_id:uuid",
      "user_id:uuid",
      "revealed_at:timestamp with time zone",
    ]);
    // Every column, as text, stripped to digits: no number.
    const { rows: all } = await w.db.owner.query<{ t: string }>(
      "select t::text as t from owner_phone_reveals t",
    );
    expect(all.filter((x) => x.t.replace(/\D/g, "").includes(NEEDLE))).toEqual([]);
  });

  it("mở số: a mark is the revealer's own — another person's id, or an owner one may not read, is refused and leaves nothing", async () => {
    const { w, X } = await make("mo_so_cua_minh");
    const r = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    const mark = (who: Person, userOf: Person) =>
      outcome(
        as(w, who, w.A, (c) =>
          c.query(
            "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)",
            [w.A, X, r.contactId, w.id[userOf]],
          ),
        ),
      );
    expect(await mark("LA", "TL")).toBe("42501");
    expect(await mark("X", "X")).toBe("42501");
    expect(await n(w, "select count(*) as n from owner_phone_reveals")).toBe(0);
    // Q's reveal finds no owner: no number, no mark.
    expect(await as(w, "X", w.A, (c) => reveal(c, w, "X", w.A, r.ownerId))).toBeNull();
    expect(await n(w, "select count(*) as n from owner_phone_reveals")).toBe(0);
  });
});

// ---- ai thấy số: written before the code (Hỏi-1, approved 2026-12-05). Five people × four commands × the three tables.

const WHO = { P: "LA", Q: "X", TL: "TL", BA: "BA", CA: "CA" } as const satisfies Record<
  string,
  Person
>;
type Who = keyof typeof WHO;
const COLUMNS = [
  "đọc chủ nhà",
  "mở số",
  "ghi chủ nhà",
  "gỡ khỏi căn",
  "listing_owners",
  "contacts",
  "owner_phone_reveals",
] as const;
type Column = (typeof COLUMNS)[number];
const MAY = {
  "đọc chủ nhà": "được",
  "mở số": "được",
  "ghi chủ nhà": "được",
  "gỡ khỏi căn": "được",
  listing_owners: "1 dòng",
  contacts: "1 dòng",
  owner_phone_reveals: "không có quyền",
} as const;
const MAY_NOT = {
  "đọc chủ nhà": "không",
  "mở số": "không",
  "ghi chủ nhà": "không",
  "gỡ khỏi căn": "không",
  listing_owners: "0 dòng",
  contacts: "0 dòng",
  owner_phone_reveals: "không có quyền",
} as const;
// Row 13a (lien-he-tren-luoi): everyone who may view contacts reads the contact row — never its number (the API role
// has no SELECT on phones or phone_key), so «mở số» stays the cell of Hỏi-1.
const MAY_NOT_BUT_LISTS = { ...MAY_NOT, contacts: "1 dòng" } as const;
const MATRIX: Record<Who, Record<Column, string>> = {
  P: MAY,
  TL: MAY,
  Q: MAY_NOT_BUT_LISTS,
  BA: MAY_NOT_BUT_LISTS,
  CA: MAY_NOT,
};

/** One cell: `who` does one thing on X (owner [Tên] Chủ 01 recorded by P), rolled back. */
async function cell(
  f: Fixture,
  ownerId: string,
  contactId: string,
  who: Person,
  col: Column,
): Promise<string> {
  const { w, X } = f;
  return asPerson(w, who, w.A, async (c) => {
    try {
      switch (col) {
        case "đọc chủ nhà":
          return (await list(c, X)).length === 1 ? "được" : "không";
        case "mở số":
          return (await reveal(c, w, who, w.A, ownerId)) === "0900000012" ? "được" : "không";
        case "ghi chủ nhà":
          await record(c, w, who, w.A, X, {
            fullName: "[Tên] Chủ 30",
            phone: "0900000030",
            type: "Landlord",
          });
          return "được";
        case "gỡ khỏi căn":
          return (await remove(c, w, who, ownerId)) === 1 ? "được" : "không";
        case "listing_owners":
          return `${(await c.query("select id from listing_owners where listing_id = $1", [X])).rows.length} dòng`;
        case "contacts":
          return `${(await c.query("select id from contacts where id = $1", [contactId])).rows.length} dòng`;
        case "owner_phone_reveals":
          return `${(await c.query("select id from owner_phone_reveals")).rows.length} dòng`;
      }
    } catch (err) {
      if (code(err) === "42501") return col === "owner_phone_reveals" ? "không có quyền" : "không";
      throw err;
    }
  });
}

async function checkMatrix(f: Fixture): Promise<{ cells: number; failures: string[] }> {
  const { w, X } = f;
  const r = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
  const failures: string[] = [];
  let cells = 0;
  for (const who of Object.keys(MATRIX) as Who[]) {
    for (const col of COLUMNS) {
      cells += 1;
      const got = await cell(f, r.ownerId, r.contactId, WHO[who], col);
      const want = MATRIX[who][col];
      if (got === want) continue;
      if (who === "Q" && (col === "đọc chủ nhà" || col === "listing_owners"))
        failures.push(`ai thấy số: Q đọc được chủ nhà căn P giữ (${col}: ${got})`);
      else failures.push(`ai thấy số: ${who} × ${col}: muốn ${want}, thấy ${got}`);
    }
  }
  return { cells, failures };
}

describe("ai thấy số", () => {
  it("ai thấy số: 5 people × 7 cells (four commands, three tables) match the approved cells of Hỏi-1", async () => {
    const r = await checkMatrix(await make("ai_thay"));
    expect(r.failures).toEqual([]);
    expect(r.cells).toBe(35);
  });

  it("ai thấy số: break — the read rule of listing_owners without «own» is named «Q đọc được chủ nhà căn P giữ»", async () => {
    const f = await make("ai_thay_pha");
    await f.w.db.owner.query(
      readFileSync(join(ROOT, "db/tests/pha-thu/chu-nha-khong-cua-minh.sql"), "utf8"),
    );
    const r = await checkMatrix(f);
    expect(r.failures.map((x) => x.split(" (")[0])).toContain(
      "ai thấy số: Q đọc được chủ nhà căn P giữ",
    );
  });

  it("ai thấy số: a listing nobody keeps — only the team lead records an owner; P records and removes on the earlier listing of X like on X", async () => {
    const { w, N, X0 } = await make("chua_ai_giu");
    const input = { fullName: "[Tên] Chủ 40", phone: "0900000040", type: "Seller" as const };
    const try1 = (who: Person, listing: string) =>
      outcome(asPerson(w, who, w.A, (c) => record(c, w, who, w.A, listing, input)));
    expect(await try1("LA", N)).toBe("42501");
    expect(await try1("X", N)).toBe("42501");
    expect(await try1("TL", N)).toBe("ok");
    // The earlier, closed listing of P's unit: P records and removes there too (d-20261205T000424Z-17).
    const old = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X0, input));
    expect(await as(w, "LA", w.A, (c) => list(c, X0))).toHaveLength(1);
    expect(await as(w, "LA", w.A, (c) => remove(c, w, "LA", old.ownerId))).toBe(1);
    expect(await as(w, "LA", w.A, (c) => list(c, X0))).toEqual([]);
  });
});

describe("gỡ", () => {
  it("gỡ: removal sets removed_at and removed_by and keeps the contact; a removed owner gives no number and no mark; recording the number again links the same contact", async () => {
    const { w, X } = await make("go");
    const one = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    const two = await as(w, "LA", w.A, (c) =>
      record(c, w, "LA", w.A, X, {
        fullName: "[Tên] Chủ 02",
        phone: "0900000013",
        type: "Landlord",
      }),
    );
    expect(await as(w, "LA", w.A, (c) => list(c, X))).toHaveLength(2);
    expect(await as(w, "LA", w.A, (c) => remove(c, w, "LA", one.ownerId))).toBe(1);
    const { rows } = await w.db.owner.query<{ removed_by: string; at: boolean }>(
      "select removed_by, removed_at is not null as at from listing_owners where id = $1",
      [one.ownerId],
    );
    expect(rows).toEqual([{ removed_by: w.id.LA, at: true }]);
    expect(await n(w, "select count(*) as n from contacts where id = $1", [one.contactId])).toBe(1);
    expect((await as(w, "LA", w.A, (c) => list(c, X))).map((o) => o.id)).toEqual([two.ownerId]);
    // Reveal of the removed owner: nothing, no mark.
    expect(await as(w, "LA", w.A, (c) => reveal(c, w, "LA", w.A, one.ownerId))).toBeNull();
    expect(await n(w, "select count(*) as n from owner_phone_reveals")).toBe(0);
    // Removing again changes nothing; only removed_at and removed_by may change.
    expect(await as(w, "LA", w.A, (c) => remove(c, w, "LA", one.ownerId))).toBe(0);
    expect(
      await outcome(
        as(w, "LA", w.A, (c) =>
          c.query(
            "update listing_owners set contact_id = $2, removed_at = now(), removed_by = $3 where id = $1",
            [two.ownerId, one.contactId, w.id.LA],
          ),
        ),
      ),
    ).toBe("42501");
    // No role deletes a link or a contact.
    expect(
      await outcome(
        as(w, "LA", w.A, (c) => c.query("delete from listing_owners where id = $1", [two.ownerId])),
      ),
    ).toBe("42501");
    expect(
      await outcome(
        as(w, "TL", w.A, (c) => c.query("delete from contacts where id = $1", [two.contactId])),
      ),
    ).toBe("42501");
    // The same person again on X: the same contact, a new link.
    const again = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    expect(again.linkedExisting).toBe(true);
    expect(again.contactId).toBe(one.contactId);
    expect(again.ownerId).not.toBe(one.ownerId);
  });
});

describe("sàn khác", () => {
  it("sàn khác: B's team lead reads none of A's three tables, adds and removes nothing of A, and A's rows stay the same", async () => {
    const { w, X, Z } = await make("san_khac");
    const r = await as(w, "LA", w.A, (c) => record(c, w, "LA", w.A, X, OWNER_01));
    await as(w, "LA", w.A, (c) => reveal(c, w, "LA", w.A, r.ownerId));
    const snapshot = async () =>
      (
        await w.db.owner.query(
          `select (select count(*) from contacts where company_id = $1)::int as c,
                  (select count(*) from listing_owners where company_id = $1 and removed_at is null)::int as o,
                  (select count(*) from owner_phone_reveals where company_id = $1)::int as r`,
          [w.A],
        )
      ).rows[0];
    const before = await snapshot();
    expect(before).toEqual({ c: 1, o: 1, r: 1 });
    const seen = await asPerson(w, "Y", w.B, async (c) => ({
      owners: (await c.query("select id from listing_owners where company_id = $1", [w.A])).rows
        .length,
      contacts: (await c.query("select id from contacts where company_id = $1", [w.A])).rows.length,
      byId: (await c.query("select id from listing_owners where id = $1", [r.ownerId])).rows.length,
      lookup: (
        (await c.query("select app.contact_for_phone('0900000012') as id")).rows[0] as {
          id: string | null;
        }
      ).id,
    }));
    expect(seen).toEqual({ owners: 0, contacts: 0, byId: 0, lookup: null });
    expect(
      await outcome(as(w, "Y", w.B, (c) => c.query("select id from owner_phone_reveals"))),
    ).toBe("42501");
    // Writes: in A's name (row rules), in B's name on A's listing (the company key), and a removal by id.
    // B's own contact (the same number, on B's listing Z), to point at A's listing in B's name.
    const ofB = await as(w, "Y", w.B, (c) => record(c, w, "Y", w.B, Z, OWNER_01));
    const ins = (company: string, contactId: string) =>
      outcome(
        as(w, "Y", w.B, (c) =>
          c.query(
            `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
             values ($1, $2, $3, 'Landlord', $4)`,
            [company, contactId, X, w.id.Y],
          ),
        ),
      );
    expect(await ins(w.A, r.contactId)).toBe("42501");
    expect(await ins(w.A, ofB.contactId)).toBe("42501");
    expect(await ins(w.B, ofB.contactId)).toBe("23503");
    expect(await as(w, "Y", w.B, (c) => remove(c, w, "Y", r.ownerId))).toBe(0);
    expect(await as(w, "Y", w.B, (c) => reveal(c, w, "Y", w.B, r.ownerId))).toBeNull();
    expect(
      await outcome(
        as(w, "Y", w.B, (c) =>
          c.query(
            "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)",
            [w.A, X, r.contactId, w.id.Y],
          ),
        ),
      ),
    ).toBe("42501");
    expect(await snapshot()).toEqual(before);
  });
});

// ---- vai công khai (E8): on a cluster of this file's own, set up like Supabase (the three roles exist there only).

const PUBLIC_ROLES = ["anon", "authenticated", "service_role"] as const;
const NEW_TABLES = ["contacts", "listing_owners", "owner_phone_reveals"] as const;
const PRIVILEGES = ["SELECT", "INSERT", "UPDATE", "DELETE"] as const;

async function publicCells(c: pg.Client): Promise<string[]> {
  const open: string[] = [];
  for (const role of PUBLIC_ROLES)
    for (const table of NEW_TABLES)
      for (const p of PRIVILEGES) {
        const { rows } = await c.query<{ v: boolean }>(
          p === "DELETE"
            ? "select has_table_privilege($1, $2, $3) as v"
            : "select has_table_privilege($1, $2, $3) or has_any_column_privilege($1, $2, $3) as v",
          [role, `public.${table}`, p],
        );
        if (rows[0]!.v) open.push(`${role} ${p} ${table}`);
      }
  return open;
}

describe("vai công khai", () => {
  let cluster: OwnCluster | undefined;
  let owner: pg.Client | undefined;

  beforeAll(async () => {
    cluster = await startOwnCluster(ROOT, "so-chu-nha");
    const admin = new pg.Client({ connectionString: cluster.url("postgres") });
    await admin.connect();
    try {
      await admin.query(
        "create role anon nologin; create role authenticated nologin; create role service_role nologin;",
      );
      await admin.query("create database chu_nha_cong_khai");
    } finally {
      await admin.end();
    }
    owner = new pg.Client({ connectionString: cluster.url("chu_nha_cong_khai") });
    await owner.connect();
    await owner.query(`
      grant usage on schema public to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
      alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
    `);
    const dir = tempDir("migrations-");
    try {
      for (const f of readdirSync(join(ROOT, "db/migrations")))
        cpSync(join(ROOT, "db/migrations", f), join(dir, f));
      execFileSync("bash", [join(ROOT, "db/scripts/migrate.sh"), "chu_nha_cong_khai"], {
        env: { ...process.env, PSQL: `${cluster.psqlInside} -U postgres`, MIGRATIONS_DIR: dir },
        stdio: "pipe",
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  afterAll(async () => {
    await owner?.end().catch(() => {});
    cluster?.remove();
  });

  it("vai công khai: anon, authenticated, service_role hold none of select, insert, update, delete on the three tables (36 cells written in advance)", async () => {
    expect(PUBLIC_ROLES.length * NEW_TABLES.length * PRIVILEGES.length).toBe(36);
    expect(await publicCells(owner!)).toEqual([]);
    for (const role of PUBLIC_ROLES) {
      const { rows } = await owner!.query<{ v: boolean }>(
        "select has_function_privilege($1, 'app.contact_for_phone(text)', 'EXECUTE') or has_function_privilege($1, 'app.listing_kept_by_me(uuid)', 'EXECUTE') as v",
        [role],
      );
      expect(rows[0]!.v, `${role} runs an owner function`).toBe(false);
    }
  });

  it("vai công khai: positive control — a select granted to anon on contacts is named", async () => {
    await owner!.query("begin");
    try {
      await owner!.query("grant select on contacts to anon");
      expect(await publicCells(owner!)).toEqual(["anon SELECT contacts"]);
    } finally {
      await owner!.query("rollback");
    }
  });
});
