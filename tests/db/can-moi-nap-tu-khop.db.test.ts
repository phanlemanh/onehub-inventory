// Record can-moi-nap-tu-khop: a low-rise unit an import makes is matched to the catalog as the import ends, with no press.
// On this lane's Postgres, through the real doors: preview, open, batch, undo. No case writes a matched unit by hand: a
// match is always the product's own. One describe per eval; the red sentences of evals.yaml are the messages here.
import { randomUUID } from "node:crypto";
import { appendFileSync } from "node:fs";
import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

// The assign door is called through its route, which says what the open imports still write: only the pool is the test's.
const served = vi.hoisted(() => ({ layer: undefined as unknown }));
vi.mock("@/modules/company-config/server", async (original) => ({
  ...(await original<Record<string, unknown>>()),
  companyLayerHandlers: () => served.layer,
}));

import { recordsOf, rowsOf as gridOf } from "@/app/(app)/inventory-view";
import { POST as assignRoute } from "@/app/api/v1/company-layer/pending-units/assign/route";
import { label } from "@/modules/company-config";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { holdMatches } from "@/modules/company-config/server";
import { matchPendingUnits, type RunAs } from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import type { LearnedItem } from "@/modules/imports/learned";
import { cellKey } from "@/modules/imports/mark";
import { BATCH_ROWS } from "@/modules/imports/server";
import { stillToCome } from "@/modules/imports/store";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { readInventory } from "@/modules/listings/inventory-read";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { asPerson, dropWorld, world, type Person } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const ORIGIN = "http://127.0.0.1:3486";
const SONG = { choice: { subdivisionKey: "mau-song" }, name: "Khu đô thị Sông Mẫu" };
type Project = {
  choice: Record<string, string>;
  name: string;
  complex?: string;
  from?: "column";
};

/** Rows of a file, each with the project its group says; null for a row nothing says a project of. */
interface Sheet {
  rows: [code: string, price: string][];
  /** Every row says the house is off the market, so its listing is not an open one. */
  withdrawn?: true;
  projects: (Project | null)[];
  /** The kind of unit the file is said to be about; the rows themselves name none. */
  kind?: string;
  /** The rows a person leaves out. */
  skip?: number[];
}
const sheetOf = (codes: readonly string[], project: Project | null = SONG, price = "5,2 tỷ") => ({
  rows: codes.map((c): [string, string] => [c, price]),
  projects: codes.map(() => project),
});
const two = (n: number) => String(n).padStart(2, "0");
/** Forty houses to a row: NA01-01, NA01-02 … */
const codesOf = (n: number, block: string) =>
  Array.from(
    { length: n },
    (_, i) => `${block}${two(Math.floor(i / 40) + 1)}-${two((i % 40) + 1)}`,
  );

/** One company with two projects of the catalog and no house in them, its doors and what its people do through them. */
async function office(suffix: string) {
  const w = await world(`tu_khop_${suffix}`);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-tu-khop", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
  const listings = createListingsHandlers({ door, withCompany });
  const adding = createAddListingHandlers({ door, withCompany });
  const layer = createCompanyLayerHandlers({ door, withCompany });
  const sql = async <T extends Record<string, unknown>>(text: string, values: unknown[] = []) =>
    (await w.db.owner.query<T>(text, values)).rows;
  await sql(
    `insert into catalog_nodes (slug, name, node_type, subdivision_slug) values
       ('mau-song', 'Khu đô thị Sông Mẫu', 'project', null), ('mau-doi', 'Khu đô thị Đồi Mẫu', 'project', null)`,
  );

  const request = (path: string, method: string, body?: unknown, cookie?: string) =>
    new Request(`${ORIGIN}/api/v1/${path}`, {
      method,
      headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const cookies = new Map<Person, string>();
  const cookieOf = async (who: Person) => {
    const known = cookies.get(who);
    if (known) return known;
    const email = w.email[who];
    await auth.requestCode(request("auth/code", "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(request("auth/session", "POST", { email, code: otp }));
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    cookies.set(who, cookie);
    return cookie;
  };
  const post = async (path: string, body: unknown, who: Person = "LA") =>
    request(path, "POST", body, await cookieOf(who));
  const sound = async (res: Response, status = 200) => {
    expect(res.status, await res.clone().text()).toBe(status);
    return (await res.json()) as Record<string, unknown>;
  };

  let keys = 0;
  const key = (kind: string) => `${kind}_${String((keys += 1)).padStart(26, "0")}`;
  const rows = new Map<string, string>();
  /** The catalog gets one house of a project, the way a load writes it; `again` is one more house of that code. */
  const house = async (project: string, code: string, kind = "Townhouse", again = "") => {
    const [row, number] = code.split("-") as [string, string];
    const at = `${project}/${row}${again}`;
    if (!rows.has(at)) {
      rows.set(at, key("bld"));
      await sql(
        `insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, $3, $4)`,
        [rows.get(at), project, row, `urn:onehub:upi:thu:${at}`],
      );
    }
    const unit = key("unt");
    await sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type, stories)
       values ($1, $2, $3, $4, $5, $6, 'Residential', $7, 'Attached', 3)`,
      [unit, `urn:onehub:upi:thu:${at}-${number}`, project, rows.get(at), row, number, kind],
    );
    await sql(
      `insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, $3)`,
      [unit, `${project}/${code}`, `mau${again}`],
    );
    return { unit, upi: `urn:onehub:upi:thu:${at}-${number}` };
  };

  /**
   * The table as the screen sends it: the headers, the choices and what the file was said to be about. Rows in a run that
   * share a project are one sheet of a joined file, the way one file says several projects.
   */
  const told = (t: Sheet) => {
    const spans: { from: number; to: number; project: Project | null }[] = [];
    for (const [r, project] of t.projects.entries()) {
      const last = spans.at(-1);
      if (last && last.project === project) last.to = r + 1;
      else spans.push({ from: r, to: r + 1, project });
    }
    return {
      headers: [
        label("Unit"),
        label("ListPrice"),
        ...(t.withdrawn ? [label("StandardStatus")] : []),
      ],
      choices: {
        ...NO_CHOICES,
        ...(t.skip ? { skipRows: t.skip } : {}),
        ...(t.withdrawn
          ? {
              cells: Object.fromEntries(
                t.rows.map((_, r) => [
                  cellKey(r, 2),
                  { value: "Withdrawn", reason: "sold_elsewhere" },
                ]),
              ),
            }
          : {}),
      },
      about: {
        origin: {
          fileName: "bang.xlsx",
          sheets: spans.map(({ from, to }, n) => ({
            name: `Trang tính${n + 1}`,
            from,
            to,
            titleRows: [],
          })),
        },
        contexts: spans.flatMap(({ from, to, project }) => {
          if (!project) return [];
          const { complex, from: source = "person", ...said } = project;
          return [
            {
              scope: "sheet",
              from,
              to,
              source,
              project: said,
              ...(complex ? { complexName: complex } : {}),
              ...(t.kind ? { propertySubType: t.kind } : {}),
            },
          ];
        }),
      },
    };
  };
  const cellsOf = (t: Sheet) => (t.withdrawn ? t.rows.map((r) => [...r, "Ngừng hẳn"]) : t.rows);
  const preview = async (t: Sheet, who: Person = "LA") =>
    (await sound(
      await h.preview(await post("imports/preview", { ...told(t), rows: cellsOf(t) }, who)),
    )) as unknown as { counts: Record<string, number>; createCount: number };
  /** The people of the other company who import there keep what they import; at home the list agent does. */
  const open = async (t: Sheet, who: Person = "LA") => {
    const m = await preview(t, who);
    const body = {
      ...told(t),
      rows: cellsOf(t),
      fileName: "bang.xlsx",
      sheetName: "Trang tính1",
      listAgentUserId: who === "Y" ? w.id.Y : w.id.LA,
      expected: { ...m.counts, createCount: m.createCount },
    };
    return (await sound(await h.open(await post("imports", body, who)), 201))["id"] as string;
  };
  const batch = async (id: string, t: Sheet, b: number, who: Person = "LA") => {
    const from = b * BATCH_ROWS;
    const body = {
      ...told(t),
      rows: cellsOf(t).slice(from, from + BATCH_ROWS),
      batchNo: b,
      rowOffset: from,
      last: from + BATCH_ROWS >= t.rows.length,
    };
    return h.batch(await post(`imports/${id}/batches`, body, who), id);
  };
  /** The whole import as the screen does it; what the last batch answers with. */
  const load = async (t: Sheet, who: Person = "LA") => {
    const id = await open(t, who);
    let last: Record<string, unknown> = {};
    for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1)
      last = await sound(await batch(id, t, b, who));
    return { id, learned: (last["learned"] ?? []) as LearnedItem[] };
  };
  const undo = async (id: string) =>
    void (await sound(await h.undo(await post(`imports/${id}/undo`, {}), id)));
  const press = async () =>
    void (await sound(await layer.match(await post("company-layer/pending-units/match", {}))));
  /** Gives waiting units a project in «Lớp riêng của sàn», whether or not a listing stands on them. */
  const assign = async (codes: readonly string[], project: string, who: Person = "LA") => {
    const ids = await sql<{ id: string }>(
      "select id::text from company_pending_units where raw_code = any($1::text[]) and company_id = $2 and retired_at is null",
      [[...codes], w.A],
    );
    served.layer = layer;
    await sound(
      await assignRoute(
        await post(
          "company-layer/pending-units/assign",
          { ids: ids.map((r) => r.id), subdivisionKey: project },
          who,
        ),
      ),
    );
  };
  const add = async (unit: unknown) =>
    void (await sound(await adding.add(await post("listings", { unit })), 201));

  /** The listing on offer of a waiting code, and one change of it through its own door. */
  const listingOf = async (code: string) =>
    (
      await sql<{ id: string; version: number }>(
        `select l.id::text, l.version from listings l join listing_pending_units x on x.listing_id = l.id
           join company_pending_units p on p.id = x.pending_unit_id
          where p.raw_code = $1 and p.company_id = $2 and x.open`,
        [code, w.A],
      )
    )[0]!;
  const change = async (code: string, body: unknown) => {
    const { id, version } = await listingOf(code);
    await sound(
      await listings.change(
        request(`listings/${id}`, "PATCH", { version, change: body }, await cookieOf("LA")),
        id,
      ),
    );
  };
  const close = async (code: string) => {
    const { id } = await listingOf(code);
    await sql(
      `update listings set standard_status = 'Closed', close_price = 3000000000, close_date = '2026-12-01',
                           version = version + 1 where id::text = $1`,
      [id],
    );
    await sql(`update listing_pending_units set open = false where listing_id::text = $1`, [id]);
  };

  /** Closes the listing that stands on a catalog unit itself, not on a waiting one. */
  const closeOn = async (upi: string) => {
    const closed = await sql(
      `with off as (update listing_units set open = false where upi = $1 and open returning listing_id)
       update listings set standard_status = 'Closed', close_price = 3000000000, close_date = '2026-12-01',
                           version = version + 1 where id in (select listing_id from off) returning id`,
      [upi],
    );
    expect(closed, "no listing stood on the unit itself").toHaveLength(1);
  };

  /** The live units of a company by code: the project, who said it, and the catalog unit each is matched to. */
  const units = async (company = w.A) =>
    new Map(
      (
        await sql<{
          code: string;
          project: string | null;
          said: string | null;
          upi: string | null;
        }>(
          `select p.raw_code as code, coalesce(p.subdivision_key, s.name) as project, p.project_source as said, u.upi
             from company_pending_units p left join catalog_units u on u.unit_key = p.unit_key
             left join company_pending_subdivisions s on s.id = p.pending_subdivision_id
            where p.company_id = $1 and p.retired_at is null order by p.raw_code`,
          [company],
        )
      ).map(({ code, ...rest }) => [code, rest]),
    );
  /** Where an import stands, the listings it counted and those that are there. */
  const made = async (id: string) =>
    (
      await sql<{ status: string; counted: number; listings: number }>(
        `select r.status, r.created_count as counted,
                (select count(*)::int from listings l where l.import_run_id = r.id) as listings
           from import_runs r where r.id::text = $1`,
        [id],
      )
    )[0]!;
  /** How many open listings stand on a catalog unit, on it or through a waiting unit matched to it. */
  const offers = async (upi: string) =>
    (
      await sql<{ n: number }>(
        `select count(distinct l.id)::int as n from listings l
           left join listing_units d on d.listing_id = l.id and d.open and d.upi = $1
           left join (listing_pending_units x join company_pending_units p on p.id = x.pending_unit_id
                      join catalog_units u on u.unit_key = p.unit_key and u.upi = $1)
                  on x.listing_id = l.id and x.open
          where l.company_id = $2 and (d.listing_id is not null or x.listing_id is not null)`,
        [upi, w.A],
      )
    )[0]!.n;
  /** What the company sees: its listings, the rows of Bảng hàng and the records, ids and times aside. */
  const seen = async () => {
    const data = await asPerson(w, "LA", w.A, (c) => readInventory(c, w.id.LA));
    const bare = (x: unknown) =>
      JSON.parse(
        JSON.stringify(x, (k, v: unknown) =>
          /^(id|listingId|version|pendingUnitId|importRunId|.*At|.*Timestamp|.*Date)$/.test(k)
            ? undefined
            : v,
        )
          .replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "#")
          .replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, "T"),
      ) as unknown;
    return {
      grid: bare(gridOf(data)),
      records: bare(recordsOf(data, new Date("2026-12-23T00:00:00Z"))),
      units: Object.fromEntries(await units()),
    };
  };
  const runIn =
    (companyId: string, who: Person): RunAs =>
    (fn) =>
      withCompany(w.pool, { userId: w.id[who], companyId }, fn);
  return {
    w,
    sql,
    house,
    preview,
    open,
    batch,
    load,
    undo,
    press,
    assign,
    add,
    change,
    close,
    closeOn,
    units,
    made,
    offers,
    seen,
    runIn,
    layer,
    post,
  };
}
type Office = Awaited<ReturnType<typeof office>>;

const opened: Office[] = [];
const start = async (suffix: string) => {
  const o = await office(suffix);
  opened.push(o);
  return o;
};
afterEach(async () => {
  for (const o of opened.splice(0)) await dropWorld(o.w);
});

const waitingOf = async (o: Office) =>
  [...(await o.units())].filter(([, u]) => u.upi === null).map(([code]) => code);

describe("E1 · an import matches the units it made", () => {
  it("a code the catalog has once in the chosen project is matched with no press, as the button would", async () => {
    const byImport = await start("e1a");
    const { upi } = await byImport.house("mau-song", "LK09-01");
    await byImport.load(sheetOf(["LK09-01"]));
    expect((await byImport.units()).get("LK09-01")?.upi, "a unit the import made still waits").toBe(
      upi,
    );

    const byButton = await start("e1b");
    await byButton.load(sheetOf(["LK09-01"]));
    expect((await byButton.units()).get("LK09-01")?.upi).toBeNull();
    await byButton.house("mau-song", "LK09-01");
    await byButton.press();
    expect(await byImport.seen()).toEqual(await byButton.seen());
  }, 120_000);

  it("the learned list names the codes still waiting in the whole file, and the import remembers them all", async () => {
    const o = await start("e1c");
    const codes = codesOf(450, "NA");
    // Every third code is in no catalog, so each of the three batches has both kinds.
    const missing = codes.filter((_, i) => i % 3 === 0);
    for (const c of codes) if (!missing.includes(c)) await o.house("mau-song", c);
    const { id, learned } = await o.load(sheetOf(codes));
    const named = learned.filter((x) => x.concept === "PendingUnit").map((x) => x.name);
    expect((await waitingOf(o)).sort()).toEqual([...missing].sort());
    expect(
      named.filter((c) => !missing.includes(c)),
      "a matched unit is called waiting",
    ).toEqual([]);
    expect([...named].sort()).toEqual([...missing].sort());
    const [run] = await o.sql<{ n: number }>(
      `select jsonb_array_length(learned -> 'pendingUnits')::int as n from import_runs where id::text = $1`,
      [id],
    );
    expect(run!.n, "the import forgot units it made").toBe(codes.length);
  }, 240_000);
});

describe("E2 · nothing is guessed", () => {
  it("absent, twice, elsewhere, a project of the company, no project: five wait and the sixth is matched", async () => {
    const o = await start("e2");
    const { upi } = await o.house("mau-song", "LK01-01");
    await o.house("mau-song", "LK03-01");
    await o.house("mau-song", "LK03-01", "Townhouse", "-b");
    await o.house("mau-doi", "LK04-01");
    for (const c of ["LK05-01", "LK06-01"]) await o.house("mau-song", c);
    const [own] = await o.sql<{ id: string }>(
      `insert into company_pending_subdivisions (company_id, name, name_key) values ($1, '[MAU] Khu của sàn', '[mau] khu của sàn')
       returning id::text`,
      [o.w.A],
    );
    const ours: Project = {
      choice: { pendingSubdivisionId: own!.id },
      name: "[MAU] Khu của sàn",
    };
    await o.load({
      rows: ["LK01-01", "LK02-01", "LK03-01", "LK04-01", "LK05-01", "LK06-01"].map((c) => [
        c,
        "5,2 tỷ",
      ]),
      projects: [SONG, SONG, SONG, SONG, ours, null],
    });
    const now = await o.units();
    expect(now.get("LK01-01")?.upi, "a unit the import made still waits").toBe(upi);
    const rest = ["LK02-01", "LK03-01", "LK04-01", "LK05-01", "LK06-01"].map((c) => [
      c,
      now.get(c),
    ]);
    expect(rest, "matched outside the project").toEqual([
      ["LK02-01", { project: "mau-song", said: "Supplemented", upi: null }],
      ["LK03-01", { project: "mau-song", said: "Supplemented", upi: null }],
      ["LK04-01", { project: "mau-song", said: "Supplemented", upi: null }],
      ["LK05-01", { project: "[MAU] Khu của sàn", said: "Supplemented", upi: null }],
      ["LK06-01", { project: null, said: null, upi: null }],
    ]);
  }, 120_000);
});

describe("E3 · one open listing on a catalog unit", () => {
  type Pair = { upi: string; first: string; later: string };
  const IN_BATCH = 30;
  const ACROSS = 6;
  /** Catalog units that each have two codes, the two spellings taking turns to be the first of the pair. */
  const pairsOf = async (o: Office, n: number) => {
    const pairs: Pair[] = [];
    for (let i = 1; i <= n; i += 1) {
      const code = `LK09-${two(i)}`;
      const { unit, upi } = await o.house("mau-song", code);
      await o.sql(
        `insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'mau')`,
        [unit, `mau-song/GOC-${i}`],
      );
      pairs.push(
        i % 2 ? { upi, first: code, later: `GOC-${i}` } : { upi, first: `GOC-${i}`, later: code },
      );
    }
    return pairs;
  };
  /** An import that says no project: its units wait. Their listings are closed, so a later file may bring them again. */
  const wait = async (o: Office, codes: readonly string[]) => {
    await o.load(sheetOf(codes, null));
    const now = await o.units();
    for (const c of codes) {
      expect(now.get(c)).toMatchObject({ project: null, upi: null });
      await o.close(c);
    }
  };
  it("a unit already on offer keeps the new one waiting; with that listing closed the same file matches", async () => {
    const o = await start("e3a");
    const { upi } = await o.house("mau-song", "LK09-01");
    await o.add({ upi });
    await o.load(sheetOf(["LK09-01"]));
    expect(await o.offers(upi), "two open listings on one unit").toBe(1);
    expect((await o.units()).get("LK09-01")).toEqual({
      project: "mau-song",
      said: "Supplemented",
      upi: null,
    });

    const control = await start("e3b");
    const free = await control.house("mau-song", "LK09-01");
    await control.add({ upi: free.upi });
    await control.sql(
      `with closed as (update listings set standard_status = 'Closed', close_price = 3000000000,
                              close_date = '2026-12-01', version = version + 1 where company_id = $1 returning id)
       update listing_units set open = false where listing_id in (select id from closed)`,
      [control.w.A],
    );
    expect(await control.offers(free.upi)).toBe(0);
    await control.load(sheetOf(["LK09-01"]));
    expect((await control.units()).get("LK09-01")?.upi, "a unit the import made still waits").toBe(
      free.upi,
    );
    expect(await control.offers(free.upi)).toBe(1);
  }, 120_000);

  it.each(["units the file makes", "units an earlier import made at one moment"])(
    "two spellings of one catalog unit in one file, %s: the earlier row is matched, the later waits in its project",
    async (which) => {
      const waited = which === "units an earlier import made at one moment";
      const o = await start(waited ? "e3d" : "e3c");
      // Thirty pairs stand in one batch, where an order left to chance gets all of them right once in a billion runs, and
      // six more across two batches; an order by code never does.
      const pairs = await pairsOf(o, IN_BATCH + ACROSS);
      const inside = pairs.slice(0, IN_BATCH).flatMap((p) => [p.first, p.later]);
      const across = pairs.slice(IN_BATCH);
      const filler = codesOf(BATCH_ROWS - inside.length - ACROSS, "ZZ");
      const rows = [
        ...inside,
        ...across.map((p) => p.first),
        ...filler,
        ...across.map((p) => p.later),
      ];
      const codes = pairs.flatMap((p) => [p.first, p.later]);
      if (waited) await wait(o, rows);
      await o.load(sheetOf(rows));
      const now = await o.units();
      expect(new Set(codes.map((c) => now.get(c)?.project))).toEqual(new Set(["mau-song"]));
      const wrong: string[] = [];
      for (const { upi, first, later } of pairs) {
        const matched = [first, later].filter((c) => now.get(c)?.upi === upi);
        expect(matched.length, "a unit the import made still waits").toBeGreaterThan(0);
        expect(await o.offers(upi), "two open listings on one unit").toBe(1);
        expect(matched).toHaveLength(1);
        if (matched[0] !== first) wrong.push(later);
      }
      expect(wrong, `${which}: the later row of two was matched`).toEqual([]);
    },
    120_000,
  );

  it("units that had a project before the file: the order of their codes, not of age or rows", async () => {
    const o = await start("e3h");
    await o.load(sheetOf(["LK09-01"]));
    await o.load(sheetOf(["GOC-1"]));
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    expect(await waitingOf(o)).toEqual(["GOC-1", "LK09-01"]);
    await o.load(sheetOf(["LK09-01", "GOC-1", "ZZ01-01"]));
    expect(await o.offers(upi), "two open listings on one unit").toBe(1);
    expect(
      await waitingOf(o),
      "units with a project already: another order than their codes",
    ).toEqual(["LK09-01", "ZZ01-01"]);
  }, 120_000);

  const PLACES: [string, Project, Project][] = [
    ["phân khu", { ...SONG, complex: "Khu A" }, { ...SONG, complex: "Khu B" }],
    ["sources of the project", { ...SONG }, { ...SONG, from: "column" }],
  ];
  it.each(PLACES)(
    "two %s in one batch, and two batches: the one that comes first goes first",
    async (what, A, B) => {
      const o = await start(what === "phân khu" ? "e3g" : "e3i");
      const [apart, places, batches] = (await pairsOf(o, 3)) as [Pair, Pair, Pair];
      await wait(o, [apart.later, batches.later]);
      const head: [string, Project][] = [
        [apart.first, A],
        [apart.later, B],
        [places.first, B],
        [places.later, A],
        [batches.first, A],
      ];
      const filler = codesOf(BATCH_ROWS - head.length, "ZZ").map((c): [string, Project] => [c, A]);
      const all: [string, Project][] = [...head, ...filler, [batches.later, A]];
      await o.load({ rows: all.map(([c]) => [c, "5,2 tỷ"]), projects: all.map(([, p]) => p) });
      const now = await o.units();
      const got = [apart, places, batches].map(({ upi, first, later }) =>
        [first, later].filter((c) => now.get(c)?.upi === upi),
      );
      for (const { upi, first, later } of [apart, places, batches]) {
        expect(await o.offers(upi), "two open listings on one unit").toBe(1);
        for (const c of [first, later]) expect(now.get(c)?.project).toBe("mau-song");
      }
      expect(got, "two places or two batches: another order than the rule says").toEqual([
        // A new unit of the first place, before one the company had longer.
        [apart.first],
        // The first place is matched whole, so its later row goes before an earlier row of the second.
        [places.later],
        // The first batch, before a unit of the second the company had longer.
        [batches.first],
      ]);
    },
    120_000,
  );

  it.each([
    "a new unit before one that waited",
    "two that waited since two imports, the newer first",
  ])(
    "two spellings of one catalog unit in one file, %s: the unit the company had first is matched",
    async (which) => {
      const both = which !== "a new unit before one that waited";
      const o = await start(both ? "e3f" : "e3e");
      const pairs = (await pairsOf(o, 10)).map(({ upi, first, later }) => ({
        upi,
        had: first,
        came: later,
      }));
      await wait(
        o,
        pairs.map((p) => p.had),
      );
      if (both)
        await wait(
          o,
          pairs.map((p) => p.came),
        );
      // The unit the company got later stands in the row before.
      await o.load(sheetOf(pairs.flatMap((p) => [p.came, p.had])));
      const now = await o.units();
      const wrong: string[] = [];
      for (const { upi, had, came } of pairs) {
        for (const c of [had, came]) expect(now.get(c)?.project).toBe("mau-song");
        const matched = [had, came].filter((c) => now.get(c)?.upi === upi);
        expect(await o.offers(upi), "two open listings on one unit").toBe(1);
        expect(matched).toHaveLength(1);
        if (matched[0] !== had) wrong.push(came);
      }
      expect(wrong, `${which}: the unit the company had later was matched`).toEqual([]);
    },
    120_000,
  );

  // The file's last row lands on a catalog unit the company has matched already; its first row names that unit by the
  // other code. A match of the first row must not take the unit from a row the preview promised (S4 round 3, t1).
  const NAMED = ["the file makes", "that waited with no project"] as const;
  const ROWS = ["in the same batch", "a batch later"] as const;
  it.each(NAMED.flatMap((unit) => ROWS.map((at) => [unit, at] as const)))(
    "a unit %s, and %s a row on its catalog unit: every row the preview promised has its listing",
    async (unit, at) => {
      const n = NAMED.indexOf(unit) * 2 + ROWS.indexOf(at);
      const o = await start(`e3p${n}`);
      const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
      await o.load(sheetOf(["LK09-01"]));
      expect((await o.units()).get("LK09-01")?.upi).toBe(upi);
      await o.close("LK09-01");
      if (unit === "that waited with no project") await wait(o, ["GOC-1"]);
      const filler = codesOf(BATCH_ROWS - (at === "a batch later" ? 1 : 2), "ZZ");
      const file = sheetOf(["GOC-1", ...filler, "LK09-01"]);
      const promised = (await o.preview(file)).createCount;
      expect(promised).toBe(file.rows.length);
      const { id } = await o.load(file);
      expect(await o.made(id), "a row the preview promised has no listing").toEqual({
        status: "done",
        counted: promised,
        listings: promised,
      });
      expect(await o.offers(upi), "two open listings on one unit").toBe(1);
      const now = await o.units();
      expect(now.get("LK09-01")?.upi, "the unit the company had first lost its match").toBe(upi);
      expect(now.get("GOC-1")).toEqual({ project: "mau-song", said: "Supplemented", upi: null });
    },
    120_000,
  );

  /** A company whose LK09-01 is matched and off the market, and whose catalog unit GOC-1 names as well. */
  const onceMatched = async (suffix: string) => {
    const o = await start(suffix);
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    await o.load(sheetOf(["LK09-01"]));
    await o.close("LK09-01");
    return { o, upi, of: async (code: string) => (await o.units()).get(code)?.upi };
  };
  const FILL = codesOf(BATCH_ROWS, "ZZ");
  const HELD = "a match took the unit of a row still to come";
  const KEPT = "a catalog unit no row waits for was kept free";

  it("a row left out, one on offer at the opening, and one of a batch already written keep no catalog unit free", async () => {
    const left = await onceMatched("e3q");
    const file = { ...sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]), skip: [BATCH_ROWS] };
    const { id } = await left.o.load(file);
    expect((await left.o.made(id)).listings).toBe(BATCH_ROWS);
    expect(await left.of("GOC-1"), KEPT).toBe(left.upi);

    // On offer when the file is opened, so its row is promised nothing; off the market before the first batch.
    const offered = await onceMatched("e3v");
    await offered.o.add({ upi: offered.upi });
    const same = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    expect((await offered.o.preview(same)).createCount).toBe(BATCH_ROWS);
    const opened = await offered.o.open(same);
    await offered.o.closeOn(offered.upi);
    expect((await offered.o.batch(opened, same, 0)).status).toBe(200);
    expect(await offered.of("GOC-1"), KEPT).toBe(offered.upi);

    const past = await onceMatched("e3r");
    const three = sheetOf([...FILL, "LK09-01", ...codesOf(BATCH_ROWS - 1, "ZY"), "GOC-1"]);
    const run = await past.o.open(three);
    for (const b of [0, 1]) expect((await past.o.batch(run, three, b)).status).toBe(200);
    await past.o.closeOn(past.upi);
    expect((await past.o.batch(run, three, 2)).status).toBe(200);
    expect(await past.of("GOC-1"), KEPT).toBe(past.upi);
  }, 240_000);

  /** Writes every batch of an open import and wants each row it promised to have its listing, the unit one offer. */
  const allPromised = async (
    o: Office,
    id: string,
    file: Sheet,
    promised: number,
    upi: string,
    from = 0,
  ) => {
    for (let b = from; b * BATCH_ROWS < file.rows.length; b += 1)
      expect((await o.batch(id, file, b)).status).toBe(200);
    expect(await o.made(id), "a row the preview promised has no listing").toEqual({
      status: "done",
      counted: promised,
      listings: promised,
    });
    expect(await o.offers(upi), "two open listings on one unit").toBe(1);
  };

  // Reading a file matches as well: these four rows were lost to a lookup, not to the pass after a batch.
  it("a code repeated in a later batch leaves the unit to the row after it", async () => {
    const { o, upi } = await onceMatched("e3p1");
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "GOC-1", "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length - 1);
    await allPromised(o, await o.open(file), file, promised, upi);
  }, 120_000);

  it("one house under three codes, a batch each: every row has its listing and one is matched", async () => {
    const o = await start("e3m3");
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    await o.sql(
      `insert into catalog_aliases (object_key, kind, value, source)
       select object_key, kind, 'mau-song/KHAC-1', source from catalog_aliases where value = 'mau-song/GOC-1'`,
    );
    const file = sheetOf([
      "GOC-1",
      ...FILL.slice(1),
      "KHAC-1",
      ...codesOf(BATCH_ROWS - 1, "ZY"),
      "LK09-01",
    ]);
    const id = await o.open(file);
    // The number is the file's own, not the preview's: three new codes are three rows to list.
    await allPromised(o, id, file, 2 * BATCH_ROWS + 1, upi);
  }, 120_000);

  it("a preview of another file between two batches leaves the unit to the row promised it", async () => {
    const { o, upi } = await onceMatched("e3p2");
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    await o.preview(sheetOf(["GOC-1"]), "TL");
    await allPromised(o, id, file, promised, upi, 1);
  }, 120_000);

  it("a row on offer already, in the same batch, leaves the unit to the row promised one that waited", async () => {
    const o = await start("e3p3");
    await o.load(sheetOf(["LK09-01", "GOC-1"]));
    await o.close("LK09-01");
    const file = sheetOf(["GOC-1", ...FILL.slice(1, 10), "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length - 1);
    const id = await o.open(file);
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    await allPromised(o, id, file, promised, upi);
  }, 120_000);

  it("a preview that names the promised unit itself does not match it to a unit taken since", async () => {
    const o = await start("e3p4");
    await o.load(sheetOf(["LK09-01"]));
    await o.close("LK09-01");
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    expect((await o.batch(id, file, 0)).status).toBe(200);
    await o.preview(sheetOf(["LK09-01"]), "TL");
    await allPromised(o, id, file, promised, upi, 1);
  }, 120_000);

  it("a promised unit that waits leaves the unit to a row of another import promised it", async () => {
    const o = await start("e3p5");
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    await o.load(sheetOf(["LK09-01", "GOC-1"]));
    await o.close("LK09-01");
    await o.close("GOC-1");
    const file = sheetOf([...FILL, "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    await o.load(sheetOf(["GOC-1"]), "TL");
    await allPromised(o, id, file, promised, upi);
  }, 120_000);

  it("a promised unit a preview matched since keeps its unit from an earlier batch", async () => {
    const o = await start("e3p6");
    await o.load(sheetOf(["LK09-01", "GOC-1"]));
    await o.close("LK09-01");
    await o.close("GOC-1");
    const file = sheetOf(["LK09-01", ...FILL.slice(1), "GOC-1"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    await o.preview(sheetOf(["GOC-1"]), "TL");
    await allPromised(o, id, file, promised, upi);
  }, 120_000);

  it("a unit that waited at the opening and is in the catalog since is matched once its row is written", async () => {
    const o = await start("e3p7");
    await o.load(sheetOf(["LK09-01"]));
    await o.close("LK09-01");
    const file = sheetOf(["LK09-01"]);
    const id = await o.open(file);
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    expect((await o.batch(id, file, 0)).status).toBe(200);
    expect((await o.units()).get("LK09-01")?.upi, "a unit the row waited on still waits").toBe(upi);
    await allPromised(o, id, file, 1, upi, 1);
  }, 120_000);

  it.each(["a batch later", "in the same batch"])(
    "a unit that waited when the file was opened, found by the catalog since, has its listing %s",
    async (at) => {
      const later = at === "a batch later";
      const o = await start(later ? "e3w" : "e3x");
      // Both units wait and are off the market; the earlier row is GOC-1's.
      await o.load(sheetOf(later ? ["LK09-01"] : ["LK09-01", "GOC-1"]));
      await o.close("LK09-01");
      if (!later) await o.close("GOC-1");
      const file = sheetOf(["GOC-1", ...FILL.slice(1, later ? BATCH_ROWS : 10), "LK09-01"]);
      const promised = (await o.preview(file)).createCount;
      expect(promised).toBe(file.rows.length);
      const id = await o.open(file);
      const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
      await allPromised(o, id, file, promised, upi);
    },
    120_000,
  );

  it("a unit that waited without a project and was given one by hand since has its listing a batch later", async () => {
    const o = await start("e3y");
    await o.load(sheetOf(["LK09-01"], null));
    await o.close("LK09-01");
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    await o.assign(["LK09-01"], "mau-song");
    expect((await o.units()).get("LK09-01")?.upi).toBe(upi);
    await allPromised(o, id, file, promised, upi);
  }, 120_000);

  /**
   * Two houses the file writes under two codes each, a batch apart; `who` gives the project of the first one's second code
   * between the two. The other house is there to see that no other row is lost. With `both`, a third house is given in the
   * same press.
   */
  const givenHalfWay = async (who: Person, both = false) => {
    const o = await start(`e3a_${who.toLowerCase()}${both ? "_2" : ""}`);
    const given = both ? ["LK09-01", "LK09-03"] : ["LK09-01"];
    await o.load(sheetOf(given, null));
    for (const code of given) await o.close(code);
    const [{ upi }, second, third] = (await pairsOf(o, both ? 3 : 2)) as [Pair, Pair, Pair?];
    // The second house is the row's of a unit matched before: the import keeps it from GOC-2, whoever gives a project.
    await o.load(sheetOf(["LK09-02"]));
    await o.close("LK09-02");
    expect((await o.units()).get("LK09-02")?.upi).toBe(second.upi);
    const first = both ? ["GOC-1", "GOC-2", "GOC-3"] : ["GOC-1", "GOC-2"];
    const file = sheetOf([
      ...first,
      ...FILL.slice(first.length),
      "LK09-01",
      "LK09-02",
      ...given.slice(1),
    ]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    expect((await o.units()).get("GOC-1")?.upi, "a unit the import made still waits").toBe(upi);
    await o.assign(given, "mau-song", who);
    return { o, id, file, promised, upi, upis: third ? [upi, third.upi] : [upi] };
  };

  it.each(["LA", "TL"] as const)(
    "a promised unit %s gives its project by hand has its listing all the same",
    async (who) => {
      const { o, id, file, promised, upi } = await givenHalfWay(who);
      await allPromised(o, id, file, promised, upi, 1);
    },
    120_000,
  );

  // A limit the owner took on 2026-12-24 («Nhận hạn chế»), for this one scene: who is only CompanyAdmin may assign
  // (046) and may not see imports (015), so the door cannot tell the unit is promised. Exactly its own row is left out:
  // one for each unit given, so a press that gives two loses two.
  it.each([
    ["a promised unit CA gives its project by hand loses its row, and no other", false],
    ["two promised units CA gives their project in one press lose a row each, and no other", true],
  ] as const)(
    "known limit: %s",
    async (_, both) => {
      const { o, id, file, promised, upis } = await givenHalfWay("CA", both);
      expect((await o.batch(id, file, 1)).status).toBe(200);
      const listings = promised - upis.length;
      expect(await o.made(id), "the known limit of CompanyAdmin is another one now").toEqual({
        status: "done",
        counted: listings,
        listings,
      });
      for (const upi of upis) expect(await o.offers(upi), "two open listings on one unit").toBe(1);
    },
    120_000,
  );

  it("a unit an undo of another import puts in the project again has its listing all the same", async () => {
    const o = await start("e3h_undo");
    // Two imports say one project by two keys: the company's own, and the catalog's of the same name (row DT-5).
    const [own] = await o.sql<{ id: string }>(
      `insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, lower($2)) returning id::text`,
      [o.w.A, SONG.name],
    );
    const first = await o.load(
      sheetOf(["LK09-01"], { choice: { pendingSubdivisionId: own!.id }, name: SONG.name }),
    );
    await o.close("LK09-01");
    await o.load(sheetOf(["LK09-01"]));
    await o.close("LK09-01");
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    expect((await o.units()).get("GOC-1")?.upi, "a unit the import made still waits").toBe(upi);
    await o.undo(first.id);
    await allPromised(o, id, file, promised, upi, 1);
  }, 120_000);

  it.each([0, 1])(
    "another import of the company before batch %i leaves the unit to the row promised it, a day later too",
    async (written) => {
      const { o, upi, of } = await onceMatched(`e3z${written}`);
      const file = sheetOf([...FILL, "LK09-01"].slice(written ? 0 : BATCH_ROWS - 1));
      const promised = (await o.preview(file)).createCount;
      expect(promised).toBe(file.rows.length);
      const id = await o.open(file);
      if (written) expect((await o.batch(id, file, 0)).status).toBe(200);
      await o.sql(
        "update import_runs set created_at = now() - interval '1 day' where id::text = $1",
        [id],
      );
      await o.load(sheetOf(["GOC-1"]), "TL");
      expect(await of("GOC-1"), HELD).toBeNull();
      await allPromised(o, id, file, promised, upi, written);
    },
    120_000,
  );

  it("another import leaves the unit too when the row promised it waited at the opening and is matched since", async () => {
    const o = await start("e3w2");
    await o.load(sheetOf(["LK09-01"]));
    await o.close("LK09-01");
    const file = sheetOf([...FILL, "LK09-01"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    await o.press();
    expect((await o.units()).get("LK09-01")?.upi).toBe(upi);
    await o.load(sheetOf(["GOC-1"]));
    expect((await o.units()).get("GOC-1")?.upi, HELD).toBeNull();
    await allPromised(o, id, file, promised, upi);
  }, 120_000);

  it("an import left half way keeps its units from another import until it is undone", async () => {
    const { o, upi, of } = await onceMatched("e3k");
    const file = sheetOf([...FILL, "LK09-01"]);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    await o.undo(id);
    await o.load(sheetOf(["GOC-1"]));
    expect(await of("GOC-1"), KEPT).toBe(upi);
  }, 120_000);

  it.each(["half way", "written to its end"])(
    "a unit that waited because of an import %s is matched as that import is undone, with no press",
    async (how) => {
      const { o, upi, of } = await onceMatched(`e3r_${how.replaceAll(" ", "_")}`);
      const file = sheetOf([...FILL, "LK09-01"]);
      const id = await o.open(file);
      expect((await o.batch(id, file, 0)).status).toBe(200);
      const other = await o.load(sheetOf(["GOC-1"]), "TL");
      expect(await of("GOC-1"), HELD).toBeNull();
      if (how !== "half way") expect((await o.batch(id, file, 1)).status).toBe(200);
      expect(await of("GOC-1"), HELD).toBeNull();
      await o.undo(id);
      expect(await of("GOC-1"), "a unit that waited for an undone import still waits").toBe(upi);
      expect(await o.made(other.id)).toEqual({ status: "done", counted: 1, listings: 1 });
      expect(await o.offers(upi), "two open listings on one unit").toBe(1);
    },
    120_000,
  );

  it("undoing an import leaves the unit that waited because of another one, though it had made its own listing on it", async () => {
    const { o, upi, of } = await onceMatched("e3r_c");
    const file = sheetOf([...FILL, "LK09-01"]);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    await o.load(sheetOf(["GOC-1"]), "TL");
    expect((await o.batch(id, file, 1)).status).toBe(200);
    await o.closeOn(upi);
    await o.close("GOC-1");
    const before = await o.units();
    const third = await o.load(sheetOf(["LK09-01"]));
    expect(await of("GOC-1"), HELD).toBeNull();
    await o.undo(third.id);
    expect(await o.units(), "an undo changed what it had not made").toEqual(before);
  }, 120_000);

  /**
   * Every door that matches waiting units, used between the two batches of a file that writes one house under two codes.
   * Each gets GOC-1 listed and waiting for its own reason, and answers with what somebody then does. Every door is tried on
   * both things a row still to come needs: its own unit, and the house (S4 round 4, t3).
   */
  const ownProject = async (o: Office, name: string) => {
    const [own] = await o.sql<{ id: string }>(
      `insert into company_pending_subdivisions (company_id, name, name_key) values ($1, $2, lower($2)) returning id::text`,
      [o.w.A, name],
    );
    return { id: own!.id, project: { name, choice: { pendingSubdivisionId: own!.id } } };
  };
  /** The catalog says GOC-1 only from now on: until then nothing finds the house by that code. */
  const saidSince = async (o: Office) => {
    const [gone] = await o.sql<{ object_key: string; source: string }>(
      "delete from catalog_aliases where value = 'mau-song/GOC-1' returning object_key, source",
    );
    return () =>
      o.sql(
        "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', 'mau-song/GOC-1', $2)",
        [gone!.object_key, gone!.source],
      );
  };
  const DOORS: Record<string, (o: Office) => Promise<() => Promise<unknown>>> = {
    "a project given by hand": async (o) => {
      await o.load(sheetOf(["GOC-1"], null));
      return () => o.assign(["GOC-1"], "mau-song");
    },
    "a link of its project": async (o) => {
      const { id, project } = await ownProject(o, "Khu Bến Mẫu");
      await o.load(sheetOf(["GOC-1"], project));
      return async () => {
        const body = { subdivisionKey: "mau-song" };
        const res = await o.layer.link(await o.post("company-layer/link", body), id);
        expect(res.status, await res.clone().text()).toBe(200);
      };
    },
    "an undo of an import it waited for": async (o) => {
      const half = await o.open(sheetOf([...FILL, "LK09-01"]));
      await o.load(sheetOf(["GOC-1"]), "TL");
      return () => o.undo(half);
    },
    "an undo that puts it in the project again": async (o) => {
      const { project } = await ownProject(o, SONG.name);
      const first = await o.load(sheetOf(["GOC-1"], project));
      await o.close("GOC-1");
      await o.load(sheetOf(["GOC-1"]));
      return () => o.undo(first.id);
    },
    "the button": async (o) => {
      const say = await saidSince(o);
      await o.load(sheetOf(["GOC-1"]));
      return async () => {
        await say();
        await o.press();
      };
    },
    "a load of the catalog": async (o) => {
      const say = await saidSince(o);
      await o.load(sheetOf(["GOC-1"]));
      return async () => {
        await say();
        await matchPendingUnits(o.runIn(o.w.A, "LA"));
      };
    },
  };
  // What the owner took on 2026-12-24 («Nhận cả ba»), as main does: the button and a load of the catalog keep nothing, and
  // no door but an import and its undo keeps the catalog unit of a row still to come. One row is lost there, and no other.
  const KEEPS_THE_HOUSE = ["an undo of an import it waited for"];

  /** The very unit has more ways: a row that lists it off the market, and a unit there only since the file was opened. */
  const out = (o: Office) => o.load({ ...sheetOf(["GOC-1"]), withdrawn: true }, "TL");
  const WAYS: Record<string, { ready: (typeof DOORS)[string]; unmade?: true }> = {
    ...Object.fromEntries(Object.entries(DOORS).map(([door, ready]) => [door, { ready }])),
    "a file that takes it off the market": {
      ready: async (o) => {
        const say = await saidSince(o);
        await o.load(sheetOf(["GOC-1"]));
        return async () => {
          await say();
          await out(o);
        };
      },
    },
    "a file that says its project and takes it off the market": {
      ready: async (o) => {
        await o.load(sheetOf(["GOC-1"], null));
        return () => out(o);
      },
    },
    "a file that makes it off the market": { ready: async (o) => () => out(o), unmade: true },
  };
  const LIMITS = ["the button", "a load of the catalog"];

  // «Since»: the company had no such unit when the file was opened, so all the import knows of the row is its code.
  // A unit in a project of the company's own is no unit of a file that says the catalog's: that row promises none.
  const CELLS = Object.entries(WAYS).flatMap(([way, { unmade }]) =>
    (unmade || way === "a link of its project" ? [true] : [false, true]).map(
      (since) => [way, since ? "since" : "before", since] as const,
    ),
  );
  it.each(CELLS.map((c, n) => [...c, n] as const))(
    "between two batches, %s matches the very unit a later row lists, there %s the file was opened",
    async (way, _, since, n) => {
      const { o, upi, of } = await onceMatched(`e3o${n}`);
      const { ready, unmade } = WAYS[way]!;
      const begin = async () => {
        const act = await ready(o);
        if (!unmade) await o.close("GOC-1");
        return act;
      };
      const early = since ? null : await begin();
      const file = sheetOf(["LK09-01", ...FILL.slice(1), "GOC-1"]);
      const promised = (await o.preview(file)).createCount;
      expect(promised).toBe(file.rows.length);
      const id = await o.open(file);
      const act = early ?? (await begin());
      expect((await o.batch(id, file, 0)).status).toBe(200);
      expect(await o.offers(upi), "the first row did not take the house").toBe(1);
      expect((await of("GOC-1")) ?? null, HELD).toBeNull();
      await act();
      if (!LIMITS.includes(way)) return allPromised(o, id, file, promised, upi, 1);
      expect((await o.batch(id, file, 1)).status).toBe(200);
      expect(await o.made(id), "a limit the owner took is another one now").toEqual({
        status: "done",
        counted: promised - 1,
        listings: promised - 1,
      });
      expect(await o.offers(upi), "two open listings on one unit").toBe(1);
    },
    120_000,
  );

  it("a unit an undo retires and another file makes again since is still the one a later row lists", async () => {
    const o = await start("e3y1");
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    const first = await o.load({ ...sheetOf(["GOC-1"], null), withdrawn: true });
    const file = sheetOf(["LK09-01", ...FILL.slice(1), "GOC-1"]);
    const promised = (await o.preview(file)).createCount;
    expect(promised).toBe(file.rows.length);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    expect(await o.offers(upi), "the first row did not take the house").toBe(1);
    await o.undo(first.id);
    expect((await o.units()).has("GOC-1"), "the undo retired no unit").toBe(false);
    await out(o);
    await allPromised(o, id, file, promised, upi, 1);
  }, 120_000);

  it("a unit that waited because of a code an import had yet to make is matched as that import is undone", async () => {
    const o = await start("e3y2");
    const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
    const of = async (code: string) => (await o.units()).get(code)?.upi;
    const half = await o.open(sheetOf([...FILL, "GOC-1"]));
    await o.load(sheetOf(["GOC-1"]), "TL");
    expect(await of("GOC-1"), "the unit the import made still waits").toBe(upi);
    await o.close("GOC-1");
    await o.load(sheetOf(["LK09-01"]), "TL");
    expect(await of("LK09-01"), HELD).toBeNull();
    await o.undo(half);
    expect(await of("LK09-01"), "a unit that waited for an undone import still waits").toBe(upi);
  }, 120_000);

  // Both codes new to the company, so nothing but the file says that a later row needs the house (the sweep of 2026-12-24).
  it.each([
    ["before its first batch, and its listing closed", 0],
    ["before its first batch, off the market", 1],
    ["between its batches, off the market", 2],
  ] as const)(
    "a unit another file makes since, %s, leaves both rows of one house their listing",
    async (_, n) => {
      const o = await start(`e3z${n}`);
      const [{ upi }] = (await pairsOf(o, 1)) as [Pair];
      const file = sheetOf(["LK09-01", ...FILL.slice(1), "GOC-1"]);
      const promised = (await o.preview(file)).createCount;
      expect(promised).toBe(file.rows.length);
      const id = await o.open(file);
      if (n === 2) expect((await o.batch(id, file, 0)).status).toBe(200);
      if (n === 0) {
        await o.load(sheetOf(["GOC-1"]), "TL");
        await o.close("GOC-1");
      } else await out(o);
      await allPromised(o, id, file, promised, upi, n === 2 ? 1 : 0);
    },
    120_000,
  );

  it.each(Object.keys(DOORS).map((door, n) => [door, n] as const))(
    "between two batches, %s matches another unit into the house a later row needs",
    async (door, n) => {
      const { o, upi, of } = await onceMatched(`e3h${n}`);
      const act = await DOORS[door]!(o);
      const file = sheetOf([...FILL, "LK09-01"]);
      const promised = (await o.preview(file)).createCount;
      expect(promised).toBe(file.rows.length);
      const id = await o.open(file);
      expect((await o.batch(id, file, 0)).status).toBe(200);
      expect(await of("GOC-1"), HELD).toBeNull();
      await act();
      if (KEEPS_THE_HOUSE.includes(door)) {
        expect(await of("GOC-1"), HELD).toBeNull();
        return allPromised(o, id, file, promised, upi, 1);
      }
      expect(await of("GOC-1"), "the door matched nothing").toBe(upi);
      expect((await o.batch(id, file, 1)).status).toBe(200);
      expect(await o.made(id), "a limit the owner took is another one now").toEqual({
        status: "done",
        counted: promised - 1,
        listings: promised - 1,
      });
      expect(await o.offers(upi), "two open listings on one unit").toBe(1);
    },
    120_000,
  );

  it("the row makes no listing after all: the unit is named as waiting, and the button matches it", async () => {
    const { o, upi, of } = await onceMatched("e3s");
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    // Between the two batches somebody lists the unit by hand.
    await o.add({ upi });
    const last = await o.batch(id, file, 1);
    expect(last.status).toBe(200);
    const { learned } = (await last.json()) as { learned: LearnedItem[] };
    expect(await o.made(id)).toEqual({ status: "done", counted: BATCH_ROWS, listings: BATCH_ROWS });
    expect(await of("GOC-1"), HELD).toBeNull();
    const named = learned.filter((x) => x.concept === "PendingUnit").map((x) => x.name);
    expect(named.sort(), "the units said to wait are not those that wait").toEqual(
      (await waitingOf(o)).sort(),
    );
    await o.closeOn(upi);
    await o.press();
    expect(await of("GOC-1"), "the button no longer matches the unit").toBe(upi);
  }, 120_000);

  it("an import half way keeps nothing from the button, nor from a project said by hand", async () => {
    const button = await onceMatched("e3t");
    const file = sheetOf(["GOC-1", ...FILL.slice(1), "LK09-01"]);
    const id = await button.o.open(file);
    expect((await button.o.batch(id, file, 0)).status).toBe(200);
    expect(await button.of("GOC-1"), HELD).toBeNull();
    await button.o.press();
    expect(await button.of("GOC-1"), KEPT).toBe(button.upi);

    const hand = await onceMatched("e3u");
    await hand.o.load(sheetOf(["GOC-1"], null));
    const other = sheetOf([...FILL, "LK09-01"]);
    const run = await hand.o.open(other);
    expect((await hand.o.batch(run, other, 0)).status).toBe(200);
    expect(await hand.of("GOC-1")).toBeNull();
    await hand.o.change("GOC-1", { field: "record", project: { subdivisionKey: "mau-song" } });
    expect(await hand.of("GOC-1"), KEPT).toBe(hand.upi);
  }, 240_000);
});

describe("E4 · undoing the import takes its match back", () => {
  const CODE = "LK09-01";
  type Seen = Awaited<ReturnType<Office["seen"]>>;
  type Records = Record<string, { listings: { number: number; standardStatus: string }[] }>;
  type Rows = { "Listing.standardStatus": string }[];
  /** The same view without the closed listings, and so without the place each listing of a record has among them. */
  const openOnly = (seen: Seen) => ({
    ...seen,
    grid: (seen.grid as Rows).filter((r) => r["Listing.standardStatus"] !== "Closed"),
    records: Object.values(seen.records as Records).map((r) => ({
      ...r,
      listings: r.listings
        .filter((l) => l.standardStatus !== "Closed")
        .map((l) => ({ ...l, number: 0 })),
    })),
  });
  const matched = async (o: Office, upi: string, says = "a unit the import made still waits") =>
    expect((await o.units()).get(CODE)?.upi, says).toBe(upi);

  it("alone: the company stands as if the import never ran", async () => {
    const o = await start("e4a");
    const { upi } = await o.house("mau-song", CODE);
    const before = await o.seen();
    const { id } = await o.load(sheetOf([CODE]));
    await matched(o, upi);
    await o.undo(id);
    expect(await o.offers(upi), "an undone import left its match").toBe(0);
    expect(await o.seen(), "an undone import left its match").toEqual(before);
  }, 120_000);

  it.each(["the import that made the unit", "the later import"])(
    "two imports say its project and %s is undone: the unit stays, in the project and matched",
    async (which) => {
      const first = which === "the import that made the unit";
      const o = await start(first ? "e4b" : "e4c");
      const { upi } = await o.house("mau-song", CODE);
      const one = await o.load(sheetOf([CODE]));
      await matched(o, upi);
      // A unit is on offer once, so the second file comes after the first listing is closed.
      await o.close(CODE);
      const later = await o.load(sheetOf([CODE], SONG, "6,3 tỷ"));
      expect(await o.offers(upi)).toBe(1);
      await o.undo(first ? one.id : later.id);
      expect((await o.units()).get(CODE), "an undo took what another import said").toEqual({
        project: "mau-song",
        said: "Supplemented",
        upi,
      });
      expect(await o.offers(upi)).toBe(first ? 1 : 0);

      // A company where only the import that stays ran. The first listing was closed by hand, so no undo takes it: where
      // its import is the undone one, it is the one thing left out of the comparison.
      const only = await start(first ? "e4b_only" : "e4c_only");
      await only.house("mau-song", CODE);
      await only.load(first ? sheetOf([CODE], SONG, "6,3 tỷ") : sheetOf([CODE]));
      if (!first) await only.close(CODE);
      const [now, wanted] = [await o.seen(), await only.seen()];
      if (first) {
        const left = openOnly(now);
        expect(
          (now.grid as Rows).length - left.grid.length,
          "more than the closed one left out",
        ).toBe(1);
        expect(left, "an undo left another state").toEqual(openOnly(wanted));
      } else expect(now, "an undo left another state").toEqual(wanted);
    },
    120_000,
  );

  // The one exception the rule names; so on main before this row too (evidence/hoan-tac-xem-truoc.md).
  it.each(["on offer still", "closed, so the undone import listed the unit again"])(
    "a match the preview of the undone file made stays: the unit has its project from an earlier import, its listing %s",
    async (first) => {
      const again = first !== "on offer still";
      const o = await start(again ? "e4h" : "e4e");
      await o.load(sheetOf([CODE]));
      const { upi } = await o.house("mau-song", CODE);
      expect((await o.units()).get(CODE)).toEqual({
        project: "mau-song",
        said: "Supplemented",
        upi: null,
      });
      if (again) await o.close(CODE);
      const later = sheetOf([CODE, "LK88-01"]);
      await o.preview(later);
      await matched(o, upi, "a preview made no match");
      const { id } = await o.load(later);
      expect((await o.made(id)).listings).toBe(again ? 2 : 1);
      if (again)
        expect(
          await o.sql(
            `select 1 from import_runs r cross join lateral jsonb_array_elements(r.learned -> 'places') s
              where r.id::text = $1 and s -> 'units' ? (select id::text from company_pending_units
                where raw_code = $2 and company_id = $3 and retired_at is null)`,
            [id, CODE, o.w.A],
          ),
          "the undone import said nothing of the unit",
        ).not.toEqual([]);
      // The code finds two houses by now, so a match taken back would not come again.
      await o.house("mau-song", CODE, "Townhouse", "-b");
      await o.undo(id);
      expect((await o.units()).has("LK88-01"), "the import was not undone").toBe(false);
      await matched(o, upi, "a match whose project stays was taken back");
      expect((await o.units()).get(CODE)?.project).toBe("mau-song");
      expect(await o.offers(upi)).toBe(again ? 0 : 1);
    },
    120_000,
  );

  it.each(["finished later", "undone"])(
    "an import left half way and %s: no listing is lost and none is counted wrong",
    async (then) => {
      const o = await start(then === "undone" ? "e4g" : "e4f");
      const { unit, upi } = await o.house("mau-song", CODE);
      const other = await o.house("mau-song", "LK10-01");
      await o.sql(
        `insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', 'mau-song/GOC-1', 'mau')`,
        [unit],
      );
      await o.load(sheetOf([CODE]));
      await matched(o, upi);
      await o.close(CODE);
      const before = await o.seen();
      const file = sheetOf(["GOC-1", "LK10-01", ...codesOf(BATCH_ROWS - 2, "ZZ"), CODE]);
      const id = await o.open(file);
      expect((await o.batch(id, file, 0)).status).toBe(200);
      expect(await o.made(id)).toEqual({
        status: "open",
        counted: BATCH_ROWS,
        listings: BATCH_ROWS,
      });
      const half = await o.units();
      expect(half.get("LK10-01")?.upi, "a unit the import made still waits").toBe(other.upi);
      expect(half.get("GOC-1")?.upi, "a match took the unit of a row still to come").toBeNull();
      if (then === "undone") {
        await o.undo(id);
        expect(await o.made(id)).toMatchObject({ status: "undone", listings: 0 });
        expect(await o.seen(), "an import undone half way left something").toEqual(before);
        return;
      }
      expect((await o.batch(id, file, 1)).status).toBe(200);
      expect(await o.made(id), "a row the preview promised has no listing").toEqual({
        status: "done",
        counted: file.rows.length,
        listings: file.rows.length,
      });
      expect(await o.offers(upi), "two open listings on one unit").toBe(1);
      await matched(o, upi, "the unit the company had first lost its match");
    },
    120_000,
  );

  it("a listing whose price a person changed stays with that price; its unit waits with no project", async () => {
    const o = await start("e4d");
    const { upi } = await o.house("mau-song", CODE);
    const { id } = await o.load(sheetOf([CODE]));
    await matched(o, upi);
    await o.change(CODE, { field: "listPrice", listPrice: 7_100_000_000 });
    await o.undo(id);
    expect((await o.units()).get(CODE), "an undone import left its match").toEqual({
      project: null,
      said: null,
      upi: null,
    });
    const rows = await o.sql<{ price: number }>(
      "select list_price::float8 as price from listings where company_id = $1",
      [o.w.A],
    );
    expect(rows).toEqual([{ price: 7_100_000_000 }]);
  }, 120_000);
});

describe("E5 · what a person changed before the match stands", () => {
  // Pairwise different: the first file, the person, the later file, and for the subtype the catalog too.
  const CASES = [
    ["price", { field: "listPrice", listPrice: 7_100_000_000 }, "mau-song"],
    [
      "subtype",
      { field: "unitAttributes", propertySubType: "Single Family Residence" },
      "mau-song",
    ],
    ["project", { field: "record", project: { subdivisionKey: "mau-doi" } }, "mau-doi"],
  ] as const;
  it.each(CASES)(
    "%s",
    async (what, body, project) => {
      const o = await start(`e5_${what}`);
      const code = "LK09-01";
      const said = (kind: string) => (what === "subtype" ? { kind } : {});
      await o.load({ ...sheetOf([code], SONG, "5,2 tỷ"), ...said("Unimproved Land") });
      const kindNow = async () =>
        (
          await o.sql<{ kind: string | null }>(
            `select property_sub_type as kind from listings where company_id = $1`,
            [o.w.A],
          )
        ).map((r) => r.kind);
      expect(await kindNow(), "the first file did not say its subtype").toEqual([
        what === "subtype" ? "Unimproved Land" : null,
      ]);
      await o.change(code, body);
      const upi = {
        "mau-song": (await o.house("mau-song", code, "Townhouse")).upi,
        "mau-doi": (await o.house("mau-doi", code, "Townhouse")).upi,
      };
      await o.load({ ...sheetOf(["LK77-01", code], SONG, "6,3 tỷ"), ...said("Condominium") });
      const now = (await o.units()).get(code);
      expect(now?.upi, "the later import did not match the unit").toBeTruthy();
      expect(now?.upi, "matched in the file project, not the person one").toBe(upi[project]);
      expect(now?.project).toBe(project);
      const [row] = await o.sql<{ price: number; kind: string | null }>(
        `select l.list_price::float8 as price, l.property_sub_type as kind from listings l
         join listing_pending_units x on x.listing_id = l.id join company_pending_units p on p.id = x.pending_unit_id
        where p.raw_code = $1 and l.company_id = $2`,
        [code, o.w.A],
      );
      expect(row!.price, "a price a person changed was overwritten").toBe(
        what === "price" ? 7_100_000_000 : 5_200_000_000,
      );
      if (what === "subtype")
        expect(row!.kind, "a subtype a person chose was overwritten").toBe(
          "Single Family Residence",
        );
    },
    120_000,
  );
});

describe("E6 · what a batch costs", () => {
  // The counts are judged beside a copy of the tree without the match (rang/dem-cau.mjs); alone they only say what happened.
  const CASES = [
    ["no-low-rise", 0],
    ["all-there", 200],
    ["none-of-the-codes", 0],
  ] as const;
  it.each(CASES)(
    "one batch of 200 rows, %s",
    async (name, matched) => {
      const o = await start(`e6_${name.replaceAll("-", "_")}`);
      const codes = codesOf(200, "NA");
      if (name === "all-there") for (const c of codes) await o.house("mau-song", c);
      if (name === "none-of-the-codes")
        for (const c of codesOf(40, "ZZ")) await o.house("mau-song", c);
      const t = sheetOf(codes);
      const id = await o.open(t);
      let statements = 0;
      const real = pg.Client.prototype.query;
      const spy = vi.spyOn(pg.Client.prototype, "query").mockImplementation(function (
        this: pg.Client,
        ...args: unknown[]
      ) {
        statements += 1;
        return (real as (...a: unknown[]) => unknown).apply(this, args) as never;
      } as never);
      const from = performance.now();
      const res = await o.batch(id, t, 0);
      const took = Math.round(performance.now() - from);
      spy.mockRestore();
      expect(res.status, await res.clone().text()).toBe(200);
      const got = [...(await o.units()).values()].filter((u) => u.upi !== null).length;
      console.info(`[tu-khop] ${name}: ${statements} statements, ${got} matched, ${took} ms`);
      const out = process.env["TU_KHOP_OUT"];
      if (out) appendFileSync(out, `${JSON.stringify({ name, statements, matched: got })}\n`);
      else expect(got, "a unit the import made still waits").toBe(matched);
    },
    240_000,
  );
});

// Not an eval of the contract, which counts statements: a guard of one read, by the rows Postgres goes through for it. It
// sees a join of every pair, not a list compared one by one inside `= any(…)`: Postgres hashes a list given as a value.
describe("the look for the rows still to come", () => {
  it("1,000 rows of a file left open among 2,000 waiting units: each is read a few times, not once for each pair", async () => {
    const o = await start("nhin");
    const units = await o.sql<{ id: string; raw_code: string }>(
      `insert into company_pending_units (company_id, raw_code)
       select $1, 'X' || n || '-01' from generate_series(1, 2000) as n returning id::text, raw_code`,
      [o.w.A],
    );
    const waiting = units.slice(0, 1000).map((r) => r.id);
    const run = { id: randomUUID(), awaited: { "0": { catalog: [], waiting, codes: [] } } };
    type Node = Record<string, number | undefined> & { Plans?: Node[] };
    /** The rows of a plan, those it left out included, over every time a step was run. */
    const rowsOf = (n: Node): number =>
      (n["Actual Loops"] ?? 0) *
        ((n["Actual Rows"] ?? 0) +
          (n["Rows Removed by Filter"] ?? 0) +
          (n["Rows Removed by Join Filter"] ?? 0)) +
      (n.Plans ?? []).reduce((sum, p) => sum + rowsOf(p), 0);
    let read = 0;
    const found = await o.runIn(
      o.w.A,
      "LA",
    )((c) => {
      const counted = {
        query: async (text: string, values?: unknown[]) => {
          const { rows } = await c.query(`explain (analyze, format json) ${text}`, values);
          read += rowsOf((rows[0] as { "QUERY PLAN": { Plan: Node }[] })["QUERY PLAN"][0]!.Plan);
          return c.query(text, values);
        },
      };
      return stillToCome(counted as never, run);
    });
    expect(found.waiting.size).toBe(1000);
    expect(read, "the look for the rows still to come compares every pair").toBeLessThan(
      20 * units.length,
    );
  }, 120_000);
});

describe("E7 · two people import at once", () => {
  const LETTERS = "-ABCDEFGHIJ";
  /** What Postgres counted on this database; a session tells it within a second of going idle. */
  const deadlocks = async (o: Office) => {
    await new Promise((r) => setTimeout(r, 1_200));
    const [row] = await o.sql<{ n: number }>(
      "select deadlocks::int as n from pg_stat_database where datname = current_database()",
    );
    return row!.n;
  };
  it("ten rounds of forty shared units in opposite orders: both end, each unit matched and on offer once", async () => {
    const o = await start("e7");
    const run = o.runIn(o.w.A, "LA");
    for (let round = 1; round <= 10; round += 1) {
      const codes = codesOf(40, `N${LETTERS[round]}`);
      const upis: string[] = [];
      // The second file has the first twenty in the opposite order, then the others by another code the catalog keeps of
      // them: those make waiting units of their own.
      const same: string[] = [];
      const others: string[] = [];
      for (const [n, c] of codes.entries()) {
        const { unit, upi } = await o.house("mau-song", c);
        upis.push(upi);
        if (n < 20) {
          same.unshift(c);
          continue;
        }
        const other = c.replace(/^N/, "G");
        others.push(other);
        await o.sql(
          `insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'mau')`,
          [unit, `mau-song/${other}`],
        );
      }
      const mine = sheetOf(codes);
      const theirs = sheetOf([...same, ...others]);
      const ids = [await o.open(mine, "LA"), await o.open(theirs, "TL")] as const;
      // Both batches stand waiting at once, on the company's hold or on each other: they do overlap.
      let free!: () => void;
      const go = new Promise<void>((r) => (free = r));
      let held!: () => void;
      const taken = new Promise<void>((r) => (held = r));
      const holder = run(async (c) => {
        await holdMatches(c, "import");
        held();
        await go;
      });
      await taken;
      const both = Promise.all([o.batch(ids[0], mine, 0, "LA"), o.batch(ids[1], theirs, 0, "TL")]);
      try {
        await expect
          .poll(
            async () =>
              (
                await o.sql<{ n: number }>(
                  `select count(distinct l.pid)::int as n from pg_locks l join pg_stat_activity a on a.pid = l.pid
                    where not l.granted and a.datname = current_database()`,
                )
              )[0]!.n,
            { message: "the two batches did not overlap", timeout: 5_000 },
          )
          .toBe(2);
      } finally {
        free();
        await holder;
      }
      const answers = await both;
      expect(await deadlocks(o), "deadlock").toBe(0);
      for (const res of answers) expect(res.status, await res.clone().text()).toBe(200);
      const runs = await o.sql<{ status: string }>(
        "select status from import_runs where id::text = any($1::text[])",
        [[...ids]],
      );
      expect(runs.map((r) => r.status)).toEqual(["done", "done"]);
      // Whoever wrote first listed forty; the other the twenty codes that are not in the first file.
      const wrote = [await o.made(ids[0]), await o.made(ids[1])];
      expect(
        wrote.map((m) => m.listings).sort((a, b) => a - b),
        "one of two imports left out a row it promised",
      ).toEqual([20, 40]);
      expect(wrote.map((m) => m.counted).sort((a, b) => a - b)).toEqual([20, 40]);
      const now = [...(await o.units()).values()].map((u) => u.upi);
      const onOffer: number[] = [];
      for (const upi of upis) onOffer.push(await o.offers(upi));
      expect(Math.max(...onOffer), "two open listings on one unit").toBeLessThanOrEqual(1);
      expect(
        upis.map((upi) => now.filter((x) => x === upi).length),
        "a unit the import made still waits",
      ).toEqual(upis.map(() => 1));
      expect(onOffer).toEqual(upis.map(() => 1));
    }
  }, 300_000);
});

describe("E8 · another company", () => {
  it("the same code waiting in the same project of another company: none of its rows change", async () => {
    const o = await start("e8");
    const code = "LK09-01";
    // The other company imports the same file first, while the catalog has no house: it has a unit that waits, its
    // listing and an import of its own, so no table below is compared empty with empty.
    await o.sql(
      `update company_members set roles = '{CompanyAdmin,ListAgent}' where company_id = $1 and user_id = $2`,
      [o.w.B, o.w.id.Y],
    );
    await o.load(sheetOf([code]), "Y");
    const { upi } = await o.house("mau-song", code);
    const TABLES = ["company_pending_units", "listings", "listing_pending_units", "import_runs"];
    const rowsOfB = () =>
      Promise.all(
        TABLES.map((t) =>
          o.sql(`select to_jsonb(t) as row from ${t} t where company_id = $1 order by 1`, [o.w.B]),
        ),
      );
    const before = await rowsOfB();
    expect(
      before.map((rows) => rows.length),
      "a table of the other company has nothing to compare",
    ).toEqual([1, 1, 1, 1]);
    expect((await o.units(o.w.B)).get(code)?.project).toBe("mau-song");
    await o.load(sheetOf([code]));
    expect(await rowsOfB(), "a row of another company changed").toEqual(before);
    expect((await o.units()).get(code)?.upi, "a unit the import made still waits").toBe(upi);
  }, 120_000);

  it("an import half way in one company keeps no catalog unit from the other", async () => {
    const o = await start("e8b");
    await o.sql(
      `update company_members set roles = '{CompanyAdmin,ListAgent}' where company_id = $1 and user_id = $2`,
      [o.w.B, o.w.id.Y],
    );
    const { unit, upi } = await o.house("mau-song", "LK09-01");
    await o.sql(
      `insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', 'mau-song/GOC-1', 'mau')`,
      [unit],
    );
    await o.load(sheetOf(["LK09-01"]));
    await o.close("LK09-01");
    const file = sheetOf(["GOC-1", ...codesOf(BATCH_ROWS - 1, "ZZ"), "LK09-01"]);
    const id = await o.open(file);
    expect((await o.batch(id, file, 0)).status).toBe(200);
    expect((await o.units()).get("GOC-1")?.upi, "the import kept nothing").toBeNull();
    await o.load(sheetOf(["GOC-1"]), "Y");
    expect(
      (await o.units(o.w.B)).get("GOC-1")?.upi,
      "an import of another company kept a catalog unit free",
    ).toBe(upi);
  }, 120_000);
});
