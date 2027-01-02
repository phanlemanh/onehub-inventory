// Record man-ket-neu-dong-bi-bo, eval E1: a batch answers which promised rows got no listing, and why. On this lane's
// Postgres, through the real doors: preview, open, batch, undo. The company's data changes between the opening of the
// import and one of its batches; a case that needs a state no door makes writes it as the owner and says so. One `it`
// for each numbered case of evals.yaml, or several under one number.
import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { label } from "@/modules/company-config";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { projectNameKey } from "@/modules/company-config/project-names";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES, type Choices, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import type { BatchAnswer, LeftOutRow } from "@/modules/imports/left-out";
import { BATCH_ROWS, listingIdOf, stillToCome } from "@/modules/imports/server";
import { previewImport } from "@/modules/imports/store";
import { createAddListingHandlers } from "@/modules/listings/add-listing";

import { asPerson, dropWorld, world, type Person } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const ORIGIN = "http://127.0.0.1:3486";
const SONG = "mau-song";
const DOI = "mau-doi";
/** Codes the reader takes for apartments; the catalog has none of them unless a case puts them there. */
const fill = (n: number, tower = "ZZ") =>
  Array.from(
    { length: n },
    (_, i) =>
      `${tower}1-${String(Math.floor(i / 40) + 1).padStart(2, "0")}.${String((i % 40) + 1).padStart(2, "0")}`,
  );

interface Table {
  rows: string[][];
  headers?: string[];
  choices?: Partial<Choices>;
  /** The project the whole file is said to be of. */
  project?: { choice: Record<string, string>; name: string };
  fileName?: string;
}
const HEADERS = [label("Unit"), label("ListPrice")];
const PRICE = "5,2 tỷ";
const sheet = (codes: readonly string[], more: Partial<Table> = {}): Table => ({
  rows: codes.map((c) => [c, PRICE]),
  ...more,
});
const IN_SONG = { project: { choice: { subdivisionKey: SONG }, name: "[MAU] Sông" } };

interface Sent {
  status: number;
  error?: string;
  answer: BatchAnswer;
  text: string;
}

async function office(suffix: string) {
  const w = await world(`bi_bo_${suffix}`);
  const mail = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-bi-bo", sender: mail.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const imports = keepingAll(createImportsHandlers({ door, withCompany }));
  const adding = createAddListingHandlers({ door, withCompany });
  const layer = createCompanyLayerHandlers({ door, withCompany });
  const sql = async <T extends Record<string, unknown>>(text: string, values: unknown[] = []) =>
    (await w.db.owner.query<T>(text, values)).rows;
  await sql(
    `insert into catalog_nodes (slug, name, node_type) values
       ($1, '[MAU] Sông', 'project'), ($2, '[MAU] Đồi', 'project')`,
    [SONG, DOI],
  );

  const request = (path: string, body: unknown, cookie?: string, method = "POST") =>
    new Request(`${ORIGIN}/api/v1/${path}`, {
      method,
      headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    });
  const cookies = new Map<string, string>();
  /** Y works in the other company, everyone else in A. */
  const cookieOf = async (who: Person) => {
    const known = cookies.get(who);
    if (known) return known;
    const email = w.email[who];
    await auth.requestCode(request("auth/code", { email }));
    const code = mail.sent.findLast((m) => m.email === email)?.text.match(/\b\d{6}\b/)?.[0];
    const signed = await auth.verifyCode(request("auth/session", { email, code }));
    const cookie = (signed.headers.get("set-cookie") ?? "").split(";")[0]!;
    const companyId = who === "Y" ? w.B : w.A;
    await auth.chooseCompany(request("auth/session/company", { companyId }, cookie, "PUT"));
    cookies.set(who, cookie);
    return cookie;
  };
  const post = async (path: string, body: unknown, who: Person) =>
    request(path, body, await cookieOf(who));
  const sound = async (res: Response, status = 200) => {
    expect(res.status, await res.clone().text()).toBe(status);
    return (await res.json()) as Record<string, unknown>;
  };

  let keys = 0;
  const key = (kind: string) => `${kind}_${String((keys += 1)).padStart(26, "0")}`;
  /** One catalog unit found by `codes`: an apartment is found with no project said, a house only inside its project. */
  const unit = async (project: string, codes: readonly string[], kind = "Condominium") => {
    const [building, unitKey] = [key("bld"), key("unt")];
    const upi = `urn:onehub:upi:thu:${unitKey}`;
    await sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, $3, $4)`,
      [building, project, `MAU-${keys}`, `urn:onehub:upi:thu:${building}`],
    );
    await sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type)
       values ($1, $2, $3, $4, $5, $6, 'Residential', $7)`,
      [unitKey, upi, project, building, `MAU-${keys}`, codes[0], kind],
    );
    for (const code of codes)
      await sql(
        `insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, $3)`,
        // One source per unit: two units may have the same code only when two sources say so.
        [unitKey, `${project}/${code}`, `mau-${unitKey}`],
      );
    return { unitKey, upi };
  };

  const told = (t: Table) => ({
    headers: t.headers ?? HEADERS,
    choices: { ...NO_CHOICES, ...t.choices },
    ...(t.project
      ? {
          about: {
            origin: {
              fileName: "bang.xlsx",
              sheets: [{ name: "Trang tính1", from: 0, to: t.rows.length, titleRows: [] }],
            },
            contexts: [{ scope: "file", source: "person", project: t.project }],
          },
        }
      : {}),
  });
  const preview = async (t: Table, who: Person = "LA") =>
    (await sound(
      await imports.preview(await post("imports/preview", { ...told(t), rows: t.rows }, who)),
    )) as unknown as MarkedTable;
  const openWith = async (t: Table, m: MarkedTable, who: Person = "LA") =>
    imports.open(
      await post(
        "imports",
        {
          ...told(t),
          rows: t.rows,
          fileName: t.fileName ?? "bang.xlsx",
          sheetName: "Trang tính1",
          expected: { ...m.counts, createCount: m.createCount },
          // A team lead adds the units for a list agent of the company.
          ...(who === "TL" ? { listAgentUserId: w.id.LA } : {}),
        },
        who,
      ),
    );
  /** The preview and the opening, as the screen does them: the import and the rows the preview promised. */
  const start = async (t: Table, who: Person = "LA") => {
    const m = await preview(t, who);
    const promised = m.rows.flatMap((r, i) => (r.fate === "create" ? [i] : []));
    const id = (await sound(await openWith(t, m, who), 201))["id"] as string;
    return { id, promised, table: t };
  };
  type Run = Awaited<ReturnType<typeof start>>;
  /** Batch `b` as the screen sends it; `promised` says other rows than those of the batch, or none at all. */
  const send = async (
    run: Run,
    b: number,
    { who = "LA", promised }: { who?: Person; promised?: readonly number[] | "none" } = {},
  ): Promise<Sent> => {
    const from = b * BATCH_ROWS;
    const own = run.promised.filter((r) => r >= from && r < from + BATCH_ROWS);
    const res = await imports.batch(
      await post(
        `imports/${run.id}/batches`,
        {
          ...told(run.table),
          rows: run.table.rows.slice(from, from + BATCH_ROWS),
          batchNo: b,
          rowOffset: from,
          last: from + BATCH_ROWS >= run.table.rows.length,
          ...(promised === "none" ? {} : { promised: promised ?? own }),
        },
        who,
      ),
      run.id,
    );
    const text = await res.text();
    const body = JSON.parse(text) as BatchAnswer & { error?: string };
    return {
      status: res.status,
      answer: body,
      text,
      ...(body.error ? { error: body.error } : {}),
    };
  };
  const sent = async (run: Run, b: number) => {
    const r = await send(run, b);
    expect(r.status, r.text).toBe(200);
    return r;
  };
  const rest = async (run: Run, from = 0) => {
    const all: Sent[] = [];
    for (let b = from; b * BATCH_ROWS < run.table.rows.length; b += 1) all.push(await sent(run, b));
    return all;
  };
  /** The unit of the catalog with this code, or undefined when only the company has it. */
  const inCatalog = async (code: string) =>
    (
      await sql<{ upi: string }>(
        `select u.upi from catalog_units u join catalog_aliases a on a.object_key = u.unit_key
          where a.kind = 'ma_goc' and split_part(a.value, '/', 2) = $1`,
        [code],
      )
    )[0]?.upi;
  /** Another list agent of the company puts a unit on offer: one of the catalog is said by itself, not by its code. */
  const offer = async (code: string, who: Person = "X", project?: string) => {
    const upi = project ? undefined : await inCatalog(code);
    return (
      await sound(
        await adding.add(
          await post(
            "listings",
            {
              unit: upi
                ? { upi }
                : { code, ...(project ? { project: { subdivisionKey: project } } : {}) },
            },
            who,
          ),
        ),
        201,
      )
    )["id"] as string;
  };
  const undo = async (id: string, who: Person = "LA") =>
    void (await sound(await imports.undo(await post(`imports/${id}/undo`, {}, who), id)));
  const waitingId = async (code: string) =>
    (
      await sql<{ id: string }>(
        `select id::text from company_pending_units where raw_code = $1 and company_id = $2 and retired_at is null`,
        [code, w.A],
      )
    )[0]!.id;
  /**
   * The company admin gives a waiting unit its project, in «Lớp riêng của sàn»; the open imports are asked as the route
   * asks. Only a person with no other role loses a promised row this way: without viewImports they read no open import,
   * so nothing keeps the unit for its row. For a list agent or a team lead who is also an admin it is kept.
   */
  const assign = async (code: string, project: string) =>
    void (await sound(
      await layer.assign(
        await post(
          "company-layer/pending-units/assign",
          { ids: [await waitingId(code)], subdivisionKey: project },
          "CA",
        ),
        (c) => stillToCome(c),
      ),
    ));
  const link = async (own: string, project: string) =>
    void (await sound(
      await layer.link(
        await post(`company-layer/pending-projects/${own}/link`, { subdivisionKey: project }, "CA"),
        own,
      ),
    ));
  /** «Khớp với danh mục»: the button keeps nothing free for an import half way. */
  const match = async () =>
    void (await sound(
      await layer.match(await post("company-layer/pending-units/match", {}, "CA")),
    ));
  /** Takes every open listing off the market, as the owner: only what a unit offers matters here, not how it closed. */
  const closeAll = async () => {
    await sql("update listing_units set open = false where open");
    await sql("update listing_pending_units set open = false where open");
    await sql(`update listings set standard_status = 'Closed', close_price = 3000000000, close_date = '2026-12-01',
                 version = version + 1 where standard_status <> 'Closed'`);
  };
  /** Removes one listing, as the owner: no door removes a single listing of an import. */
  const remove = async (id: string) => {
    await sql("delete from listing_units where listing_id::text = $1", [id]);
    await sql("delete from listing_pending_units where listing_id::text = $1", [id]);
    await sql("delete from listings where id::text = $1", [id]);
  };
  /** The rows of an import that have a listing, read by another connection than the door's. */
  const written = async (run: Run) => {
    const of = new Map(run.table.rows.map((_, r) => [listingIdOf(run.id, r), r]));
    const found = await sql<{ id: string }>(
      "select id::text from listings where import_run_id::text = $1",
      [run.id],
    );
    return new Set(found.map(({ id }) => of.get(id)!));
  };
  /** Every promised row of the batches answered has a listing or a line in the list, never both and never neither. */
  const toldOnce = async (run: Run, answers: readonly Sent[]) => {
    const rows = answers.flatMap(({ answer }) => answer.leftOut ?? []).map(({ row }) => row);
    expect(new Set(rows).size, "a row is told twice").toBe(rows.length);
    const has = await written(run);
    const silent = run.promised.filter((r) => has.has(r) === rows.includes(r));
    expect(silent, "promised rows with both a listing and a line, or with neither").toEqual([]);
    expect(
      rows.filter((r) => !run.promised.includes(r)),
      "a row nobody promised",
    ).toEqual([]);
  };
  return {
    w,
    sql,
    unit,
    told,
    preview,
    openWith,
    start,
    send,
    sent,
    rest,
    offer,
    undo,
    assign,
    link,
    match,
    closeAll,
    remove,
    waitingId,
    written,
    toldOnce,
  };
}
type Office = Awaited<ReturnType<typeof office>>;

const opened: Office[] = [];
const begin = async (suffix: string) => {
  const o = await office(suffix);
  opened.push(o);
  return o;
};
afterEach(async () => {
  vi.restoreAllMocks();
  for (const o of opened.splice(0)) await dropWorld(o.w);
});

const leftOf = (answers: readonly Sent[]): LeftOutRow[] =>
  answers.flatMap(({ answer }) => answer.leftOut ?? []);

/**
 * Two codes of one house the company cannot tell yet: `LK09-01` waits with no project, `GOC-1` is the catalog's other
 * code of it. Once the company admin gives LK09-01 its project, both rows are one unit.
 */
const twoCodes = async (o: Office) => {
  const house = await o.unit(SONG, ["LK09-01", "GOC-1"], "Townhouse");
  await o.rest(await o.start(sheet(["LK09-01"])));
  await o.closeAll();
  return house;
};

/** Two codes the catalog gives one apartment, in a case that loads it after the import was opened. */
const ONE_UNIT = ["SA1-07.01", "SA1-07.02"] as const;

/** Counts every statement the driver sends while `fn` runs, each by its first words. */
async function statementsOf<T>(fn: () => Promise<T>): Promise<{ out: T; said: string[] }> {
  const said: string[] = [];
  const real = pg.Client.prototype.query;
  const spy = vi.spyOn(pg.Client.prototype, "query").mockImplementation(function (
    this: pg.Client,
    ...args: unknown[]
  ) {
    const first = args[0] as string | { text: string };
    said.push((typeof first === "string" ? first : first.text).trim().replace(/\s+/g, " "));
    return (real as (...a: unknown[]) => unknown).apply(this, args) as never;
  } as never);
  try {
    return { out: await fn(), said };
  } finally {
    spy.mockRestore();
  }
}

describe("(1) somebody else puts the unit of a promised row on offer", () => {
  it("names that row alone, as already on offer", async () => {
    const o = await begin("c1");
    const codes = fill(6);
    await o.unit(SONG, [codes[2]!]);
    const run = await o.start(sheet(codes));
    expect(run.promised).toEqual([0, 1, 2, 3, 4, 5]);
    await o.offer(codes[2]!);
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([{ row: 2, why: "listed" }]);
    expect(await o.written(run)).toEqual(new Set([0, 1, 3, 4, 5]));
    await o.toldOnce(run, answers);
  });

  it("a team lead who imports for a list agent is told the same", async () => {
    const o = await begin("c1b");
    const codes = fill(4);
    await o.unit(SONG, [codes[1]!]);
    const run = await o.start(sheet(codes), "TL");
    expect(run.promised).toEqual([0, 1, 2, 3]);
    await o.offer(codes[1]!);
    const sent = await o.send(run, 0, { who: "TL" });
    expect(sent.status, sent.text).toBe(200);
    expect(sent.answer.leftOut).toEqual([{ row: 1, why: "listed" }]);
    await o.toldOnce(run, [sent]);
    const agents = await o.sql(
      "select distinct list_agent_user_id::text as id from listings where import_run_id::text = $1",
      [run.id],
    );
    expect(agents, "the units stand on the list agent's name").toEqual([{ id: o.w.id.LA }]);
  });
});

describe("(2) two rows of the file become one unit", () => {
  it("a batch apart, once the company admin gives the project: only the later row, with the row that took the unit", async () => {
    const o = await begin("c2b");
    await twoCodes(o);
    const run = await o.start(sheet(["GOC-1", ...fill(BATCH_ROWS - 1), "LK09-01"], IN_SONG));
    expect(run.promised).toHaveLength(BATCH_ROWS + 1);
    const first = await o.sent(run, 0);
    await o.assign("LK09-01", SONG);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([{ row: BATCH_ROWS, why: "same-file", takenBy: 0 }]);
    await o.toldOnce(run, answers);
  });

  it.each([
    ["in one batch", 5],
    ["a batch apart", BATCH_ROWS],
  ])(
    "%s, once the catalog has one unit with both codes: only the later row is named",
    async (at, last) => {
      const o = await begin(last === 5 ? "c2a" : "c2h");
      const run = await o.start(sheet([ONE_UNIT[0], ...fill(last - 1), ONE_UNIT[1]]));
      expect(run.promised).toHaveLength(last + 1);
      await o.unit(SONG, ONE_UNIT);
      const answers = await o.rest(run);
      expect(leftOf(answers), at).toEqual([{ row: last, why: "same-file", takenBy: 0 }]);
      await o.toldOnce(run, answers);
    },
  );

  // Every case above has the unit taken by row 0, which a constant would answer as well.
  it.each([
    ["in the middle of one batch", 3, 7, "c2i"],
    ["in the second batch, found from the third", BATCH_ROWS + 2, 2 * BATCH_ROWS + 1, "c2j"],
  ])(
    "the row that took the unit is not the first of the file, %s: its own number is said",
    async (_, took, left, suffix) => {
      const o = await begin(suffix);
      const codes = fill(left - 1);
      const run = await o.start(
        sheet([...codes.slice(0, took), ONE_UNIT[0], ...codes.slice(took), ONE_UNIT[1]]),
      );
      expect(run.promised).toHaveLength(left + 1);
      await o.unit(SONG, ONE_UNIT);
      const answers = await o.rest(run);
      expect(leftOf(answers)).toEqual([{ row: left, why: "same-file", takenBy: took }]);
      await o.toldOnce(run, answers);
    },
  );

  it("the unit taken still waits: the row is named all the same", async () => {
    const o = await begin("c2c");
    const run = await o.start(sheet(["CHO-1", ...fill(BATCH_ROWS - 1), "CHO-2"]));
    const first = await o.sent(run, 0);
    // A guard only: no door gives a waiting unit another code, so the owner writes it. It is the one way to a listing
    // of this file on a unit the catalog does not have.
    await o.sql("update company_pending_units set raw_code = 'CHO-2' where id::text = $1", [
      await o.waitingId("CHO-1"),
    ]);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([{ row: BATCH_ROWS, why: "same-file", takenBy: 0 }]);
    await o.toldOnce(run, answers);
  });

  it("the unit taken was waiting and is matched by the button between two batches", async () => {
    const o = await begin("c2f");
    await o.unit(SONG, ["LK09-01", "GOC-1"], "Townhouse");
    await o.rest(await o.start(sheet(["LK09-01"], IN_SONG)));
    await o.closeAll();
    const run = await o.start(sheet(["GOC-1", ...fill(BATCH_ROWS - 1), "LK09-01"], IN_SONG));
    expect(run.promised).toHaveLength(BATCH_ROWS + 1);
    const first = await o.sent(run, 0);
    await o.match();
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([{ row: BATCH_ROWS, why: "same-file", takenBy: 0 }]);
    await o.toldOnce(run, answers);
  });

  it("the unit taken is the catalog's own: its listing stands on the unit, not on a waiting one", async () => {
    const o = await begin("c2g");
    const { unitKey } = await o.unit(SONG, ["SA1-01.01"]);
    const run = await o.start(sheet(["SA1-01.01", ...fill(BATCH_ROWS - 1), "CUA-SAN-1"]));
    const first = await o.sent(run, 0);
    const on = await o.sql("select 1 from listing_units where listing_id::text = $1 and open", [
      listingIdOf(run.id, 0),
    ]);
    expect(on, "the first row's listing does not stand on the catalog unit").toHaveLength(1);
    // The company's own word for that unit, as an import that remembers a code writes it.
    await o.sql(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'CUA-SAN-1')",
      [o.w.A, unitKey],
    );
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([{ row: BATCH_ROWS, why: "same-file", takenBy: 0 }]);
    await o.toldOnce(run, answers);
  });

  /** A file whose first row is withdrawn: its listing stands on the house and is not on offer. */
  const withdrawnFirst = (
    between: number,
    [first, last]: readonly [string, string] = ["GOC-1", "LK09-01"],
  ): Table => ({
    headers: [...HEADERS, "Trạng thái", "Lý do ngừng"],
    rows: [
      [first, PRICE, label("StatusWithdrawn"), label("WithdrawnUnreachable")],
      ...[...fill(between), last].map((c) => [c, PRICE, "", ""]),
    ],
    ...IN_SONG,
  });

  it("the first row is withdrawn and the open listing is from outside the file: already on offer", async () => {
    const o = await begin("c2d");
    await twoCodes(o);
    const run = await o.start(withdrawnFirst(BATCH_ROWS - 1));
    const first = await o.sent(run, 0);
    await o.assign("LK09-01", SONG);
    await o.offer("GOC-1", "X", SONG);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([{ row: BATCH_ROWS, why: "listed" }]);
    await o.toldOnce(run, answers);
  });

  it("the first row of the same batch is withdrawn: the later one still names it", async () => {
    const o = await begin("c2e");
    const run = await o.start(withdrawnFirst(3, ONE_UNIT));
    await o.unit(SONG, ONE_UNIT);
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([{ row: 4, why: "same-file", takenBy: 0 }]);
    await o.toldOnce(run, answers);
  });
});

describe("(3) every other reason, and every shape of a row", () => {
  it("a code that now names two units, one now in another project, and one Excel made a date", async () => {
    const o = await begin("c3a");
    const [twice, elsewhere] = ["SA1-01.01", "LK07-01"];
    await o.unit(SONG, [twice]);
    await o.rest(await o.start(sheet([elsewhere])));
    await o.closeAll();
    // «8-May» can only wait: a code of that shape is refused as new, so the owner writes the unit.
    await o.sql("insert into company_pending_units (company_id, raw_code) values ($1, '8-May')", [
      o.w.A,
    ]);
    const run = await o.start(sheet([twice, elsewhere, "8-May", ...fill(2)], IN_SONG));
    expect(run.promised).toEqual([0, 1, 2, 3, 4]);
    await o.unit(SONG, [twice]);
    await o.assign(elsewhere, DOI);
    await o.sql("update company_pending_units set retired_at = now() where raw_code = '8-May'");
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([
      { row: 0, why: "many-units" },
      { row: 1, why: "other-project" },
      { row: 2, why: "unknown" },
    ]);
    await o.toldOnce(run, answers);
  });

  it("the reason is the unit code's, whatever else the row holds", async () => {
    const o = await begin("c3b");
    const codes = ["SA1-01.01", "SA1-01.02", "SA1-01.03"];
    for (const code of codes) await o.unit(SONG, [code]);
    const headers = [label("Unit"), label("LivingArea"), label("ListPrice")];
    const run = await o.start({
      headers,
      rows: [
        [codes[0]!, "", ""],
        [codes[1]!, "75,5", ""],
        [codes[2]!, "", "#REF!"],
        [fill(1)[0]!, "60", PRICE],
      ],
    });
    expect(run.promised).toEqual([0, 1, 2, 3]);
    for (const code of codes) await o.unit(SONG, [code]);
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([0, 1, 2].map((row) => ({ row, why: "many-units" })));
    await o.toldOnce(run, answers);
  });

  it("a code made of tower, floor and stack", async () => {
    const o = await begin("c3c");
    // The reader joins the three columns the way the tower is written: «SA1» takes dots, «S12» dashes.
    await o.unit(SONG, ["SA1.05.02"]);
    const headers = [label("Building"), "Tầng", "Căn", label("ListPrice")];
    const run = await o.start({
      headers,
      rows: [
        ["SA1", "05", "01", PRICE],
        ["SA1", "05", "02", PRICE],
        ["SA1", "05", "03", PRICE],
      ],
    });
    expect(run.promised).toEqual([0, 1, 2]);
    await o.offer("SA1.05.02");
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([{ row: 1, why: "listed" }]);
    await o.toldOnce(run, answers);
  });

  it("rows of words, a project said, a code twice and an answer for one row: the row's own number and reason", async () => {
    const o = await begin("c3d");
    const taken = "SA1-09.09";
    await o.unit(SONG, [taken]);
    const codes = fill(BATCH_ROWS + 80);
    const rows = codes.map((c) => [c, PRICE]);
    rows[2] = ["Căn góc, giá tốt trong tuần này", ""];
    // The batch opens with a row of words: a row marked again anywhere but at its own place is read as something else.
    rows[BATCH_ROWS] = ["Nhóm căn tầng cao", ""];
    rows[BATCH_ROWS + 4] = ["Các căn dưới đây còn bớt", ""];
    rows[BATCH_ROWS + 10] = [codes[5]!, PRICE];
    const at = BATCH_ROWS + 41;
    rows[at] = [taken, PRICE];
    const run = await o.start({
      rows,
      ...IN_SONG,
      choices: { cells: { [`${BATCH_ROWS + 20}:1`]: { value: null } } },
    });
    expect(run.promised).toContain(at);
    expect(run.promised).not.toContain(BATCH_ROWS + 10);
    const first = await o.sent(run, 0);
    await o.offer(taken);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([{ row: at, why: "listed" }]);
    await o.toldOnce(run, answers);
  });
});

describe("(4) nothing of the listing that is in the way", () => {
  const CODE = "SA1-01.01";
  /** The import of `who`, whole, puts the unit of a promised row on offer; then the batch is written. */
  const written = async (o: Office, who: Person) => {
    await o.unit(SONG, [CODE]);
    const run = await o.start(sheet([CODE, ...fill(2)]));
    const other = await o.start({ rows: [[CODE, "987654321"]], fileName: "canh-tep.xlsx" }, who);
    expect((await o.send(other, 0, { who })).status).toBe(200);
    const listing = listingIdOf(other.id, 0);
    await o.sql(
      `update listings set custom_fields = custom_fields || '{"canh":"canh-ghi-chu"}' where id::text = $1`,
      [listing],
    );
    return { run, other, listing, answer: await o.sent(run, 0) };
  };

  it("says neither whose it is, nor its file, price, note, id or import; the same words when it is one's own", async () => {
    const o = await begin("c4a");
    const { run, other, listing, answer } = await written(o, "X");
    expect(answer.answer.leftOut).toEqual([{ row: 0, why: "listed" }]);
    expect(answer.text).not.toMatch(/\[Tên\]|canh-tep|canh-ghi-chu|987654321/);
    for (const id of [other.id, listing, o.w.id.X]) expect(answer.text).not.toContain(id);
    await o.toldOnce(run, [answer]);

    const mine = await begin("c4b");
    const own = await written(mine, "LA");
    expect(own.answer.answer).toEqual(answer.answer);
  });

  it("a person of another company and another list agent are refused as before", async () => {
    const o = await begin("c4c");
    const run = await o.start(sheet(fill(3)));
    // Y may import too, in the other company: the refusal is about whose import it is, not about the role.
    await o.sql("update company_members set roles = '{ListAgent}' where user_id::text = $1", [
      o.w.id.Y,
    ]);
    for (const who of ["Y", "X"] as const) {
      const r = await o.send(run, 0, { who });
      expect([r.status, r.text], who).toEqual([404, '{"error":"not-found"}']);
    }
    await o.toldOnce(run, await o.rest(run));
  });
});

describe("(5) a batch sent again", () => {
  const CODE = "SA1-01.01";
  const twoBatches = async (o: Office) => {
    await twoCodes(o);
    await o.unit(SONG, [CODE]);
    const run = await o.start(
      sheet(["GOC-1", CODE, ...fill(BATCH_ROWS - 2), "LK09-01", ...fill(3, "YY")], IN_SONG),
    );
    const listing = await o.offer(CODE);
    const first = await o.sent(run, 0);
    await o.assign("LK09-01", SONG);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([
      { row: 1, why: "listed" },
      { row: BATCH_ROWS, why: "same-file", takenBy: 0 },
    ]);
    return { run, answers, listing };
  };

  it("answers the same, the last batch too", async () => {
    const o = await begin("c5a");
    const { run, answers } = await twoBatches(o);
    for (const b of [0, 1, 1]) expect((await o.sent(run, b)).answer).toEqual(answers[b]!.answer);
    await o.toldOnce(run, answers);
  });

  it("never says a unit is on offer when nothing on it is", async () => {
    const o = await begin("c5b");
    const { run, listing } = await twoBatches(o);
    await o.remove(listing);
    await o.remove(listingIdOf(run.id, 0));
    await o.remove(listingIdOf(run.id, BATCH_ROWS + 1));
    const again = [await o.sent(run, 0), await o.sent(run, 1)];
    expect(leftOf(again).filter(({ why }) => why !== "unknown")).toEqual([]);
    expect(leftOf(again).map(({ row }) => row)).toEqual([0, 1, BATCH_ROWS, BATCH_ROWS + 1]);
    await o.toldOnce(run, again);
  });

  it("the import whose listing was in the way is undone: the row is no longer said to be on offer", async () => {
    const o = await begin("c5d");
    await o.unit(SONG, [CODE]);
    const run = await o.start(sheet([CODE, ...fill(2)]));
    const other = await o.start(sheet([CODE]), "X");
    expect((await o.send(other, 0, { who: "X" })).status).toBe(200);
    expect((await o.sent(run, 0)).answer.leftOut).toEqual([{ row: 0, why: "listed" }]);
    await o.undo(other.id, "X");
    const again = await o.sent(run, 0);
    expect(again.answer.leftOut).toEqual([{ row: 0, why: "unknown" }]);
    await o.toldOnce(run, [again]);
  });

  it("the listing of the first row is gone and somebody else has the unit: already on offer", async () => {
    const o = await begin("c5c");
    const { run } = await twoBatches(o);
    await o.remove(listingIdOf(run.id, 0));
    await o.offer("GOC-1", "X", SONG);
    const last = await o.sent(run, 1);
    expect(last.answer.leftOut).toEqual([{ row: BATCH_ROWS, why: "listed" }]);
    // The first row has lost its listing as well: its batch sent again names it.
    await o.toldOnce(run, [await o.sent(run, 0), last]);
  });
});

describe("(6) what is written does not change", () => {
  const STATE = `select
      (select md5(coalesce(string_agg(l::text, '|' order by l.id), '')) from listings l) as listings,
      (select md5(coalesce(string_agg(p::text, '|' order by p.id), '')) from company_pending_units p) as waiting,
      (select md5(coalesce(string_agg(r::text, '|' order by r.id), '')) from import_runs r) as runs`;

  it("no row left out: an empty list, and no key at all for a screen that sends no promised rows", async () => {
    const o = await begin("c6a");
    const run = await o.start(sheet(fill(3)));
    const all = await o.rest(run);
    expect(all.map(({ answer }) => answer.leftOut)).toEqual([[]]);
    await o.toldOnce(run, all);
    const bare = await o.send(run, 0, { promised: "none" });
    expect(bare.answer).not.toHaveProperty("leftOut");
  });

  it("a count that changed before the opening stops it, as before", async () => {
    const o = await begin("c6b");
    await o.unit(SONG, ["SA1-01.01"]);
    const t = sheet(["SA1-01.01", ...fill(2)]);
    const m = await o.preview(t);
    await o.offer("SA1-01.01");
    const res = await o.openWith(t, m);
    expect([res.status, await res.json()]).toEqual([409, { error: "counts-changed" }]);
    // The screen reads the preview again: that one promises the two other rows, and they are added.
    const run = await o.start(t);
    expect(run.promised).toEqual([1, 2]);
    await o.toldOnce(run, await o.rest(run));
  });

  it("counts that make up for each other let it open: the promised row is named, the other gets its listing", async () => {
    const o = await begin("c6c");
    const [a1, a2] = ["SA1-01.01", "SA1-01.02"];
    await o.unit(SONG, [a1]);
    await o.unit(SONG, [a2]);
    const before = await o.offer(a2);
    const t = sheet([a1, a2, ...fill(2)]);
    const m = await o.preview(t);
    const promised = m.rows.flatMap((r, i) => (r.fate === "create" ? [i] : []));
    expect(promised).toEqual([0, 2, 3]);
    await o.remove(before);
    await o.offer(a1);
    const res = await o.openWith(t, m);
    expect(res.status).toBe(201);
    const run = { id: ((await res.json()) as { id: string }).id, promised, table: t };
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([{ row: 0, why: "listed" }]);
    expect(await o.written(run)).toEqual(new Set([1, 2, 3]));
    await o.toldOnce(run, answers);
  });

  it("a row the preview said it would not add is not named", async () => {
    const o = await begin("c6d");
    await o.unit(SONG, ["SA1-01.01"]);
    await o.offer("SA1-01.01");
    const run = await o.start(sheet(["SA1-01.01", ...fill(2)]));
    expect(run.promised).toEqual([1, 2]);
    const answers = await o.rest(run);
    expect(leftOf(answers)).toEqual([]);
    await o.toldOnce(run, answers);
  });

  it("reading the list changes no listing, waiting unit or import, even when a unit could be matched now", async () => {
    const o = await begin("c6e");
    await twoCodes(o);
    const run = await o.start(sheet(["GOC-1", ...fill(BATCH_ROWS - 1), "LK09-01"], IN_SONG));
    const first = await o.sent(run, 0);
    await o.assign("LK09-01", SONG);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toHaveLength(1);
    await o.toldOnce(run, answers);
    // The waiting unit is loose again, its project known: any reading that matched it would leave a mark.
    await o.sql(
      "update company_pending_units set unit_key = null, matched_at = null where raw_code = 'LK09-01'",
    );
    await o.closeAll();
    const [before] = await o.sql(STATE);
    await o.sent(run, 1);
    expect((await o.sql(STATE))[0]).toEqual(before);
  });

  it("each reading of the list broken in turn: 200, the list unread, and the batch stands for another connection", async () => {
    const o = await begin("c6f");
    const code = "SA1-01.01";
    await o.unit(SONG, [code]);
    // Which statements the reading adds is learned from one batch sent again, with and without the promised rows.
    const probe = await o.start(sheet([code, ...fill(2)]));
    await o.offer(code);
    await o.sent(probe, 0);
    const bare = await statementsOf(() => o.send(probe, 0, { promised: "none" }));
    const full = await statementsOf(() => o.sent(probe, 0));
    const added = full.said.length - bare.said.length;
    expect(added, "the reading of a row left out sends no statement").toBeGreaterThan(3);
    const isFrame = (text: string) => /^(savepoint|rollback|release)\b/i.test(text);
    const start = full.said.findIndex((text) => /^savepoint left_out/i.test(text));
    expect(start, "the reading opens no savepoint before its first statement").toBeGreaterThan(0);
    const inside = full.said.slice(start).filter((text) => !/^commit/i.test(text));
    // A reading before the savepoint would take the batch with it when it breaks, and no case below would break it.
    expect(inside.length, "a statement of the list stands outside its savepoint").toBe(added);
    const reads = inside.filter((text) => !isFrame(text));

    vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (let n = 0; n < reads.length; n += 1) {
      // A row left out each time, so that every reading runs; the two other rows are what the batch must keep.
      const taken = `SA1-02.${String(n + 1).padStart(2, "0")}`;
      await o.unit(SONG, [taken]);
      const run = await o.start(sheet([taken, ...fill(2, `T${n}X`)]));
      await o.offer(taken);
      const real = pg.Client.prototype.query;
      let isInside = false;
      let seen = -1;
      const spy = vi.spyOn(pg.Client.prototype, "query").mockImplementation(function (
        this: pg.Client,
        ...args: unknown[]
      ) {
        const first = args[0] as string | { text: string };
        const text = (typeof first === "string" ? first : first.text).trim();
        const isRead = isInside && !isFrame(text) && !/^commit/i.test(text);
        if (/^savepoint left_out/i.test(text)) isInside = true;
        if (isRead) seen += 1;
        // A statement Postgres itself refuses: the transaction is then broken for real, as a throw here would not do.
        return (real as (...a: unknown[]) => unknown).apply(
          this,
          isRead && seen === n ? ["select khong_co_cot from listings"] : args,
        ) as never;
      } as never);
      const r = await o.send(run, 0);
      spy.mockRestore();
      expect(seen, `reading ${n + 1} never ran`).toBeGreaterThanOrEqual(n);
      expect(r.status, `reading ${n + 1}: ${r.text}`).toBe(200);
      expect(r.answer.leftOut, `reading ${n + 1}`).toBeNull();
      expect(await o.written(run), `reading ${n + 1}: the batch was lost`).toEqual(new Set([1, 2]));
      await o.toldOnce(run, await o.rest(run));
    }
  }, 240_000);
});

describe("(7) what the list costs", () => {
  /** The statements the list adds to a batch that is only answered again. */
  const costOf = async (o: Office, run: Awaited<ReturnType<Office["start"]>>) => {
    const bare = await statementsOf(() => o.send(run, 0, { promised: "none" }));
    const full = await statementsOf(() => o.sent(run, 0));
    const at = full.said.findIndex((text) => /^savepoint left_out/i.test(text));
    const added = full.said.length - bare.said.length;
    return { added: full.said.slice(at, at + added), left: full.out.answer.leftOut ?? [] };
  };
  /**
   * The statements the list adds to the batch as it is written: the same scene in two companies, one screen sends its
   * promised rows and the other sends none. The answer to a batch sent again takes another way out of writeBatch.
   */
  const firstCostOf = async (
    tag: string,
    scene: (o: Office) => Promise<Awaited<ReturnType<Office["start"]>>>,
  ) => {
    const told = await begin(`${tag}_a`);
    const bare = await begin(`${tag}_b`);
    const [with_, without] = [await scene(told), await scene(bare)];
    const full = await statementsOf(() => told.sent(with_, 0));
    const none = await statementsOf(() => bare.send(without, 0, { promised: "none" }));
    expect(none.out.status, none.out.text).toBe(200);
    return full.said.length - none.said.length;
  };
  const frames = (said: readonly string[]) =>
    said.filter((text) => /^(savepoint|rollback to savepoint) left_out/i.test(text)).length;

  it("no promised row left out, 196 rows known to be on offer: one reading and two savepoint commands", async () => {
    const o = await begin("c7a");
    const scene = async (at: Office) => {
      const codes = fill(196);
      await at.rest(await at.start(sheet(codes)));
      return at.start(sheet([...codes, ...fill(4, "YY")]));
    };
    const run = await scene(o);
    expect(run.promised).toEqual([196, 197, 198, 199]);
    await o.toldOnce(run, await o.rest(run));
    const { added, left } = await costOf(o, run);
    console.info(`[bi-bo] 0 left out: ${added.length} statements\n${added.join("\n")}`);
    expect(left).toEqual([]);
    expect([added.length, frames(added)]).toEqual([3, 2]);
    expect(await firstCostOf("c7f", scene), "statements added as the batch is written").toBe(3);
  }, 240_000);

  it.each([2, 150])(
    "%i rows left out: at most one marking of those rows, three readings and two savepoint commands",
    async (n) => {
      const o = await begin(`c7_${n}`);
      const codes = fill(BATCH_ROWS);
      const scene = async (at: Office) => {
        for (const code of codes.slice(0, n)) await at.unit(SONG, [code]);
        const opened = await at.start(sheet(codes));
        const taken = await at.start(sheet(codes.slice(0, n)), "X");
        expect((await at.send(taken, 0, { who: "X" })).status).toBe(200);
        return opened;
      };
      const run = await scene(o);
      const answers = await o.rest(run);
      expect(leftOf(answers)).toEqual(
        Array.from({ length: n }, (_, row) => ({ row, why: "listed" })),
      );
      await o.toldOnce(run, answers);
      const { added } = await costOf(o, run);
      const rows = codes.map((c, r) => (r < n ? [c, PRICE] : ["", ""]));
      const skipRows = codes.flatMap((_, r) => (r < n ? [] : [r]));
      const marking = await asPerson(o.w, "LA", o.w.A, async (c) => {
        const inside = await statementsOf(() =>
          previewImport(c, { headers: HEADERS, rows }, { ...NO_CHOICES, skipRows }),
        );
        return inside.said.length;
      });
      console.info(
        `[bi-bo] ${n} left out: ${added.length} statements, ${marking} of them the marking of those rows`,
      );
      // The words of AC-8: one marking of those rows, then at most three readings and two savepoint commands.
      expect(frames(added), "savepoint commands").toBe(2);
      expect(added.length - 2 - marking, "readings beside the marking").toBeLessThanOrEqual(3);
      const first = await firstCostOf(`c7_${n}`, scene);
      console.info(`[bi-bo] ${n} left out, as the batch is written: ${first} statements`);
      expect(first - marking, "statements added as the batch is written").toBeLessThanOrEqual(5);
    },
    240_000,
  );
});

describe("(8) the company's own project joined to the catalog between two batches", () => {
  it.each(["somebody else's listing", "the first row's"])("the unit is taken by %s", async (by) => {
    const o = await begin(by === "the first row's" ? "c8b" : "c8a");
    const name = "[MAU] Khu Đất Mẫu";
    const own = (
      await o.sql<{ id: string }>(
        `insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, $3) returning id::text`,
        [o.w.A, name, projectNameKey(name)],
      )
    )[0]!.id;
    const project = { choice: { pendingSubdivisionId: own }, name };
    const mine = by === "the first row's";
    await o.rest(await o.start(sheet(["LK09-01"], { project })));
    await o.closeAll();
    await o.unit(SONG, ["LK09-01"], "Townhouse");
    const run = await o.start(
      sheet([mine ? "GOC-1" : "ZZ9-01.01", ...fill(BATCH_ROWS - 1), "LK09-01"], { project }),
    );
    expect(run.promised).toHaveLength(BATCH_ROWS + 1);
    const first = await o.sent(run, 0);
    await o.link(own, SONG);
    if (mine)
      // The first row's waiting unit is the same house, by a match the owner writes: no door lets a second code have it
      // while the last row still waits to be written. Which way it came does not matter here.
      await o.sql(
        `update company_pending_units g set matched_at = now(), unit_key = l.unit_key from company_pending_units l
          where l.raw_code = 'LK09-01' and l.retired_at is null and l.unit_key is not null and g.raw_code = 'GOC-1'`,
      );
    else await o.offer("LK09-01", "X", SONG);
    const answers = [first, await o.sent(run, 1)];
    expect(leftOf(answers)).toEqual([
      mine ? { row: BATCH_ROWS, why: "same-file", takenBy: 0 } : { row: BATCH_ROWS, why: "listed" },
    ]);
    await o.toldOnce(run, answers);
  });
});

describe("(9) promised rows that are not the batch's", () => {
  it.each([
    ["past the batch", [0, 3]],
    ["twice", [1, 1]],
  ])("%s: 400, nothing written, and the right ones are taken after", async (_, promised) => {
    const o = await begin(promised[0] === 0 ? "c9a" : "c9b");
    const run = await o.start(sheet(fill(3)));
    const r = await o.send(run, 0, { promised });
    expect([r.status, r.error]).toEqual([400, "bad-request"]);
    expect((await o.written(run)).size, "a refused batch was written").toBe(0);
    const [row] = await o.sql<{ batches_done: number[] }>(
      "select batches_done from import_runs where id::text = $1",
      [run.id],
    );
    expect(row!.batches_done).toEqual([]);
    await o.toldOnce(run, await o.rest(run));
  });
});
