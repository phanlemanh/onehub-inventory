// Row DT-9 (ma-can-khong-co-day) carries the lock of row NT-D: one pass over the units of a company at a time. On this
// lane's Postgres, through the real doors: a company that waits never stops another, a person is not refused while files
// are imported, every door answers by name, and a refused press leaves nothing. The cases are those of row NT-D, whose own
// file sets them on its contexts; the lock over a client that only answers is in tests/khoa-khop-can.test.ts.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { fold, label } from "@/modules/company-config";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { holdMatches, matchPendingUnits, pressAgain } from "@/modules/company-config/server";
import { addPendingUnit, type RunAs } from "@/modules/company-config/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES, type Choices } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { BATCH_ROWS } from "@/modules/imports/server";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { dropWorld, world, type Person } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const ORIGIN = "http://127.0.0.1:3486";
const HEADERS = [label("Unit"), label("ListPrice")];

interface Table {
  headers: string[];
  rows: string[][];
}

/** Codes no catalog has, forty to a row of houses: NA01-01, NA01-02 … */
const rowsOf = (n: number, block: string) =>
  Array.from({ length: n }, (_, i) => {
    const two = (k: number) => String(k).padStart(2, "0");
    return [`${block}${two(Math.floor(i / 40) + 1)}-${two((i % 40) + 1)}`, "5,2 tỷ"];
  });

/** Every code of the file is kept as a unit that waits, which is what the person says on the import screen. */
const choicesOf = (t: Table): Choices => ({
  ...NO_CHOICES,
  units: Object.fromEntries(t.rows.map((r) => [fold(r[0]!), { pending: true as const }])),
});

/** One company with two projects of the catalog, its real doors, and what its people do through them. */
async function office(suffix: string) {
  const w = await world(suffix);
  await w.db.owner.query(
    `insert into catalog_nodes (slug, name, node_type, subdivision_slug) values
       ('mau-song', 'Khu đô thị Sông Mẫu', 'project', null), ('mau-doi', 'Khu đô thị Đồi Mẫu', 'project', null)`,
  );
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-khoa-khop", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
  const listings = createListingsHandlers({ door, withCompany });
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
  const sql = async <T extends Record<string, unknown>>(text: string, values: unknown[] = []) =>
    (await w.db.owner.query<T>(text, values)).rows;
  const preview = async (who: Person, t: Table) => {
    const res = await h.preview(
      request("imports/preview", "POST", { ...t, choices: choicesOf(t) }, await cookieOf(who)),
    );
    expect(res.status).toBe(200);
    return (await res.json()) as { counts: Record<string, number>; createCount: number };
  };
  const open = async (who: Person, t: Table) => {
    const m = await preview(who, t);
    const res = await h.open(
      request(
        "imports",
        "POST",
        {
          ...t,
          choices: choicesOf(t),
          fileName: "bang.xlsx",
          sheetName: "Trang tính1",
          listAgentUserId: w.id.LA,
          expected: { ...m.counts, createCount: m.createCount },
        },
        await cookieOf(who),
      ),
    );
    const body = (await res.json()) as { id: string };
    expect(res.status).toBe(201);
    return body;
  };
  const batch = async (who: Person, id: string, t: Table, b: number) => {
    const rows = t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS);
    const last = (b + 1) * BATCH_ROWS >= t.rows.length;
    const body = { ...t, rows, choices: choicesOf(t), batchNo: b, rowOffset: b * BATCH_ROWS, last };
    return h.batch(request(`imports/${id}/batches`, "POST", body, await cookieOf(who)), id);
  };
  const apply = async (who: Person, t: Table) => {
    const { id } = await open(who, t);
    for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1) {
      const res = await batch(who, id, t, b);
      expect(res.status, await res.clone().text()).toBe(200);
    }
    return { id };
  };
  const asked = async (who: Person, id: string, change: unknown) => {
    const [row] = await sql<{ version: number }>(
      "select version from listings where id::text = $1",
      [id],
    );
    const body = { version: row!.version, change };
    return listings.change(request(`listings/${id}`, "PATCH", body, await cookieOf(who)), id);
  };
  return { w, h, request, cookieOf, sql, preview, open, batch, apply, asked };
}
type Office = Awaited<ReturnType<typeof office>>;

describe("khoa khop · one company waiting never stops another", () => {
  const BUSY = { error: "matches-busy" };
  let o: Office;
  let layer: ReturnType<typeof createCompanyLayerHandlers>;
  let adding: ReturnType<typeof createAddListingHandlers>;
  const holder = async (company: string) => {
    const c = o.w.db.owner;
    await c.query("begin");
    await c.query(
      "select pg_advisory_xact_lock(hashtextextended('company_unit_matches:' || $1, 0))",
      [company],
    );
    return async () => void (await c.query("rollback"));
  };
  const written = () =>
    o.sql(
      `select (select count(*)::int from listings) as listings, (select count(*)::int from import_runs) as runs,
              (select count(*)::int from company_pending_units where subdivision_key is not null) as placed`,
    );
  beforeAll(async () => {
    o = await office("khoa_khop_can");
    const door = (r: Request, a: ActionName) => openDoor(() => o.w.pool, tokenFrom(r), a);
    layer = createCompanyLayerHandlers({ door, withCompany });
    adding = createAddListingHandlers({ door, withCompany });
  });
  afterAll(() => dropWorld(o.w));

  const waiting = async (who: Person, company: string, rawCode: string) => {
    const run: RunAs = (fn) =>
      withCompany(o.w.pool, { userId: o.w.id[who], companyId: company }, fn);
    const made = await addPendingUnit(run, { rawCode });
    if (!made.ok) throw new Error(made.problem);
    return made.id;
  };
  const assign = async (who: Person, id: string) =>
    layer.assign(
      o.request(
        "company-layer/pending-units/assign",
        "POST",
        { ids: [id], subdivisionKey: "mau-song" },
        await o.cookieOf(who),
      ),
    );

  it("ten people waiting in one company: the other company is served, and they are told by name", async () => {
    const mine = await waiting("LA", o.w.A, "CK-01");
    const other = await waiting("Y", o.w.B, "CK-01");
    await o.cookieOf("Y");
    await o.cookieOf("LA");
    const free = await holder(o.w.A);
    const from = Date.now();
    // Without a limit nobody here ever answers: the test lets go by itself, so that it is red and not stuck.
    const giveUp = setTimeout(() => void free(), 45_000);
    try {
      const ten = Array.from({ length: 10 }, () => assign("LA", mine));
      await new Promise((r) => setTimeout(r, 300));
      const asked = Date.now();
      const read = await withCompany(o.w.pool, { userId: o.w.id.Y, companyId: o.w.B }, (c) =>
        c.query("select id from listings"),
      );
      const readIn = Date.now() - asked;
      const served = await assign("Y", other);
      const took = Date.now() - asked;
      expect(read.rows).toBeDefined();
      expect(readIn, "one company waiting stopped another from reading").toBeLessThan(1_000);
      expect(served.status).toBe(200);
      expect(took, "one company waiting stopped another").toBeLessThan(2_000);
      for (const r of await Promise.all(ten)) {
        expect(r.status, "a person was left waiting without a word").toBe(503);
        expect(await r.json()).toEqual(BUSY);
      }
      console.info(
        `[khoa-khop] mười lượt của sàn A gặp khoá bận: sàn B đọc ${readIn} ms, đọc rồi gán ${took} ms; sàn A được trả lời sau ${Date.now() - from} ms`,
      );
    } finally {
      clearTimeout(giveUp);
      await free().catch(() => {});
    }
    // The limit was the lock's alone: the same press now goes through.
    expect((await assign("LA", mine)).status).toBe(200);
  }, 70_000);

  it("a step refused half way through a file goes on from there: every row once", async () => {
    const ROWS = 450;
    const t = { headers: HEADERS, rows: rowsOf(ROWS, "NC") };
    const { id } = await o.open("LA", t);
    const step = (b: number) => o.batch("LA", id, t, b);
    const codes = async () =>
      (
        await o.sql<{ n: number; units: number }>(
          `select count(*)::int as n, count(distinct x.pending_unit_id)::int as units
             from listings l join listing_pending_units x on x.listing_id = l.id
            where l.import_run_id::text = $1`,
          [id],
        )
      )[0];
    expect((await step(0)).status).toBe(200);
    const free = await holder(o.w.A);
    try {
      const refused = await step(1);
      expect([refused.status, await refused.json()]).toEqual([503, BUSY]);
    } finally {
      await free();
    }
    expect(await codes(), "a refused step wrote rows").toEqual({ n: 200, units: 200 });
    // «Thử lại» sends that very step again; sent once more, as when its answer was lost, it writes nothing new.
    for (const b of [1, 1, 2]) expect((await step(b)).status, `step ${b}`).toBe(200);
    expect(await codes(), "a row is missing or twice there").toEqual({ n: ROWS, units: ROWS });
  }, 120_000);

  it("two real imports at once, five people pressing all the while: nobody is refused", async () => {
    const ROWS = 1_200;
    const ids: string[] = [];
    for (const n of [1, 2, 3, 4, 5]) ids.push(await waiting("LA", o.w.A, `NN${n}-01`));
    // Signed in one after the other: two sign-ins of one person at once would use up each other's code.
    for (const who of ["LA", "TL"] as const) await o.cookieOf(who);
    let going = true;
    const took: number[] = [];
    const refused: unknown[] = [];
    const from = Date.now();
    const imports = Promise.all([
      o.apply("LA", { headers: HEADERS, rows: rowsOf(ROWS, "NA") }),
      o.apply("TL", { headers: HEADERS, rows: rowsOf(ROWS, "NB") }),
    ]).finally(() => (going = false));
    const people = ids.map(async (id) => {
      while (going) {
        const at = Date.now();
        const r = await assign("LA", id);
        took.push(Date.now() - at);
        if (r.status !== 200) refused.push([r.status, await r.json()]);
        await new Promise((next) => setTimeout(next, 50));
      }
    });
    await Promise.all([imports, ...people]);
    took.sort((a, b) => a - b);
    console.info(
      `[khoa-khop] hai người nạp ${ROWS} dòng mỗi người trong ${Date.now() - from} ms: ${took.length} lượt gán, bị từ chối ${refused.length}, giữa ${took[took.length >> 1]} ms, lâu nhất ${took.at(-1)} ms`,
    );
    expect(refused, "a person was refused while two imports ran").toEqual([]);
    expect(took.length).toBeGreaterThan(10);
  }, 180_000);

  it("many companies busy at once, a person pressing in each: a company at rest is served", async () => {
    const BUSY_COMPANIES = 6;
    const as =
      (companyId: string): RunAs =>
      (fn) =>
        withCompany(o.w.pool, { userId: o.w.id.LA, companyId }, fn);
    let free!: () => void;
    const done = new Promise<void>((r) => (free = r));
    const companies = Array.from({ length: BUSY_COMPANIES }, () => crypto.randomUUID());
    // Without the limit nobody lets go before the test does: red, not stuck.
    const giveUp = setTimeout(() => free(), 6_000);
    const passes = companies.map((id) =>
      as(id)(async (c) => {
        await holdMatches(c, "import");
        await done;
      }),
    );
    await new Promise((r) => setTimeout(r, 300));
    const presses = companies.flatMap((id) =>
      [1, 2].map(() => pressAgain(() => as(id)((c) => holdMatches(c, "press")))),
    );
    await new Promise((r) => setTimeout(r, 300));
    try {
      const at = Date.now();
      await as(o.w.B)((c) => c.query("select id from listings"));
      const took = Date.now() - at;
      console.info(`[khoa-khop] ${BUSY_COMPANIES} sàn cùng bận: sàn rảnh đọc ${took} ms`);
      expect(took, "busy companies together stopped one at rest").toBeLessThan(1_000);
    } finally {
      clearTimeout(giveUp);
      free();
      await Promise.all([...passes, ...presses]);
    }
  }, 40_000);

  it("every door answers by name, a preview still shows, a command waits, and nothing is written", async () => {
    // A finished import, one still open, and a waiting unit the catalog has had since: each door has work to do.
    const rowsAt = (k: number) => ({ headers: HEADERS, rows: [[`KH${k}-01`, "5,2 tỷ"]] });
    const done = await o.apply("LA", rowsAt(1));
    const half = await o.open("LA", rowsAt(2));
    const found = await waiting("LA", o.w.A, "KH09-01");
    expect((await assign("LA", found)).status).toBe(200);
    const tail = "0".repeat(24);
    await o.sql(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'mau-song', 'KH09', 'urn:onehub:upi:thu:song-kh09')`,
      [`bld_1${tail}7`],
    );
    await o.sql(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
                                  property_type, property_sub_type, low_rise_type, stories)
       values ($1, 'urn:onehub:upi:thu:mau-song-kh09-01', 'mau-song', $2, 'KH09', '01', 'Residential', 'Townhouse', 'Attached', 3)`,
      [`unt_1${tail}7`, `bld_1${tail}7`],
    );
    const [listing] = await o.sql<{ id: string }>(
      "select id::text from listings where import_run_id::text = $1",
      [done.id],
    );
    const m = await o.preview("LA", rowsAt(3));
    const cookie = await o.cookieOf("LA");
    const post = (path: string, body: unknown = {}) => o.request(path, "POST", body, cookie);
    const doors: Record<string, () => Promise<Response>> = {
      assign: () => assign("LA", found),
      match: () => layer.match(post("company-layer/pending-units/match")),
      add: () =>
        adding.add(post("listings", { unit: { upi: "urn:onehub:upi:thu:mau-song-kh09-01" } })),
      record: () =>
        o.asked("LA", listing!.id, { field: "record", project: { subdivisionKey: "mau-doi" } }),
      move: () =>
        o.asked("LA", listing!.id, { field: "unit", upi: "urn:onehub:upi:thu:mau-song-kh09-01" }),
      open: () =>
        o.h.open(
          post("imports", {
            ...rowsAt(3),
            choices: choicesOf(rowsAt(3)),
            fileName: "bang.xlsx",
            sheetName: "Trang tính1",
            expected: { ...m.counts, createCount: m.createCount },
          }),
        ),
      batch: () => o.batch("LA", half.id!, rowsAt(2), 0),
      undo: () => o.h.undo(post(`imports/${done.id}/undo`), done.id),
    };
    const seen = async () =>
      (
        await o.h.preview(
          post("imports/preview", {
            headers: HEADERS,
            rows: [["KH09-01", "5,2 tỷ"]],
            choices: NO_CHOICES,
          }),
        )
      ).json();
    const matchedYet = async () =>
      (
        await o.sql<{ n: number }>(
          "select count(*)::int as n from company_pending_units where id::text = $1 and unit_key is not null",
          [found],
        )
      )[0]!.n;
    const [before] = await written();
    const free = await holder(o.w.A);
    // The command of a catalog load waits as long as it takes: a company it skipped would keep its units waiting.
    let loaded = false;
    const load = matchPendingUnits((fn) =>
      withCompany(o.w.pool, { userId: o.w.id.CA, companyId: o.w.A }, fn),
    ).then((r) => ((loaded = true), r));
    const answers: Record<string, unknown> = {};
    const took: Record<string, number> = {};
    const giveUp = setTimeout(() => void free(), 90_000);
    try {
      const from = Date.now();
      const shown = await seen();
      expect(Date.now() - from, "a preview waited").toBeLessThan(2_000);
      expect(shown.canApply, "a preview was refused").toBe(true);
      expect(await matchedYet(), "a preview wrote a match beside another pass").toBe(0);
      await Promise.all(
        Object.entries(doors).map(async ([name, press]) => {
          const r = await press();
          took[name] = Date.now() - from;
          answers[name] = [r.status, await r.json()];
        }),
      );
    } finally {
      clearTimeout(giveUp);
      await free().catch(() => {});
    }
    console.info("[khoa-khop] mỗi cửa chờ (ms)", JSON.stringify(took));
    expect(answers).toEqual(Object.fromEntries(Object.keys(doors).map((d) => [d, [503, BUSY]])));
    expect(loaded, "the command gave up or went past the other pass").toBe(false);
    expect((await load).matched, "the command left a unit waiting").toBe(1);
    expect(await matchedYet()).toBe(1);
    expect(await written(), "a refused press left something behind").toEqual([before]);
    // Each goes through once the lock is free.
    expect((await doors["batch"]!()).status).toBe(200);
    expect((await doors["undo"]!()).status).toBe(200);
  }, 120_000);

  it("every door a person presses comes again when somebody of the company already waits", async () => {
    // Two presses wait their turn in the database, so each of these finds no place there and must be tried again.
    const [first, second, given] = [
      await waiting("LA", o.w.A, "BL01-01"),
      await waiting("LA", o.w.A, "BL01-03"),
      await waiting("LA", o.w.A, "BL01-02"),
    ];
    // Saving the record and moving a listing to another unit each have a listing of their own: on one, the door that got
    // in second had an old version and was refused for that (409).
    const rows = [
      ["BL02-01", "5,2 tỷ"],
      ["BL02-02", "5,2 tỷ"],
    ];
    const done = await o.apply("LA", { headers: HEADERS, rows });
    const [listing, moved] = await o.sql<{ id: string }>(
      "select id::text from listings where import_run_id::text = $1",
      [done.id],
    );
    const cookie = await o.cookieOf("LA");
    const post = (path: string, body: unknown) => o.request(path, "POST", body, cookie);
    const free = await holder(o.w.A);
    const statuses: Record<string, number> = {};
    try {
      const ahead = [assign("LA", first), assign("LA", second)];
      await new Promise((r) => setTimeout(r, 200));
      const doors: Record<string, Promise<Response>> = {
        assign: assign("LA", given),
        match: layer.match(post("company-layer/pending-units/match", {})),
        add: adding.add(post("listings", { unit: { code: "BL03-01" } })),
        record: o.asked("LA", listing!.id, {
          field: "record",
          project: { subdivisionKey: "mau-doi" },
        }),
        // Refused by its own rule once it gets in: the catalog has no such unit.
        move: o.asked("LA", moved!.id, { field: "unit", upi: "urn:onehub:upi:thu:khong-co" }),
      };
      await new Promise((r) => setTimeout(r, 500));
      await free();
      for (const press of ahead) expect((await press).status).toBe(200);
      for (const [door, answer] of Object.entries(doors)) statuses[door] = (await answer).status;
    } finally {
      await free().catch(() => {});
    }
    expect(statuses, "a person was refused though the units came free").toEqual({
      assign: 200,
      match: 200,
      add: 201,
      record: 200,
      move: 400,
    });
  }, 40_000);

  it("the limit is this lock's alone: the rows written after it wait as they always did", async () => {
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    const limit = () =>
      run(async (c) => {
        const read = async () =>
          ((await c.query("show lock_timeout")).rows[0] as { lock_timeout: string }).lock_timeout;
        const before = await read();
        await holdMatches(c, "import");
        return [before, await read()];
      });
    const [before, after] = await limit();
    expect(after, "every later lock of the import has the limit too").toBe(before);
  });

  it("matching many waiting units keeps nobody waiting while their codes are looked up", async () => {
    const UNITS = 40;
    await o.sql(
      `insert into company_pending_units (company_id, raw_code, subdivision_key)
       select $1, 'KM-' || n, 'mau-song' from generate_series(1, ${UNITS}) n`,
      [o.w.A],
    );
    const ctx = { userId: o.w.id.LA, companyId: o.w.A };
    let held = false;
    let whileHeld = 0;
    let lookedUp = 0;
    const run: RunAs = (fn) =>
      withCompany(o.w.pool, ctx, async (c) => {
        const counted = {
          query: async (...q: Parameters<typeof c.query>) => {
            if (held) whileHeld += 1;
            else lookedUp += 1;
            const answer = await c.query(...q);
            if (String(q[0]).includes("company_unit_matches")) held = true;
            return answer;
          },
        } as unknown as typeof c;
        return fn(counted).finally(() => (held = false));
      });
    const { waiting: left } = await matchPendingUnits(run, undefined, "press");
    expect(left).toBeGreaterThanOrEqual(UNITS);
    expect(whileHeld, "the others wait while the codes are looked up").toBeLessThan(6);
    expect(lookedUp, "no code was looked up").toBeGreaterThan(UNITS);
  });

  /** The four doors a person presses, each with work of its own to do and pressed again and again. */
  const pressable = async (name: string) => {
    const cookie = await o.cookieOf("LA");
    const unit = await waiting("LA", o.w.A, `${name}1-01`);
    const { id } = await o.apply("LA", { headers: HEADERS, rows: [[`${name}2-01`, "5,2 tỷ"]] });
    const [listing] = await o.sql<{ id: string }>(
      "select id::text from listings where import_run_id::text = $1",
      [id],
    );
    let n = 0;
    return {
      add: () =>
        adding.add(
          o.request("listings", "POST", { unit: { code: `${name}3-${(n += 1)}0` } }, cookie),
        ),
      assign: () => assign("LA", unit),
      record: () =>
        o.asked("LA", listing!.id, {
          field: "record",
          project: { subdivisionKey: (n += 1) % 2 ? "mau-doi" : "mau-song" },
        }),
      match: () => layer.match(o.request("company-layer/pending-units/match", "POST", {}, cookie)),
    };
  };

  it("two imports with steps as long as on the real server, five people at the four doors: each gets in", async () => {
    // A step of 200 rows sends about 1,800 statements; at the trip to the database measured there that is this long.
    const STEP_MS = 5_500;
    const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const doors = await pressable("KB");
    let going = true;
    const long = [1, 2].map(async () => {
      while (going) {
        await run(async (c) => {
          await holdMatches(c, "import");
          await pause(STEP_MS);
        });
        await pause(20);
      }
    });
    const took: string[] = [];
    const refused: unknown[] = [];
    try {
      await Promise.all(
        (["add", "assign", "record", "match", "add"] as const).map(async (door, k) => {
          await pause(200 * (k + 1));
          for (let again = 0; again < 2; again += 1) {
            const at = Date.now();
            const r = await doors[door]();
            took.push(`${door} ${Date.now() - at}`);
            if (!r.ok) refused.push([door, r.status, await r.json()]);
            await pause(500);
          }
        }),
      );
    } finally {
      going = false;
      await Promise.all(long);
    }
    console.info(`[khoa-khop] lô ${STEP_MS} ms, năm người ở bốn cửa: ${took.join(", ")} ms`);
    expect(refused, "a person was refused while two imports ran").toEqual([]);
  }, 180_000);

  // The steps of an import, one after another as the screen sends them: each holds the units, then lets go for as long as
  // one answer takes to reach the browser and come back.
  it.each([
    { imports: 1, hold: 1_500, gap: 100, presses: 3, what: "one long import" },
    { imports: 1, hold: 1_500, gap: 5, presses: 3, what: "one import that leaves no room" },
    { imports: 2, hold: 400, gap: 100, presses: 3, what: "two imports that take turns" },
  ])(
    "a person's add gets in beside $what",
    async ({ imports, hold, gap, presses }) => {
      const run: RunAs = (fn) => withCompany(o.w.pool, { userId: o.w.id.LA, companyId: o.w.A }, fn);
      const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
      let going = true;
      const long = Array.from({ length: imports }, async () => {
        while (going) {
          await run(async (c) => {
            await holdMatches(c, "import");
            await pause(hold);
          });
          await pause(gap);
        }
      });
      const cookie = await o.cookieOf("LA");
      const took: number[] = [];
      try {
        for (let k = 1; k <= presses; k += 1) {
          // Each press falls in the middle of a step, not in the gap the one before it left through.
          await pause(200);
          const at = Date.now();
          const code = `KG${imports}${gap}-${k}0`;
          const r = await adding.add(o.request("listings", "POST", { unit: { code } }, cookie));
          expect(r.status, `press ${k}: ${await r.clone().text()}`).toBe(201);
          took.push(Date.now() - at);
        }
      } finally {
        going = false;
        await Promise.all(long);
      }
      console.info(
        `[khoa-khop] ${imports} lượt nạp, lô ${hold} ms, hở ${gap} ms: ${took.join(", ")} ms`,
      );
    },
    60_000,
  );
});
