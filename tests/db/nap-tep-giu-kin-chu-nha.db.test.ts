// Row nap-tep-giu-kin-chu-nha, evals E6 and E7 (AC-6, AC-7) on this lane's Postgres: the routes of /api/v1/imports
// through the real handlers, the identity door and withCompany under the API role that does not own the tables. What a
// person must not find is looked for in every column of every table of a company, listed from the catalog, so a table
// added later is searched without an edit here. Each block ends with a control the same search does find.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { addField, saveTemplate } from "@/modules/company-config/store";
import { NO_CHOICES, type Choices, type MarkedTable, type Target } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { listingIdOf } from "@/modules/imports/server";
import { pasteTable, type PasteColumn } from "@/modules/imports/ui/paste-add-plan";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3496";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

interface Table {
  headers: string[];
  rows: string[][];
}

/** Company A of the shared world with the sample catalog, and its list agent signed in at the import's routes. */
async function importWorld(suffix: string) {
  const w = await world(`giu_kin_${suffix}`);
  worlds.push(w);
  const owner = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-giu-kin", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));

  const email = w.email.LA;
  await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const code = sent.sent.find((m) => m.email === email)?.text.match(/\b\d{6}\b/)?.[0];
  const session = await auth.verifyCode(
    req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code }),
  );
  const cookie = (session.headers.get("set-cookie") ?? "").split(";")[0]!;

  const preview = async (t: Table, choices: Choices) => {
    const res = await h.preview(req(`${URL_}/preview`, "POST", { ...t, choices }, cookie));
    expect(res.status).toBe(200);
    return (await res.json()) as MarkedTable;
  };
  const open = async (t: Table, choices: Choices, seen: MarkedTable) => {
    const expected = { ...seen.counts, createCount: seen.createCount };
    const body = { ...t, choices, fileName: "giu-kin.xlsx", sheetName: "Trang tính1", expected };
    const res = await h.open(req(URL_, "POST", body, cookie));
    const answer = (await res.json()) as { id?: string; error?: string };
    return { status: res.status, id: answer.id ?? "", error: answer.error };
  };
  /** The one batch of the file; it carries every cell of the columns that become new fields, as the screen sends it. */
  const batch = async (id: string, t: Table, choices: Choices, seen: MarkedTable) => {
    const fresh = seen.columns.filter((c) => c.target && "newField" in c.target);
    const allNewFieldCells = Object.fromEntries(
      t.rows.flatMap((r, i) => fresh.map((c) => [`${i}:${c.index}`, r[c.index] ?? ""])),
    );
    const body = { ...t, choices, batchNo: 0, rowOffset: 0, last: true, allNewFieldCells };
    const res = await h.batch(req(`${URL_}/${id}/batches`, "POST", body, cookie), id);
    const answer = (await res.json()) as { created?: number; error?: string };
    return { status: res.status, created: answer.created, error: answer.error };
  };
  /** Preview, open and write, as the screen does; a refused open stops there. */
  const apply = async (t: Table, choices: Choices) => {
    const seen = await preview(t, choices);
    const opened = await open(t, choices, seen);
    if (opened.status !== 201) return { ...opened, created: undefined };
    return { ...(await batch(opened.id, t, choices, seen)), id: opened.id };
  };
  /** Codes of the sample catalog, so the rows become listings of catalog units. */
  const codes = (
    await owner.query<{ value: string }>(
      `select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_'
        order by value limit 6`,
    )
  ).rows.map((r) => r.value);
  const count = async (table: "listings" | "import_runs" | "company_fields") =>
    (
      await owner.query<{ n: number }>(
        `select count(*)::int as n from ${table} where company_id = $1`,
        [w.A],
      )
    ).rows[0]!.n;
  return { w, owner, codes, preview, open, batch, apply, count };
}
type Env = Awaited<ReturnType<typeof importWorld>>;

const squeezed = (text: string) => text.toLowerCase().replace(/[\s.]/g, "");

/**
 * Where any of these texts stands in the company's data, as «table.column»: every column of every table that has
 * `company_id`, read as the owner of the tables. Letter case, spaces and dots do not hide a text.
 */
async function findInCompany(e: Env, texts: readonly string[]): Promise<string[]> {
  const tables = (
    await e.owner.query<{ name: string; full: string }>(
      `select c.relname as name, format('%I.%I', n.nspname, c.relname) as full
         from pg_class c join pg_namespace n on n.oid = c.relnamespace
         join pg_attribute a on a.attrelid = c.oid and a.attname = 'company_id' and not a.attisdropped
        where c.relkind in ('r', 'p') and n.nspname not in ('pg_catalog', 'information_schema')
        order by 1`,
    )
  ).rows;
  // The search itself is alive: it goes through the tables an import writes.
  expect(tables.map((t) => t.name)).toEqual(
    expect.arrayContaining(["listings", "import_runs", "company_fields", "company_pending_units"]),
  );
  const found: string[] = [];
  for (const t of tables) {
    const { rows } = await e.owner.query<{ key: string }>(
      `select distinct f.key from ${t.full} r, jsonb_each_text(to_jsonb(r)) f
        where exists (select from unnest($1::text[]) x
                       where position(x in regexp_replace(lower(f.value), '[[:space:].]', '', 'g')) > 0)
        order by 1`,
      [texts.map(squeezed)],
    );
    found.push(...rows.map((r) => `${t.name}.${r.key}`));
  }
  return found;
}

const NAMES = ["[Tên] Bên Giao Một", "[Tên] Bên Giao Hai", "[Tên] Bên Giao Ba"];
const PHONES = ["0900 000 041", "0900 000 042", "0900 000 043"];
/** A phone is looked for without its first digit, so the same number written with a country code is found too. */
const PERSONAL = [...NAMES, ...PHONES.map((p) => p.slice(1))];

describe("E6 · a file with glued owner headers", () => {
  /** Three rows; the third names the unit of the first, so it is not imported and its cells are kept as written. */
  const file = (e: Env, nameHeader: string, phoneHeader: string): Table => ({
    headers: ["Mã căn", "Giá bán", nameHeader, phoneHeader],
    rows: [0, 1, 0].map((unit, i) => [e.codes[unit]!, "4,5 tỷ", NAMES[i]!, PHONES[i]!]),
  });

  it("E6 · no name and no phone is in any table of the company, the row left out included; no field is made", async () => {
    const e = await importWorld("kin");
    const t = file(e, "Tên chủnhà", "Sốđiện thoại");
    const applied = await e.apply(t, NO_CHOICES);
    expect([applied.status, applied.created]).toEqual([200, 2]);
    expect(await findInCompany(e, PERSONAL)).toEqual([]);
    expect(await e.count("company_fields")).toBe(0);
    // The row left out is on the record: its price is kept, so the search had a row of that kind to go through.
    expect(await findInCompany(e, ["4,5 tỷ"])).toContain("import_runs.kept");
  });

  it("E6 · a request that forces the column into a field is refused at the open and at the batch", async () => {
    const e = await importWorld("ep");
    await e.owner.query(
      `insert into company_fields (company_id, code, name, kind, position) values ($1, 'co_san', 'Có sẵn', 'text', 0)`,
      [e.w.A],
    );
    const t = file(e, "Tên chủnhà", "Sốđiện thoại");
    const seen = await e.preview(t, NO_CHOICES);
    const good = await e.open(t, NO_CHOICES, seen);
    expect(good.status).toBe(201);
    const targets: Target[] = [
      { standard: "Listing.listPrice" },
      { newField: { name: "Số liên hệ", kind: "text", options: [] } },
      { custom: "co_san" },
    ];
    for (const col of [2, 3])
      for (const target of targets) {
        const forced: Choices = { ...NO_CHOICES, columns: { [col]: { target } } };
        const opened = await e.open(t, forced, seen);
        const written = await e.batch(good.id, t, forced, seen);
        expect([opened.status, opened.error, written.status, written.error]).toEqual([
          422,
          "owner-column",
          422,
          "owner-column",
        ]);
      }
    expect(await e.count("listings")).toBe(0);
    expect(await e.count("import_runs")).toBe(1);
    expect(await e.count("company_fields")).toBe(1);
    expect(await findInCompany(e, PERSONAL)).toEqual([]);
  });

  it("E6 · red: the same names and phones under ordinary headers are found, on the listing and on the row left out", async () => {
    const e = await importWorld("doi_chung");
    const t = file(e, "Tên khách xem", "Mã đối chiếu");
    expect((await e.apply(t, NO_CHOICES)).status).toBe(200);
    const places = expect.arrayContaining(["import_runs.kept", "listings.custom_fields"]);
    expect(await findInCompany(e, NAMES)).toEqual(places);
    // The phones on their own, so the search of a number is known to find one.
    expect(await findInCompany(e, PERSONAL.slice(NAMES.length))).toEqual(places);
  });
});

describe("E7 · a company the version of before let the column into", () => {
  const GLUED = "SĐTchủnhà";
  const BANK = "Ngân hàng";
  const BANKS = ["[Ngân hàng] Một", "[Ngân hàng] Hai"];
  const DROPPED: Choices = { ...NO_CHOICES, columns: { 1: { target: { skip: true } } } };

  /**
   * The field and the template that version left behind, written by the functions that wrote them then: the glued column
   * goes into a field of its own.
   */
  async function seeded(suffix: string) {
    const e = await importWorld(suffix);
    const asAdmin = <T>(fn: Parameters<typeof withCompany<T>>[2]) =>
      withCompany<T>(e.w.pool, { userId: e.w.id.CA, companyId: e.w.A }, fn);
    const field = async (name: string) => {
      const made = await addField(asAdmin, { name, kind: "text", options: [] }, []);
      expect(made.ok).toBe(true);
      return made.ok ? made.id! : "";
    };
    const [glued, bank] = [await field(GLUED), await field(BANK)];
    const saved = await saveTemplate(asAdmin, {
      name: "Mẫu cũ",
      headers: ["Mã căn", GLUED, BANK],
      columns: [{ standard: "Unit.unitNumber" }, { custom: glued }, { custom: bank }],
    });
    expect(saved.ok).toBe(true);
    return { ...e, glued, bank };
  }

  it("E7 · the same kind of file waits for one answer, and dropping the column lets it in", async () => {
    const e = await seeded("nap_lai");
    const t: Table = {
      headers: ["Mã căn", GLUED, BANK],
      rows: BANKS.map((bank, i) => [e.codes[i]!, PHONES[i]!, bank]),
    };
    const seen = await e.preview(t, NO_CHOICES);
    expect(seen.columns.map((c) => [c.why, c.mark])).toEqual([
      ["template", "keep"],
      ["owner-column", "block"],
      ["template", "keep"],
    ]);
    const plain = await e.open(t, NO_CHOICES, seen);
    expect([plain.status, plain.error]).toEqual([400, "blocked-cells"]);
    expect([await e.count("import_runs"), await e.count("listings")]).toEqual([0, 0]);

    const applied = await e.apply(t, DROPPED);
    expect([applied.status, applied.created]).toEqual([200, 2]);
    expect(await findInCompany(e, PERSONAL)).toEqual([]);
    // The control: the other column of the same template is written.
    expect(await findInCompany(e, BANKS)).toContain("listings.custom_fields");
  });

  it("E7 · a block pasted over the column adds every row, and every other cell reads back as pasted", async () => {
    const e = await seeded("dan");
    const columns: PasteColumn[] = [
      { field: "Listing.unitNumber", header: "Mã căn" },
      { field: "Listing.standardStatus", header: "Trạng thái" },
      { field: "Listing.listPrice", header: "Giá" },
      { field: `custom.${e.glued}`, header: GLUED, custom: e.glued },
      { field: `custom.${e.bank}`, header: BANK, custom: e.bank },
    ];
    const plan = pasteTable(columns, [
      [e.codes[0]!, "Đang bán", "4,65 tỷ", PHONES[0]!, BANKS[0]!],
      [e.codes[1]!, "Đang bán", "3,2 tỷ", PHONES[1]!, BANKS[1]!],
    ]);
    const t: Table = { headers: plan.headers, rows: plan.rows };

    // Red: the plan of before pinned the old field, and the server refuses the whole paste.
    const target: Target = { custom: e.glued };
    const before: Choices = {
      ...plan.choices,
      columns: { ...plan.choices.columns, 3: { target, learnLabel: false } },
    };
    const refused = await e.open(t, before, await e.preview(t, before));
    expect([refused.status, refused.error]).toEqual([422, "owner-column"]);

    const applied = await e.apply(t, plan.choices);
    expect([applied.status, applied.created]).toEqual([200, 2]);
    const { rows } = await e.owner.query(
      `select l.standard_status as status, l.list_price::text as price, l.custom_fields as fields, u.upi, c.upi as asked
         from unnest($2::text[], $3::text[]) with ordinality as x (id, code, n)
         join listings l on l.id::text = x.id and l.company_id = $1
         join listing_units u on u.listing_id = l.id
         join catalog_aliases a on a.kind = 'ma_goc' and a.value = x.code
         join catalog_units c on c.unit_key = a.object_key
        order by x.n`,
      [e.w.A, [0, 1].map((r) => listingIdOf(applied.id, r)), plan.rows.map((r) => r[0])],
    );
    expect(
      rows.map((r) => ({ ...r, onItsUnit: r.upi === r.asked, upi: undefined, asked: undefined })),
    ).toEqual([
      {
        status: "Active",
        price: "4650000000",
        fields: { [e.bank]: BANKS[0] },
        onItsUnit: true,
      },
      {
        status: "Active",
        price: "3200000000",
        fields: { [e.bank]: BANKS[1] },
        onItsUnit: true,
      },
    ]);
    expect(await findInCompany(e, PERSONAL)).toEqual([]);
  });
});
