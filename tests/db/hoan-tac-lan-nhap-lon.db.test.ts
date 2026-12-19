// Row NT-K2, eval E7 (AC-7) on this lane's Postgres: undoing an import retires its pending units in one statement.
// Everything goes through the real /api/v1/imports handlers, the identity door and withCompany under the API role;
// fixtures are written as the owner. Three questions:
//   1. Is the result of an undo the same as on the code before the fix? Compared with a snapshot this same file took on
//      the branch base (HOAN_TAC_GHI=<path> writes it there; `rang/hoan-tac-goc.json` is the committed copy).
//   2. Does an undo of 400, 800 and 1,600 pending units stay within Hỏi-1? Each size runs three times; every 1,600 run
//      ≤ 15 s and median t(1,600) / median t(400) ≤ 6 (ruling A8).
//   3. Does company B stay as it was? Under the forced row rules of the real run (asserted), and in a world of its own
//      whose row rules on the two pending tables are loosened for that world only (ruling A6): there a statement that
//      lost its company bound reaches B's rows, and the same assertions go red naming B's pending unit.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { fold, label } from "@/modules/company-config";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { NO_CHOICES, type Choices } from "@/modules/imports";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

/** The branch base the snapshot must come from (plan, Global Constraints). */
const BASE = "9e3f87bca";
const SNAPSHOT = fileURLToPath(
  new URL("../../_acceptance/nap-tep-ai-siet-bai-canh/rang/hoan-tac-goc.json", import.meta.url),
);
/** Set on the base tree only: write the snapshot to this path instead of comparing with it. */
const WRITE = process.env["HOAN_TAC_GHI"];

/** Hỏi-1, fixed before any number was seen (ruling A8). */
const SIZES = [400, 800, 1600] as const;
const RUNS = 3;
const LIMIT_S = 15;
const MAX_RATIO = 6;

const MINUTE = 60_000;

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3486";
const URL_ = `${ORIGIN}/api/v1/imports`;

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function importWorld(suffix: string) {
  const w = await world(`hoan_tac_lon_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-hoan-tac-lon", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createImportsHandlers({ door, withCompany });
  const listings = createListingsHandlers({ door, withCompany });
  const cookies = new Map<Person, string>();
  const cookie = async (who: Person): Promise<string> => {
    const have = cookies.get(who);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== w.A)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, c),
      );
    cookies.set(who, c);
    return c;
  };
  return { w, h, listings, cookie };
}

type Env = Awaited<ReturnType<typeof importWorld>>;

/** Preview, open and every batch of one import as the screen sends them; returns the import's id. */
async function importAll(
  e: Env,
  headers: string[],
  rows: string[][],
  choices: Choices,
): Promise<string> {
  const cookie = await e.cookie("LA");
  const p = await e.h.preview(req(`${URL_}/preview`, "POST", { headers, rows, choices }, cookie));
  const pb = (await p.json()) as { counts: Record<string, number>; createCount: number };
  expect([p.status, pb.createCount]).toEqual([200, rows.length]);
  const open = await e.h.open(
    req(
      URL_,
      "POST",
      {
        headers,
        rows,
        choices,
        fileName: "bang-hang-mau.xlsx",
        sheetName: "Sheet1",
        expected: { ...pb.counts, createCount: pb.createCount },
      },
      cookie,
    ),
  );
  expect(open.status).toBe(201);
  const { id } = (await open.json()) as { id: string };
  const batches = Math.ceil(rows.length / BATCH_ROWS);
  for (let b = 0; b < batches; b += 1) {
    const res = await e.h.batch(
      req(
        `${URL_}/${id}/batches`,
        "POST",
        {
          headers,
          rows: rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
          choices,
          batchNo: b,
          rowOffset: b * BATCH_ROWS,
          last: b === batches - 1,
        },
        cookie,
      ),
      id,
    );
    const json = (await res.json()) as { created?: number; error?: string };
    expect([res.status, json.error]).toEqual([200, undefined]);
  }
  return id;
}

const pendingChoices = (codes: readonly string[], base: Choices = NO_CHOICES): Choices => ({
  ...base,
  units: Object.fromEntries(codes.map((c) => [fold(c), { pending: true as const }])),
});

interface UndoBody {
  removed: string[];
  kept: string[];
  keptCodes: string[];
  retired: number;
}

async function undo(e: Env, id: string): Promise<{ status: number; body: UndoBody }> {
  const res = await e.h.undo(req(`${URL_}/${id}/undo`, "POST", {}, await e.cookie("LA")), id);
  return { status: res.status, body: (await res.json()) as UndoBody };
}

// ---- The result of an undo, in terms that do not depend on ids ------------------------------------------------------

interface Normalised {
  removed: number[];
  kept: number[];
  keptCodes: string[];
  retired: number;
  /** Company A's pending units of the case, by raw code without the case's prefix. */
  retiredCodes: string[];
  liveCodes: string[];
}

async function normalise(
  e: Env,
  body: UndoBody,
  runId: string,
  rowCount: number,
  prefix: string,
): Promise<Normalised> {
  const rowOf = new Map(
    Array.from({ length: rowCount }, (_, r) => [listingIdOf(runId, r), r] as const),
  );
  const rows = (ids: string[]) => ids.map((id) => rowOf.get(id) ?? -1).sort((a, b) => a - b);
  const strip = (code: string) => (code.startsWith(prefix) ? code.slice(prefix.length) : code);
  const pending = (
    await e.w.db.owner.query<{ raw_code: string; gone: boolean }>(
      `select raw_code, retired_at is not null as gone from company_pending_units
        where company_id = $1 and left(raw_code, $2) = $3 order by raw_code`,
      [e.w.A, prefix.length, prefix],
    )
  ).rows;
  return {
    removed: rows(body.removed),
    kept: rows(body.kept),
    keptCodes: body.keptCodes.map(strip).sort(),
    retired: body.retired,
    retiredCodes: pending.filter((p) => p.gone).map((p) => strip(p.raw_code)),
    liveCodes: pending.filter((p) => !p.gone).map((p) => strip(p.raw_code)),
  };
}

/** Every difference from the snapshot, naming each pending unit by its raw code; [] when equal. */
function undoDiffers(got: Normalised, want: Normalised, prefix: string): string[] {
  const out: string[] = [];
  for (const k of ["removed", "kept", "keptCodes", "retired"] as const)
    if (JSON.stringify(got[k]) !== JSON.stringify(want[k]))
      out.push(`undo differs: ${k} ${JSON.stringify(got[k])}, snapshot ${JSON.stringify(want[k])}`);
  const state = (n: Normalised, code: string) =>
    n.retiredCodes.includes(code) ? "retired" : n.liveCodes.includes(code) ? "live" : "absent";
  const codes = [
    ...new Set([...got.retiredCodes, ...got.liveCodes, ...want.retiredCodes, ...want.liveCodes]),
  ].sort();
  for (const code of codes)
    if (state(got, code) !== state(want, code))
      out.push(
        `undo differs: ${prefix}${code} ${state(got, code)} here, ${state(want, code)} in the snapshot`,
      );
  return out;
}

interface Snapshot {
  commit: string;
  cases: Record<string, Normalised>;
}

/** Writes the case into the snapshot (base tree) or compares it with the committed one. */
function againstSnapshot(key: string, got: Normalised, prefix: string): string[] {
  if (WRITE) {
    const path = resolve(process.cwd(), WRITE);
    const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const have: Snapshot = existsSync(path)
      ? (JSON.parse(readFileSync(path, "utf8")) as Snapshot)
      : { commit, cases: {} };
    mkdirSync(dirname(path), { recursive: true });
    const next: Snapshot = { commit, cases: { ...have.cases, [key]: got } };
    writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`);
    return [];
  }
  if (!existsSync(SNAPSHOT))
    return [`snapshot missing: run the snapshot cases on ${BASE} with HOAN_TAC_GHI=<path>`];
  const snap = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as Snapshot;
  if (!snap.commit.startsWith(BASE)) return [`snapshot not taken on ${BASE}: ${snap.commit}`];
  const want = snap.cases[key];
  if (!want) return [`snapshot has no case ${key}`];
  return undoDiffers(got, want, prefix);
}

// ---- The small case: every kind of pending unit an undo meets --------------------------------------------------------

const SMALL = "K2-S-";
const HEADERS = ["Mã căn", "Block", "Giá chào", "Trạng thái", "Lý do ngừng"];

/**
 * Import 1 (the one undone) makes six pending units: P1–P3 plain; P4 whose listing the file withdrew (closed, version
 * 1, so the undo removes it) and which import 2 then lists again, open; P5 the owner matched to the catalog since
 * (`unit_key`); P6 whose listing was edited through PATCH (version 2, kept). Returns import 1's id; nothing is undone.
 */
async function smallScenario(e: Env, prefix = SMALL): Promise<string> {
  const c = (n: number) => `${prefix}P${n}`;
  const rows = [
    [c(1), "[MAU] Toà", "950tr", "", ""],
    [c(2), "[MAU] Toà", "1 tỷ", "", ""],
    [c(3), "", "", "", ""],
    [c(4), "[MAU] Toà", "1 tỷ", label("StatusWithdrawn"), label("WithdrawnUnreachable")],
    [c(5), "[MAU] Toà", "1 tỷ", "", ""],
    [c(6), "[MAU] Toà", "950tr", "", ""],
  ];
  const choices = pendingChoices(
    rows.map((r) => r[0]!),
    {
      ...NO_CHOICES,
      columns: {
        1: { target: { standard: "Unit.buildingName" } },
        4: { target: { standard: "Listing.withdrawnReason" } },
      },
    },
  );
  const first = await importAll(e, HEADERS, rows, choices);
  const o = e.w.db.owner;
  const unitKey = (
    await o.query<{ unit_key: string }>(
      "select unit_key from catalog_units order by unit_key limit 1",
    )
  ).rows[0]!.unit_key;
  await o.query(
    `update company_pending_units set unit_key = $3, matched_at = now()
      where company_id = $1 and raw_code = $2`,
    [e.w.A, c(5), unitKey],
  );
  const edited = listingIdOf(first, 5);
  const patch = await e.listings.change(
    req(
      `${ORIGIN}/api/v1/listings/${edited}`,
      "PATCH",
      { version: 1, change: { field: "listPrice", listPrice: 960000000 } },
      await e.cookie("LA"),
    ),
    edited,
  );
  expect(patch.status).toBe(200);
  await importAll(e, ["Mã căn"], [[c(4)]], NO_CHOICES);
  // The case holds what it is meant to hold before the undo runs.
  const held = (
    await o.query<{ raw_code: string; matched: boolean; open_elsewhere: boolean }>(
      `select p.raw_code, p.unit_key is not null as matched,
              exists (select from listing_pending_units x join listings l on l.id = x.listing_id
                       where x.pending_unit_id = p.id and x.open
                         and l.import_run_id is distinct from $2) as open_elsewhere
         from company_pending_units p where p.company_id = $1 and left(p.raw_code, $3) = $4
        order by p.raw_code`,
      [e.w.A, first, prefix.length, prefix],
    )
  ).rows;
  expect(held.map((h) => [h.raw_code.slice(prefix.length), h.matched, h.open_elsewhere])).toEqual([
    ["P1", false, false],
    ["P2", false, false],
    ["P3", false, false],
    ["P4", false, true],
    ["P5", true, false],
    ["P6", false, false],
  ]);
  const version = (
    await o.query<{ version: number }>("select version from listings where id = $1", [edited])
  ).rows[0]!.version;
  expect(version).toBe(2);
  return first;
}

// ---- Company B and the row rules -------------------------------------------------------------------------------------

/** Both pending tables keep forced row rules in the world of the real run. */
async function forcedRowRules(e: Env): Promise<Record<string, boolean>> {
  const { rows } = await e.w.db.owner.query<{ relname: string; forced: boolean }>(
    `select relname, relrowsecurity and relforcerowsecurity as forced from pg_class
      where relname in ('company_pending_units', 'listing_pending_units') and relkind = 'r'
      order by relname`,
  );
  return Object.fromEntries(rows.map((r) => [r.relname, r.forced]));
}

/** This world only: a row of either pending table is read and changed whatever its company. */
async function loosenRowRules(e: Env): Promise<void> {
  await e.w.db.owner.query(`
    create policy k2_break_read on company_pending_units for select using (true);
    create policy k2_break_update on company_pending_units for update using (true) with check (true);
    create policy k2_break_read on listing_pending_units for select using (true);
    create policy k2_break_update on listing_pending_units for update using (true) with check (true);`);
}

/** B holds the codes of A's P1 (with an open listing on it) and P2 (with none), written as the owner. */
async function companyB(e: Env, prefix = SMALL): Promise<void> {
  const o = e.w.db.owner;
  const pending = async (code: string) =>
    (
      await o.query<{ id: string }>(
        "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
        [e.w.B, code],
      )
    ).rows[0]!.id;
  const withListing = await pending(`${prefix}P1`);
  await pending(`${prefix}P2`);
  const listing = (
    await o.query<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price)
       values (gen_random_uuid(), $1, 'Incomplete', 3000000000) returning id`,
      [e.w.B],
    )
  ).rows[0]!.id;
  await o.query(
    `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
     values ($1, $2, $3, true)`,
    [listing, e.w.B, withListing],
  );
}

/** Every row of B the undo could reach, keyed by the raw code of its pending unit. */
async function stateOfB(e: Env): Promise<Map<string, string>> {
  const o = e.w.db.owner;
  const pending = (
    await o.query<{ raw_code: string; row: unknown }>(
      `select p.raw_code,
              json_build_object(
                'retired', p.retired_at, 'unitKey', p.unit_key,
                'listings', coalesce((select json_agg(json_build_object('id', x.listing_id, 'open', x.open,
                                                                         'status', l.standard_status,
                                                                         'version', l.version) order by x.listing_id)
                                        from listing_pending_units x join listings l on l.id = x.listing_id
                                       where x.pending_unit_id = p.id), '[]'::json)) as row
         from company_pending_units p where p.company_id = $1 order by p.raw_code, p.id`,
      [e.w.B],
    )
  ).rows;
  const listings = (
    await o.query<{ rows: unknown }>(
      `select coalesce(json_agg(json_build_object('id', id, 'status', standard_status, 'version', version)
                                order by id), '[]'::json) as rows
         from listings where company_id = $1`,
      [e.w.B],
    )
  ).rows[0]!.rows;
  return new Map([
    ...pending.map((p) => [p.raw_code, JSON.stringify(p.row)] as [string, string]),
    ["(listings of B)", JSON.stringify(listings)],
  ]);
}

function changedInB(before: Map<string, string>, after: Map<string, string>): string[] {
  const keys = [...new Set([...before.keys(), ...after.keys()])].sort();
  return keys.filter((k) => before.get(k) !== after.get(k)).map((k) => `company B changed: ${k}`);
}

/** A's undo next to B's rows; `loosen` runs it in the break world (ruling A6). */
async function twoCompanies(suffix: string, loosen: boolean): Promise<void> {
  const e = await importWorld(suffix);
  await companyB(e);
  const runId = await smallScenario(e);
  const seenFromA = () =>
    asPerson(e.w, "LA", e.w.A, async (c) => {
      const { rows } = await c.query(
        "select count(*) as n from company_pending_units where company_id = $1",
        [e.w.B],
      );
      return Number((rows[0] as { n: string }).n);
    });
  if (loosen) {
    await loosenRowRules(e);
    // Positive control of the break world: A's own session now reads B's pending units.
    expect(await seenFromA()).toBe(2);
  } else {
    expect(await forcedRowRules(e)).toEqual({
      company_pending_units: true,
      listing_pending_units: true,
    });
    expect(await seenFromA()).toBe(0);
  }
  const before = await stateOfB(e);
  expect(before.size).toBe(3);
  const res = await undo(e, runId);
  expect(res.status).toBe(200);
  const after = await stateOfB(e);
  const got = await normalise(e, res.body, runId, 6, SMALL);
  // Positive control: A's undo did its work.
  expect(got.removed.length).toBeGreaterThan(0);
  expect([...changedInB(before, after), ...againstSnapshot("small", got, SMALL)]).toEqual([]);
}

// ---- Sizes ---------------------------------------------------------------------------------------------------------

const median = (xs: readonly number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
const secs = (x: number) => x.toFixed(2);

function table(seconds: Record<number, number[]>): string {
  const lines = Array.from({ length: RUNS }, (_, r) =>
    SIZES.map((n) => `${n} → ${seconds[n]![r] === undefined ? "–" : secs(seconds[n]![r]!)} s`).join(
      " · ",
    ),
  ).map((l, r) => `[E7] run ${r + 1}: ${l}`);
  return lines.join("\n");
}

describe("hoan tac lan nhap lon (E7, AC-7)", () => {
  it(
    "snapshot: undoes a small import exactly as the code before the fix did",
    async () => {
      const e = await importWorld("nho");
      const runId = await smallScenario(e);
      const res = await undo(e, runId);
      expect(res.status).toBe(200);
      const got = await normalise(e, res.body, runId, 6, SMALL);
      expect(got.removed.length).toBeGreaterThan(0);
      expect(againstSnapshot("small", got, SMALL)).toEqual([]);
    },
    10 * MINUTE,
  );

  it(
    "snapshot: an import whose learned pending units are none, repeated or not spelled as a uuid undoes with 200 and the same result",
    async () => {
      const e = await importWorld("hoc_le");
      type Learned = { rawCode: string; id: string }[];
      const variants: [string, (l: Learned) => Learned][] = [
        ["emptied", () => []],
        ["duplicated", (l) => [...l, ...l]],
        [
          "malformed",
          (l) =>
            l.map((p, i) =>
              i === 0 ? { ...p, id: "not-a-uuid" } : i === 1 ? { ...p, id: p.id.toUpperCase() } : p,
            ),
        ],
      ];
      const problems: string[] = [];
      for (const [key, edit] of variants) {
        const prefix = `K2-${key.slice(0, 1).toUpperCase()}-`;
        const codes = [1, 2, 3].map((n) => `${prefix}P${n}`);
        const runId = await importAll(
          e,
          ["Mã căn"],
          codes.map((c) => [c]),
          pendingChoices(codes),
        );
        const o = e.w.db.owner;
        const learned = (
          await o.query<{ l: Learned }>(
            "select learned->'pendingUnits' as l from import_runs where id = $1",
            [runId],
          )
        ).rows[0]!.l;
        expect(learned.length).toBe(3);
        await o.query(
          "update import_runs set learned = jsonb_set(learned, '{pendingUnits}', $2::jsonb) where id = $1",
          [runId, JSON.stringify(edit(learned))],
        );
        const res = await undo(e, runId);
        if (res.status !== 200) {
          problems.push(`${key}: undo answered ${res.status}`);
          continue;
        }
        const got = await normalise(e, res.body, runId, codes.length, prefix);
        problems.push(...againstSnapshot(key, got, prefix).map((m) => `${key}: ${m}`));
      }
      expect(problems).toEqual([]);
    },
    10 * MINUTE,
  );

  it(
    "undoes 400, 800 and 1,600 pending units within the limits of Hỏi-1",
    async () => {
      const e = await importWorld("co");
      expect(await forcedRowRules(e)).toEqual({
        company_pending_units: true,
        listing_pending_units: true,
      });
      const seconds: Record<number, number[]> = Object.fromEntries(SIZES.map((n) => [n, []]));
      const problems: string[] = [];
      // Rounds interleave the sizes, and each import is undone before the next one starts, so every undo meets a
      // database of the same shape.
      for (let run = 1; run <= RUNS; run += 1)
        for (const n of SIZES) {
          const prefix = `K2-${n}-${run}-`;
          const codes = Array.from(
            { length: n },
            (_, i) => `${prefix}${String(i).padStart(4, "0")}`,
          );
          const runId = await importAll(
            e,
            ["Mã căn"],
            codes.map((c) => [c]),
            pendingChoices(codes),
          );
          const t0 = performance.now();
          const res = await undo(e, runId);
          const took = (performance.now() - t0) / 1000;
          seconds[n]!.push(took);
          if (res.status !== 200) problems.push(`undo of ${n} answered ${res.status}`);
          const live = Number(
            (
              await e.w.db.owner.query<{ n: string }>(
                `select count(*) as n from company_pending_units
                  where company_id = $1 and left(raw_code, $2) = $3 and retired_at is null`,
                [e.w.A, prefix.length, prefix],
              )
            ).rows[0]!.n,
          );
          if (live !== 0) problems.push(`undo retired ${n - live} of ${n} pending units`);
          if (n === 1600 && took > LIMIT_S) {
            // The code before the fix takes minutes here: stop at the first run over the limit, with what was measured.
            console.log(table(seconds));
            problems.push(`undo of 1600 took ${secs(took)} s (run ${run})`);
            expect(problems).toEqual([]);
          }
        }
      const ratio = median(seconds[1600]!) / median(seconds[400]!);
      console.log(
        `${table(seconds)}\n[E7] medians: ${SIZES.map((n) => `${n} → ${secs(median(seconds[n]!))} s`).join(" · ")} · ratio ${ratio.toFixed(2)}`,
      );
      if (ratio > MAX_RATIO) problems.push(`ratio ${ratio.toFixed(2)} over ${MAX_RATIO}`);
      expect(problems).toEqual([]);
    },
    60 * MINUTE,
  );

  it(
    "leaves every row of another company as it was, under forced row rules",
    async () => {
      await twoCompanies("hai_san", false);
    },
    10 * MINUTE,
  );

  it(
    "break world: with the row rules of both pending tables loosened in this world only, B still stays as it was",
    async () => {
      await twoCompanies("hai_san_noi", true);
    },
    10 * MINUTE,
  );
});
