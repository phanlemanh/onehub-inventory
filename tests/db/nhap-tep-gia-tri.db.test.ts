// E4, E5 and E6 of row NT-C (nap-tep-doc-dung-gia-tri; AC-5, AC-6, AC-7) on this lane's Postgres: whole files through the
// real handlers of /api/v1/imports, the identity door and withCompany under a role that owns no table. What was written
// is read back as the owner, never from the answer of the door.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { fold } from "@/modules/company-config";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import {
  ASKED_REASONS,
  NO_CHOICES,
  PUT_IN_LISTING,
  readTable,
  valueKey,
  type Choices,
  type MarkedTable,
} from "@/modules/imports";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";

const DIR = join(process.cwd(), "tests/fixtures/nhap-excel/gia-tri");
type Read = [mark: string, value: unknown, why: string];
const KEY = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as {
  readOn: string;
  files: Record<
    string,
    {
      rows: number;
      columns: Record<string, Record<string, Read>>;
      /** The rows (1-based) that stand for one unit, the rows left out of them, and the cells asked for a reason. */
      repeated: { rows: number[] }[];
      left: number[];
      reasons: { why: string; cells: number; rows: number[] }[];
    }
  >;
};

const worlds: World[] = [];
afterEach(async () => {
  vi.useRealTimers();
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3485";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
/** The machine's clock for the import alone; sessions and rows keep the database's own. */
const clock = (at: string) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(at) });
const NOON = `${KEY.readOn}T12:00:00+07:00`;

async function setUp(suffix: string) {
  const w = await world(`nhap_tep_gia_tri_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  // A list agent of the second company, so one file can be imported into two companies.
  await w.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
    [w.B, w.id.LA],
  );
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-gia-tri", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createImportsHandlers({ door, withCompany });
  const cookieOf = async (company: string) => {
    const email = w.email.LA;
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const chosen = await auth.chooseCompany(
      req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
    );
    expect(chosen.status).toBe(200);
    return cookie;
  };
  return { w, h, cookieOf };
}
type Env = Awaited<ReturnType<typeof setUp>>;
interface Sheet {
  headers: string[];
  rows: string[][];
}

async function preview(e: Env, cookie: string, t: Sheet, choices: Choices) {
  const res = await e.h.preview(req(`${URL_}/preview`, "POST", { ...t, choices }, cookie));
  expect(res.status).toBe(200);
  return (await res.json()) as MarkedTable;
}

async function open(e: Env, cookie: string, t: Sheet, choices: Choices, m: MarkedTable) {
  const res = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...t,
        choices,
        fileName: "gia-tri.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      cookie,
    ),
  );
  const body = (await res.json()) as { id?: string; error?: string };
  return { status: res.status, id: body.id ?? "", error: body.error };
}

/** Sends one batch as the screen does: the last one carries the cells of the new fields. */
async function sendBatch(
  e: Env,
  cookie: string,
  t: Sheet,
  choices: Choices,
  m: MarkedTable,
  id: string,
  b: number,
) {
  const last = (b + 1) * BATCH_ROWS >= t.rows.length;
  const fresh = m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
  const res = await e.h.batch(
    req(
      `${URL_}/${id}/batches`,
      "POST",
      {
        headers: t.headers,
        rows: t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
        choices,
        batchNo: b,
        rowOffset: b * BATCH_ROWS,
        last,
        ...(last
          ? {
              allNewFieldCells: Object.fromEntries(
                t.rows.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])),
              ),
            }
          : {}),
      },
      cookie,
    ),
    id,
  );
  const body = (await res.json()) as { created?: number; error?: string };
  return { status: res.status, ...body };
}

async function applyFile(e: Env, cookie: string, t: Sheet, choices: Choices, refused = "opened") {
  const m = await preview(e, cookie, t, choices);
  const o = await open(e, cookie, t, choices, m);
  expect(o.status, `${refused}: ${o.error ?? ""}`).toBe(201);
  let created = 0;
  for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
    const r = await sendBatch(e, cookie, t, choices, m, o.id, b);
    expect(r.status, r.error).toBe(200);
    created += r.created!;
  }
  return { m, id: o.id, created };
}

interface KeptRow {
  row: number;
  header: string;
  raw: string;
  why: string;
}
const keptOf = async (e: Env, id: string) =>
  (
    await e.w.db.owner.query<{ kept: KeptRow[] }>("select kept from import_runs where id = $1", [
      id,
    ])
  ).rows[0]!.kept;

async function fileOf(name: string): Promise<Sheet> {
  const t = await readTable(new Blob([readFileSync(join(DIR, name))]), name);
  if (!t.ok) throw new Error(`${name}: ${t.problem}`);
  return { headers: t.headers, rows: t.rows };
}

/**
 * Every column of text, of json, of a list or of numbers, of every table that carries a company: the list comes from the database,
 * so a table added later is searched too. Signs people put between digits are taken out before the search.
 */
async function placesHolding(e: Env, needles: readonly string[]): Promise<string[]> {
  const o = e.w.db.owner;
  const columns = (
    await o.query<{ s: string; t: string; c: string }>(
      `select c.table_schema as s, c.table_name as t, c.column_name as c
         from information_schema.columns c
         join information_schema.tables b using (table_schema, table_name)
        where b.table_type = 'BASE TABLE' and c.table_schema not in ('pg_catalog', 'information_schema')
          and (c.data_type in ('text', 'character varying', 'json', 'jsonb', 'numeric', 'bigint', 'integer',
                               'double precision') or c.data_type = 'ARRAY')
          and exists (select from information_schema.columns k
                       where k.table_schema = c.table_schema and k.table_name = c.table_name
                         and k.column_name = 'company_id')
        order by 1, 2, 3`,
    )
  ).rows;
  expect(columns.length, "columns searched").toBeGreaterThan(30);
  const found: string[] = [];
  for (const { s, t, c } of columns) {
    const { rows } = await o.query<{ needle: string }>(
      `select distinct n as needle from "${s}"."${t}" x, unnest($1::text[]) n
        where position(lower(n) in lower(x."${c}"::text)) > 0
           or (n ~ '^[0-9]+$' and position(n in regexp_replace(x."${c}"::text, '[^0-9a-zA-Z;:"]', '', 'g')) > 0)`,
      [needles],
    );
    found.push(...rows.map((r) => `${t}.${c} «${r.needle}»`));
  }
  return found;
}

describe("personal data stays out", () => {
  const PHONES = [
    ["0900000001", "900000001"],
    ["0900–000–002", "900000002"],
    ["+84 900 000 003", "900000003"],
    ["900000004", "900000004"],
    ["024 0000 0000", "40000000"],
    ["Nhà đẹp, gọi 0900.000.005", "900000005"],
    // Grouped another way, or with the country code alone (S4 round 1, t1 and t5).
    ["0 900 000 006", "900000006"],
    ["(0)900 000 007", "900000007"],
    ["84 900 000 008", "900000008"],
    ["Zalo 84900000009", "900000009"],
    ["liên hệ 900000011", "900000011"],
    ["0900,000,012", "900000012"],
    ["Zalo 84/900/000/013", "900000013"],
    // Two numbers run together, nobody asked about them (AC-5 b).
    ["900.000.014.900.000.015", "900000015"],
  ] as const;
  /** All their digits there, written the usual way: out whatever the answer (AC-5 a). */
  const SURE = new Set<string>([
    "0900000001",
    "0900–000–002",
    "+84 900 000 003",
    "024 0000 0000",
    "Nhà đẹp, gọi 0900.000.005",
  ]);
  const ADDRESSES = [
    ["Số 12 ngõ 34 phố [Tên]", "ngõ 34 phố"],
    ["56 đường [Tên], phường [Tên]", "56 đường"],
  ] as const;
  const NEEDLES = [...PHONES, ...ADDRESSES].map(([, needle]) => needle);
  const TEXTS = [...PHONES, ...ADDRESSES].map(([text]) => text);
  const HEADERS = ["Mã căn", "Toà", "Giá chào", "Diện tích", "Ghi chú", "Kiểu căn"];
  const S = (standard: string) => ({ target: { standard }, learnLabel: false });
  const N = (name: string, kind: string, options: string[]) => ({
    target: { newField: { name, kind, options } },
    learnLabel: false,
  });
  const COLUMNS = {
    0: S("unitCode"),
    1: S("Unit.buildingName"),
    2: S("Listing.listPrice"),
    3: S("Unit.livingArea"),
    4: N("Ghi chú", "text", []),
    5: N("Kiểu căn", "single_select", ["Căn góc", "Căn giữa", TEXTS[5]!]),
  } as unknown as Choices["columns"];
  // The note also holds digits with signs between them, a round sum and no phone: the search must find them with the signs taken out.
  const PLAIN = [
    "",
    "[MAU] Toà",
    "4,65 tỷ",
    "75,2",
    "DAUVET 123.456.789.012.000 đ căn góc",
    "Căn góc",
  ];
  const why = (text: string) =>
    !PHONES.some(([t]) => t === text)
      ? "address-in-cell"
      : SURE.has(text)
        ? "phone-in-cell"
        : "phone-maybe";
  const DOUBT = "Cọc 750.500.500";
  const LEFT_DOUBT = "900500501";

  it("in no text of any table of the company, whatever the request asks to remember", async () => {
    const e = await setUp("nguoi");
    const cookie = await e.cookieOf(e.w.A);
    const unitKey = (
      await e.w.db.owner.query<{ unit_key: string }>("select unit_key from catalog_units limit 1")
    ).rows[0]!.unit_key;
    // Each text in each column, a row of its own; then each text as a unit code.
    const rows = [
      ...TEXTS.flatMap((text, i) =>
        [1, 2, 3, 4, 5].map((j) =>
          PLAIN.map((c, k) => (k === 0 ? `MOI-${i}${j}` : k === j ? text : c)),
        ),
      ),
      ...TEXTS.map((text) => PLAIN.map((c, k) => (k === 0 ? text : c))),
      PLAIN.map((c, k) => (k === 0 ? "MOI-99" : c)),
      PLAIN.map((c, k) => (k === 0 ? "MOI-98" : k === 4 ? DOUBT : c)),
    ];
    // The price column is answered in digits: the code before the row made NaN of any other answer and the batch failed
    // on it, so a red there said nothing of the search below.
    // In the note column a sure phone or an address is answered «Đưa vào tin»: the server ignores it (AC-5 a).
    const answerFor = (j: number, text: string) =>
      j === 5
        ? "Căn góc"
        : j === 2
          ? text.replace(/\D/g, "")
          : j === 4 && why(text) !== "phone-maybe"
            ? PUT_IN_LISTING
            : text;
    const choices: Choices = {
      ...NO_CHOICES,
      columns: COLUMNS,
      values: Object.fromEntries([
        [valueKey(4, DOUBT), { value: PUT_IN_LISTING, remember: false }],
        ...TEXTS.flatMap((text) =>
          [0, 1, 2, 3, 4, 5].flatMap((j) => [
            [valueKey(j, text), { value: answerFor(j, text), remember: true }],
            [valueKey(j, "Căn góc"), { value: text, remember: true }],
          ]),
        ),
      ]),
      units: Object.fromEntries(
        TEXTS.map((text, i) => [
          fold(text),
          i === 1 ? { unitKey, remember: true } : { pending: true as const },
        ]),
      ),
    };
    const t = { headers: HEADERS, rows };
    const first = await applyFile(e, cookie, t, choices);
    expect(await placesHolding(e, NEEDLES), "personal data found in").toEqual([]);

    // The search finds what is there: a mark in an ordinary cell, and the words around a masked phone.
    expect(await placesHolding(e, ["DAUVET"])).toContain("listings.custom_fields «DAUVET»");
    expect(await placesHolding(e, ["Nhà đẹp"])).toContain("import_runs.kept «Nhà đẹp»");
    // A doubt a person put in reaches its own listing whole.
    const doubt = await listingsOf(e, first.id, rows.length);
    expect(Object.values(doubt.get(rows.length)!.custom), "an ordinary note is lost").toContain(
      DOUBT,
    );
    expect(
      await placesHolding(e, ["123456789012"]),
      "the search misses digits with signs",
    ).toContain("listings.custom_fields «123456789012»");

    // Each of those cells is on the record: its row, its column and its reason.
    const kept = await keptOf(e, first.id);
    const wanted = rows.flatMap((r, i) =>
      r.flatMap((c, j) =>
        (TEXTS as readonly string[]).includes(c) ? [`${i} ${HEADERS[j]} ${why(c)}`] : [],
      ),
    );
    expect(wanted).toHaveLength(TEXTS.length * 6);
    const got = kept
      .filter((k) => ["phone-in-cell", "phone-maybe", "address-in-cell"].includes(k.why))
      .map((k) => `${k.row} ${k.header} ${k.why}`);
    expect(got.toSorted()).toEqual(wanted.toSorted());
    // A row whose unit code is personal data makes no listing and no pending unit.
    expect(first.created).toBe(TEXTS.length * 5 + 2);

    // Rows that make no listing keep their words too: one left out for its repeated code, one whose code is a day.
    const out = {
      headers: HEADERS,
      rows: [
        PLAIN.map((c, k) => (k === 0 ? "LAI-1" : c)),
        ["LAI-1", TEXTS[0]!, TEXTS[3]!, LEFT_DOUBT, TEXTS[5]!, ADDRESSES[0][0]],
        ["08/05/2026", "[MAU] Toà", "4,65 tỷ", TEXTS[1]!, ADDRESSES[1][0], "Căn giữa"],
      ],
    };
    const second = await applyFile(
      e,
      cookie,
      out,
      {
        ...NO_CHOICES,
        // A doubt put in on the row left out: no listing takes it, so the record masks it (the owner's choice, 18/12).
        values: { [valueKey(3, LEFT_DOUBT)]: { value: PUT_IN_LISTING, remember: false } },
        columns: {
          ...COLUMNS,
          4: { target: { custom: await codeOf(e, "Ghi chú") } },
          5: { target: { custom: await codeOf(e, "Kiểu căn") } },
        },
      },
      "repeated code blocks the import",
    );
    expect(second.created).toBe(1);
    expect(await placesHolding(e, NEEDLES), "personal data found in").toEqual([]);
    expect(await placesHolding(e, [LEFT_DOUBT]), "phone became a value").toEqual([]);
    const left = (await keptOf(e, second.id)).filter((k) => k.row > 0);
    expect(left.filter((k) => k.why.endsWith("-in-cell") || k.why === "phone-maybe")).toHaveLength(
      6,
    );
    expect(left).toHaveLength(12);
  }, 300_000);

  const codeOf = async (e: Env, name: string) =>
    (
      await e.w.db.owner.query<{ code: string }>(
        "select code from company_fields where company_id = $1 and name = $2",
        [e.w.A, name],
      )
    ).rows[0]!.code;
});

/** The listings of one import by the row of the file they came from (1-based), as the database holds them. */
async function listingsOf(e: Env, id: string, n: number) {
  const ids = Array.from({ length: n }, (_, i) => listingIdOf(id, i));
  const { rows } = await e.w.db.owner.query<{
    id: string;
    price: string | null;
    day: string | null;
    area: string | null;
    bedrooms: string | null;
    custom: Record<string, unknown>;
    unit: string | null;
    code: string | null;
    key: string | null;
    open: boolean | null;
  }>(
    `select l.id::text, l.list_price::text as price, l.living_area::text as area, l.bedrooms_total::text as bedrooms,
            (l.last_confirmed_at at time zone 'Asia/Ho_Chi_Minh')::date::text as day, l.custom_fields as custom,
            coalesce(u.upi, p.pending_unit_id::text) as unit, c.raw_code as code, k.unit_key as key, coalesce(u.open, p.open) as open
       from listings l
       left join listing_units u on u.listing_id = l.id
       left join listing_pending_units p on p.listing_id = l.id
       left join company_pending_units c on c.id = p.pending_unit_id
       left join catalog_units k on k.upi = u.upi
      where l.id::text = any($1)`,
    [ids],
  );
  return new Map(rows.map((r) => [ids.indexOf(r.id) + 1, r]));
}

describe("repeated unit code", () => {
  const PAIRS = [
    [3, 10],
    [5, 250],
    [7, 255],
  ] as const;

  it("makes one listing a unit, from the row taken, in whichever batch it stands", async () => {
    const e = await setUp("trung");
    const t = await fileOf("nhieu-lo.xlsx");
    const priceAt = t.headers.indexOf("Giá chào");
    const price = (row: number) =>
      String(KEY.files["nhieu-lo.xlsx"]!.columns["Giá chào"]![t.rows[row - 1]![priceAt]!]![1]);
    const companyA = await e.cookieOf(e.w.A);
    clock(NOON);
    const a = await applyFile(e, companyA, t, NO_CHOICES, "repeated code blocks the import");

    const check = async (id: string, taken: readonly number[], left: readonly number[]) => {
      const listings = await listingsOf(e, id, t.rows.length);
      for (const row of taken) {
        expect(listings.get(row)?.open, `row ${row} has no open listing`).toBe(true);
        expect(listings.get(row)!.price, `price of row ${row}`).toBe(price(row));
      }
      const kept = await keptOf(e, id);
      for (const row of left) {
        expect(listings.has(row), `second batch made its own choice: row ${row}`).toBe(false);
        const cells = t.rows[row - 1]!.filter((c) => c.trim() !== "").length;
        expect(kept.filter((k) => k.row === row - 1)).toHaveLength(cells);
      }
      const units = [...listings.values()].map((l) => l.unit);
      expect(new Set(units).size, "one open listing a unit").toBe(units.length);
      return listings.size;
    };
    expect(
      await check(
        a.id,
        PAIRS.map(([first]) => first),
        PAIRS.map(([, later]) => later),
      ),
    ).toBe(a.m.createCount);
    expect(a.created).toBe(a.m.createCount);
    expect(a.m.createCount).toBe(t.rows.length - 3);
    const pending = await e.w.db.owner.query(
      "select from company_pending_units where company_id = $1 and lower(raw_code) = 'gt-007'",
      [e.w.A],
    );
    expect(pending.rowCount).toBe(1);

    // A batch already written, sent again: the same answer, nothing written twice.
    const again = await sendBatch(e, companyA, t, NO_CHOICES, a.m, a.id, 0);
    expect(again.status).toBe(200);
    expect((await listingsOf(e, a.id, t.rows.length)).size).toBe(a.created);

    // Another company, the rows of the second batch picked: the first batch leaves rows 5 and 7 out.
    vi.useRealTimers();
    const companyB = await e.cookieOf(e.w.B);
    clock(NOON);
    const picked: Choices = {
      ...NO_CHOICES,
      values: {
        [valueKey(0, "op1/S1.01-0501")]: { value: "250", remember: false },
        [valueKey(0, "GT-007")]: { value: "255", remember: false },
      },
    };
    const b = await applyFile(e, companyB, t, picked, "repeated code blocks the import");
    expect(await check(b.id, [3, 250, 255], [10, 5, 7])).toBe(b.m.createCount);
    const learned = await e.w.db.owner.query(
      "select from company_value_aliases where company_id = $1 and field = 'unitCode'",
      [e.w.B],
    );
    expect(learned.rowCount).toBe(0);
  }, 300_000);
});

describe("answer key through the door", () => {
  /** The place on the listing each header of the fixtures is written to; a header not here is a field of the company. */
  const ON_LISTING: Record<string, "price" | "day" | "area" | "bedrooms"> = {
    "Giá chào": "price",
    "Ngày check": "day",
    "Diện tích": "area",
    "Phòng ngủ": "bedrooms",
  };

  type Listing = Awaited<ReturnType<typeof listingsOf>> extends Map<number, infer L> ? L : never;
  /** The unit the preview names for a row, beside the one its listing stands for: a new pending unit by its code. */
  const unitsOf = (named: MarkedTable["rows"][number]["unit"], l: Listing) => {
    if (!named) return { written: l.unit, shown: null };
    if ("newPending" in named) return { written: l.code, shown: named.newPending };
    if ("unitKey" in named) return { written: l.key, shown: named.unitKey };
    return { written: l.unit, shown: named.pendingUnitId };
  };

  async function writtenAsPreviewed(e: Env, t: Sheet, m: MarkedTable, id: string) {
    const listings = await listingsOf(e, id, t.rows.length);
    const kept = new Set((await keptOf(e, id)).map((k) => `${k.row} ${k.header}`));
    const compared = new Map<string, number>();
    const fields = new Map(
      (
        await e.w.db.owner.query<{ name: string; code: string }>(
          "select name, code from company_fields where company_id = $1",
          [e.w.A],
        )
      ).rows.map((f) => [f.name, f.code]),
    );
    const differs: string[] = [];
    const lost: string[] = [];
    t.rows.forEach((r, i) =>
      t.headers.forEach((header, j) => {
        if (r[j]!.trim() === "") return;
        const target = m.columns[j]!.target;
        if (target && "skip" in target) return;
        const cell = m.cells[i]![j]!;
        const l = listings.get(i + 1);
        const place = ON_LISTING[header];
        const code = fields.get(header);
        const unit = l && header === "Mã căn" ? unitsOf(m.rows[i]!.unit, l) : null;
        const value = !l ? null : place ? l[place] : code ? (l.custom[code] ?? null) : null;
        const written = unit ? unit.written : value;
        const asked = cell.mark === "ask" || !(place || code);
        const shown = unit ? unit.shown : l && !asked ? cell.value : null;
        if (String(written) !== String(shown))
          differs.push(`row ${i + 1} ${header}: ${String(written)}, shown ${String(shown)}`);
        else if (written !== null) compared.set(header, (compared.get(header) ?? 0) + 1);
        if (written === null && !kept.has(`${i} ${header}`)) lost.push(`row ${i + 1} ${header}`);
      }),
    );
    expect(differs, "written value differs from preview").toEqual([]);
    expect(lost, "cells neither a value nor kept").toEqual([]);
    // No column passes by having nothing to compare: each one that holds values was read back on some listing. «Toà» is
    // no value of a listing: its cells are counted above, among the kept ones.
    const silent = t.headers.filter((header, j) => {
      const target = m.columns[j]!.target;
      return target && !("skip" in target) && header !== "Toà" && !compared.has(header);
    });
    expect(silent, "columns never read back").toEqual([]);
    return listings;
  }

  function againstKey(file: string, t: Sheet, m: MarkedTable) {
    const wrong: string[] = [];
    let total = 0;
    for (const [header, byText] of Object.entries(KEY.files[file]!.columns)) {
      const j = t.headers.indexOf(header);
      t.rows.forEach((r, i) => {
        if (r[j]!.trim() === "") return;
        total += 1;
        const c = m.cells[i]![j]!;
        const got = JSON.stringify([c.mark, c.value, c.why]);
        if (got !== JSON.stringify(byText[r[j]!]))
          wrong.push(`row ${i + 1} ${header} «${r[j]}»: ${got}`);
      });
    }
    console.log(`cells right ${total - wrong.length}/${total} — ${file}`);
    expect(wrong, "answer key mismatch").toEqual([]);
    expect(total).toBeGreaterThan(30);
  }

  /** What the key says beside the values: the cells asked for each reason, the repeated codes and the rows left out. */
  function reasonsAgainstKey(file: string, m: MarkedTable) {
    const key = KEY.files[file]!;
    const rowsOf = (why: string) =>
      m.cells.flatMap((row, i) => row.filter((c) => c.why === why).map(() => i + 1));
    const got = ASKED_REASONS.flatMap((why) => {
      const rows = rowsOf(why);
      return rows.length > 0 ? [{ why, cells: rows.length, rows: [...new Set(rows)] }] : [];
    });
    expect(got, "answer key mismatch: reasons").toEqual(key.reasons);
    const repeated = m.questions.flatMap((q) =>
      q.kind === "unit-repeated" ? [{ rows: q.rows.map((r) => r + 1) }] : [],
    );
    expect(repeated, "answer key mismatch: repeated").toEqual(key.repeated);
    expect(rowsOf("duplicate-unit"), "answer key mismatch: left").toEqual(key.left);
  }

  it.each(Object.keys(KEY.files))(
    "%s: the key, the values written and every cell accounted for",
    async (file) => {
      const e = await setUp("dap_an");
      const cookie = await e.cookieOf(e.w.A);
      const t = await fileOf(file);
      expect(t.rows).toHaveLength(KEY.files[file]!.rows);
      clock(NOON);
      const r = await applyFile(e, cookie, t, NO_CHOICES);
      againstKey(file, t, r.m);
      reasonsAgainstKey(file, r.m);
      await writtenAsPreviewed(e, t, r.m, r.id);
      if (file === "sach.csv")
        expect(JSON.stringify(r.m), "the clean file reads as before the change").toBe(
          JSON.stringify(JSON.parse(readFileSync(join(DIR, "sach-truoc.json"), "utf8"))),
        );
    },
    300_000,
  );

  it("a file opened before midnight of New Year's Eve and ended after it keeps one year", async () => {
    const e = await setUp("giao_thua");
    const cookie = await e.cookieOf(e.w.A);
    const file = await fileOf("nhieu-lo.xlsx");
    const at = file.headers.indexOf("Ngày check");
    // «Ngày check» is never after today, so without its pin «07/05» read in 2027 steps back to 2026 by itself. A plain day
    // of the company does not: the same cells stand in such a column too, and only the pin keeps them in 2026.
    const OWN = "Ngày vào bảng";
    const t = {
      headers: [...file.headers, OWN],
      rows: file.rows.map((r) => [...r, r[at]!]),
    };
    const choices: Choices = {
      ...NO_CHOICES,
      columns: {
        [file.headers.length]: {
          target: { newField: { name: OWN, kind: "date", options: [] } },
          learnLabel: false,
        },
      },
    };
    clock("2026-12-31T23:50:00+07:00");
    const m = await preview(e, cookie, t, choices);
    const o = await open(e, cookie, t, choices, m);
    expect(o.status, o.error).toBe(201);
    expect((await sendBatch(e, cookie, t, choices, m, o.id, 0)).status).toBe(200);
    clock("2027-01-01T00:10:00+07:00");
    expect((await sendBatch(e, cookie, t, choices, m, o.id, 1)).status).toBe(200);
    const listings = await writtenAsPreviewed(e, t, m, o.id);
    // Rows 10 and 250 hold the same day, but stand for a unit another row took: they make no listing.
    const short = t.rows.flatMap((r, i) => (r[at] === "07/05" ? [i + 1] : []));
    expect(short.filter((row) => !listings.has(row))).toEqual([10, 250]);
    const own = (
      await e.w.db.owner.query<{ code: string }>(
        "select code from company_fields where company_id = $1 and name = $2",
        [e.w.A, OWN],
      )
    ).rows[0]!.code;
    const days = new Set(
      short.flatMap((row) => {
        const l = listings.get(row);
        return l ? [`${row <= BATCH_ROWS ? 1 : 2}: ${l.day} ${String(l.custom[own])}`] : [];
      }),
    );
    expect([...days].toSorted(), "the year of the day the import opened").toEqual([
      "1: 2026-05-07 2026-05-07",
      "2: 2026-05-07 2026-05-07",
    ]);
  }, 300_000);
});
