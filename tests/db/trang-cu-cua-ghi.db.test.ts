// A tab drawn before the session changed writes nothing (record trang-cu-khong-ghi-nham, AC-1, AC-2, AC-3, AC-9, AC-10), on
// this lane's Postgres. Every call goes through the real route file, so the door each module was really given is what is
// measured, not one this test hands in. The story below makes each write twice over: first with the marks of other tabs,
// which must be refused with nothing changed, then with a mark that must pass — the same body and the same ids, so a
// refusal here is a refusal of a write that would have gone through.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog, unitCode } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { feeVersionSeen, type FeeScheduleView } from "@/modules/company-config/fee-types";
import { createAuthHandlers } from "@/modules/identity/http";
import { captureSender } from "@/modules/identity/sender";
import { NO_CHOICES } from "@/modules/imports";

import { jpeg } from "../fixtures/anh/sinh-anh";
import { API_ROOT, CHECKED, INBOX } from "../support/cua-ghi";

import { dropWorld, world, type World } from "./bang-quyen-world";

const ORIGIN = "http://127.0.0.1:3487";
const MARK = "x-tab-owner";
const NOBODY = "00000000-0000-4000-8000-0000000000fe";
/** Doors that change no row even when they go through; every other door must be seen to write. */
const NO_ROW = new Set([
  "POST contacts/lookup",
  "POST imports/preview",
  "POST imports/suggest",
  "POST company-layer/pending-units/match",
]);

type Handler = (req: Request, ctx: { params: Promise<object> }) => Promise<Response>;
type Ids = Record<string, string>;
type Json = Record<string, unknown>;

let w: World;
let cookie: string;
let units: { upi: string; code: string }[];
/** What the server printed while it refused. */
const printed: string[] = [];

const sql = async <T extends object = Record<string, string>>(
  text: string,
  values: unknown[] = [],
) => (await w.db.owner.query<T>(text, values)).rows;
/** The first value a query gives, or no id at all: a story whose refusals slip goes on to its end and is told whole. */
const one = async (text: string, values: unknown[] = []): Promise<string> =>
  String(Object.values((await sql(text, values))[0] ?? { none: NOBODY })[0]);

/** How every table stands: its rows, counted and hashed. The shared catalog has no write door and is left out. */
async function standing(): Promise<Record<string, string>> {
  const tables = await sql<{ t: string }>(
    `select format('%I.%I', schemaname, tablename) as t from pg_tables
      where schemaname in ('public', 'identity') and tablename not like 'catalog\\_%' order by 1`,
  );
  const each = tables.map(
    ({ t }) =>
      `select '${t}' as t, count(*) || ' ' || coalesce(md5(string_agg(x::text, E'\\n' order by x::text)), '-') as h from ${t} x`,
  );
  const rows = await sql<{ t: string; h: string }>(each.join(" union all "));
  return Object.fromEntries(rows.map(({ t, h }) => [t, h]));
}
const changed = (a: Record<string, string>, b: Record<string, string>) =>
  Object.keys(b).filter((t) => a[t] !== b[t]);

async function call(door: string, ids: Ids, body: Json | (() => FormData) | null, mark?: string) {
  const [method, route] = door.split(" ") as [string, string];
  const url = pathToFileURL(join(process.cwd(), API_ROOT, route, "route.ts")).href;
  const handler = ((await import(/* @vite-ignore */ url)) as Record<string, Handler>)[method]!;
  const form = typeof body === "function";
  const path = route.replace(/\[(\w+)\]/g, (_, name: string) => ids[name]!);
  const req = new Request(`${ORIGIN}/api/v1/${path}`, {
    method,
    headers: {
      cookie,
      ...(form ? {} : { "content-type": "application/json" }),
      ...(mark === undefined ? {} : { [MARK]: mark }),
    },
    ...(body === null ? {} : { body: form ? body() : JSON.stringify(body) }),
  });
  const res = await handler(req, { params: Promise.resolve(ids) });
  const text = await res.text();
  return { status: res.status, text, body: (text ? JSON.parse(text) : {}) as Json };
}

const marks = () => ({
  here: `${w.id.X} ${w.B}`,
  others: {
    "of the company before": `${w.id.X} ${w.A}`,
    "of the person before, same company": `${w.id.Y} ${w.B}`,
    "of the person before, other company": `${w.id.LA} ${w.A}`,
    empty: "",
    "without a company": w.id.X,
    "of no form": "x",
  },
});

beforeAll(async () => {
  w = await world("trang_cu");
  for (const who of ["LA", "TL"] as const)
    await sql(
      `insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')`,
      [w.B, w.id[who]],
    );
  const catalog = sampleCatalog();
  for (const s of catalogLoadStatements(catalog)) await w.db.owner.query(s.text, s.values);
  units = catalog.units.slice(0, 24).map((u) => ({ upi: u.upi, code: unitCode(u) }));
  const sent = captureSender();
  const auth = createAuthHandlers(() => ({
    pool: w.pool,
    secret: "test-secret-trang-cu",
    sender: sent.sender,
  }));
  const ask = (path: string, method: string, body: Json, as?: string) =>
    new Request(`${ORIGIN}/api/v1/auth/${path}`, {
      method,
      headers: { "content-type": "application/json", ...(as ? { cookie: as } : {}) },
      body: JSON.stringify(body),
    });
  const email = w.email.X;
  await auth.requestCode(ask("code", "POST", { email }));
  const code = sent.sent.at(-1)!.text.match(/\b\d{6}\b/)![0];
  const res = await auth.verifyCode(ask("session", "POST", { email, code }));
  cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const chosen = await auth.chooseCompany(
    ask("session/company", "PUT", { companyId: w.B }, cookie),
  );
  expect(chosen.status).toBe(200);
  // The running server's own pool, read from the environment at the first call of a route.
  vi.stubEnv("DATABASE_URL", w.db.appUrl);
  for (const name of [
    "ANTHROPIC_API_KEY",
    "PHOTO_STORE_KEY",
    "LOGIN_CODE_OUTBOX",
    "RESEND_API_KEY",
  ])
    vi.stubEnv(name, "");
  for (const level of ["log", "info", "warn", "error"] as const)
    vi.spyOn(console, level).mockImplementation((...said: unknown[]) => {
      printed.push(said.map(String).join(" "));
    });
}, 120_000);

/** X holds every right in both companies, and so does Y in B: a refusal can only come from the mark. */
beforeEach(async () => {
  await sql(
    `update company_members set roles = '{ListAgent,TeamLead,CompanyAdmin}'
      where user_id = any($1::uuid[])`,
    [[w.id.X, w.id.Y]],
  );
});

afterAll(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await dropWorld(w);
});

/** One write of the story: what went wrong with it, and what the server answered to the call that must pass. */
type Told = { failures: string[]; statuses: Record<string, number> };

/**
 * Every checked door once, as X in B, each write building on the ones before. `pass` is the mark of the calls that must go
 * through; `n` keeps the words, numbers and units of two tellings apart.
 */
async function story(n: number, pass: string | undefined): Promise<Told> {
  const failures: string[] = [];
  const statuses: Record<string, number> = {};
  const { others } = marks();
  const step = async (
    door: string,
    ids: Ids,
    body: Json | (() => FormData) | null,
  ): Promise<Json> => {
    const before = await standing();
    const quiet = printed.length;
    let slipped: Json | undefined;
    for (const [whose, mark] of Object.entries(others)) {
      const got = await call(door, ids, body, mark);
      if (got.status !== 401)
        failures.push(`${door}: a mark ${whose} answered ${got.status}, not 401`);
      else if (got.text !== '{"error":"unauthenticated"}')
        failures.push(`${door}: a refusal says more than it should: ${got.text}`);
      if (got.status < 300) slipped ??= got.body;
    }
    const after = await standing();
    if (changed(before, after).length)
      failures.push(`${door}: a refused write changed ${changed(before, after).join(", ")}`);
    const said = printed.slice(quiet).join("\n");
    for (const secret of ["[Tên]", "[Sàn", "900 000", "900000", w.A, w.B, w.id.X, w.id.Y])
      if (said.includes(secret)) failures.push(`${door}: the log of a refusal holds ${secret}`);
    const got = await call(door, ids, body, pass);
    statuses[door] = got.status;
    if (got.status >= 300 && !slipped)
      failures.push(`${door}: a mark that must pass answered ${got.status} ${got.text}`);
    if (!NO_ROW.has(door) && !slipped && !changed(after, await standing()).length)
      failures.push(`${door}: the control wrote nothing, so its refusal proves nothing`);
    return got.status < 300 ? got.body : (slipped ?? {});
  };
  const id = (body: Json) => String(body["id"]);
  const version = async (table: "listings" | "contacts", of: string) =>
    Number(await one(`select version from ${table} where id = $1`, [of]));
  const phone = (k: number) => `0900 000 0${n}${k}`;

  // Members, and the units one of them kept.
  const guest = `moi-${n}@example.test`;
  await step("POST members", {}, { email: guest, name: "[Tên] Mới", roles: ["ListAgent"] });
  const member = { id: await one("select id::text from identity.users where email = $1", [guest]) };
  await step("PUT members/[id]/roles", member, { seen: ["ListAgent"], roles: ["BuyerAgent"] });
  await step("POST members/[id]/lock", member, {});
  await step("POST members/[id]/unlock", member, {});
  const leaver = w.id[n === 1 ? "LA" : "TL"];
  const unit = (k: number) => units[(n - 1) * 10 + k]!.upi;
  const listing = async (k: number, keeper: string | null, status = "Incomplete") => {
    const made = await one(
      `insert into listings (id, company_id, standard_status, list_price, legal_status, occupant_type,
                             list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, $2, 3000000000, 'Sổ hồng', 'Vacant', $3, case when $3::uuid is null then null else '[Tên]' end)
       returning id::text`,
      [w.B, status, keeper],
    );
    await sql(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [made, w.B, unit(k)],
    );
    return made;
  };
  await listing(0, leaver);
  for (const gone of [leaver, member.id])
    await sql(
      "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
      [w.B, gone, w.id.X],
    );
  const handed = await step(
    "POST handovers",
    {},
    { from: leaver, listingsTo: w.id.Y, contactsTo: w.id.Y },
  );
  const handover = { id: String((handed["handover"] as Json | undefined)?.["id"] ?? NOBODY) };
  await step("POST handovers/[id]/undo", handover, {});
  await step("POST members/[id]/remove", member, {});

  // Saved views and the company's own layer.
  const view = { filters: {}, sort: [], grouped: false, hidden: [] };
  await step("POST saved-views", {}, { screen: "inventory", name: `Góc nhìn ${n}`, view });
  const saved = {
    id: await one("select id::text from saved_view where name = $1", [`Góc nhìn ${n}`]),
  };
  await step("PATCH saved-views/[id]", saved, { name: `Đổi ${n}` });
  await step("DELETE saved-views/[id]", saved, null);
  const label = await step(
    "POST company-layer/[part]",
    { part: "labels" },
    { concept: n === 1 ? "Unit" : "Building", label: `Lô ${n}` },
  );
  const word = { part: "labels", id: id(label) };
  await step("PATCH company-layer/[part]/[id]", word, { label: `Lô mới ${n}` });
  await step("POST company-layer/[part]/[id]/retire", word, null);
  const waiting = await one(
    "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text",
    [w.B, `LK${n}-99`],
  );
  await step("POST company-layer/pending-units/match", {}, null);
  const project = `[MAU] Dự án riêng ${n}`;
  await step(
    "POST company-layer/pending-units/assign",
    {},
    { ids: [waiting], newSubdivisionName: project },
  );
  const own = {
    id: await one("select id::text from company_pending_subdivisions where name = $1", [project]),
  };
  const key = await one(
    "select slug from catalog_nodes where node_type = 'project' order by slug limit 1",
  );
  await step("POST company-layer/pending-projects/[id]/link", own, { subdivisionKey: key });
  await step("DELETE company-layer/pending-projects/[id]/link", own, null);
  const fees = await call("GET company/fee-schedule", {}, null);
  await step(
    "PUT company/fee-schedule",
    {},
    {
      items: [
        { code: "pit", rateBasisPoints: 200, included: true },
        { code: "registration", rateBasisPoints: 50, included: true },
        { code: "brokerage", rateBasisPoints: 100 + 10 * n, included: true },
      ],
      seenVersion: feeVersionSeen(fees.body as unknown as FeeScheduleView),
    },
  );

  // Contacts.
  const person = (k: number) => ({
    fullName: `[Tên] Khách ${n}${k}`,
    contactTypes: ["Buyer"],
    phones: [phone(k)],
  });
  const contacts: string[] = [];
  for (const k of [1, 2, 3]) contacts.push(id(await step("POST contacts", {}, person(k))));
  const [kept, twin, wrong] = contacts as [string, string, string];
  await step("POST contacts/lookup", {}, { phone: phone(1) });
  await step(
    "PATCH contacts/[id]",
    { id: kept },
    { version: await version("contacts", kept), notes: "gọi lại" },
  );
  await step("POST contacts/[id]/reveal", { id: kept }, null);
  await step(
    "POST contacts/[id]/merge",
    { id: kept },
    { from: twin, version: await version("contacts", kept) },
  );
  await step(
    "POST contacts/[id]/erase",
    { id: kept },
    { version: await version("contacts", kept), requestedOn: "2026-12-01" },
  );
  await step("DELETE contacts/[id]", { id: wrong }, null);

  // Units, their owners and their photos.
  const added = id(
    await step("POST listings", {}, { unit: { upi: unit(1) }, listPrice: "4,65 tỷ" }),
  );
  const mine = { id: added };
  await step("PATCH listings/[id]", mine, {
    version: await version("listings", added),
    change: { field: "listPrice", listPrice: 2_800_000_000 },
  });
  await step("POST listings/[id]/owners", mine, {
    fullName: `[Tên] Chủ ${n}`,
    phone: phone(5),
    contactType: "Seller",
  });
  const owner = {
    ...mine,
    ownerId: await one("select id::text from listing_owners where listing_id = $1", [added]),
  };
  await step("POST listings/[id]/owners/[ownerId]/reveal", owner, null);
  await step("DELETE listings/[id]/owners/[ownerId]", owner, null);
  await step("POST listings/[id]/photos", mine, () => {
    const form = new FormData();
    form.set("tab", "Public");
    form.set("full", new Blob([jpeg(64, 48) as BlobPart], { type: "image/jpeg" }), "a.jpg");
    form.set("thumb", new Blob([jpeg(32, 24) as BlobPart], { type: "image/jpeg" }), "b.jpg");
    return form;
  });
  const photo = {
    photoId: await one("select id::text from listing_photos where listing_id = $1", [added]),
  };
  await step("PATCH listing-photos/[photoId]", photo, { action: "move", tab: "Private" });
  const free = { id: await listing(2, null) };
  await step("POST listings/[id]/claim", free, null);
  await step("PATCH listings/[id]/list-agent", free, { from: w.id.X, to: w.id.Y });
  const mistake = await listing(3, w.id.X);
  await step(
    "DELETE listings/[id]",
    { id: mistake },
    { version: await version("listings", mistake) },
  );
  await step(
    "POST share-links",
    {},
    { listingIds: [await listing(4, w.id.X, "Active")], recipientName: "[Tên]" },
  );

  // An import of two units.
  const table = {
    headers: ["Mã căn", "Giá chào"],
    rows: [5, 6].map((k) => [units[(n - 1) * 10 + k]!.code, "3,9 tỷ"]),
    choices: NO_CHOICES,
  };
  const read = await step("POST imports/preview", {}, table);
  await step("POST imports/suggest", {}, table);
  const opened = await step(
    "POST imports",
    {},
    {
      ...table,
      fileName: "bang-hang.xlsx",
      sheetName: "Sheet1",
      expected: { ...(read["counts"] as Json), createCount: read["createCount"] },
    },
  );
  const file = { id: id(opened) };
  await step("POST imports/[id]/batches", file, { ...table, batchNo: 0, rowOffset: 0, last: true });
  await step("POST imports/[id]/undo", file, null);

  // The company's Zalo account.
  await sql(
    `insert into messaging_channels (company_id, state, account_name, connected_by, connected_at, service_seen_at)
     values ($1, 'connected', '[Tên] Zalo mẫu', $2, now(), now())
     on conflict (company_id) do update set state = 'connected', account_name = excluded.account_name,
       disconnected_by = null, disconnected_at = null`,
    [w.B, w.id.X],
  );
  await step("POST messaging/channel/disconnect", {}, {});
  const scan = await step("POST messaging/channel/code", {}, { fresh: true });
  await step(
    "POST messaging/channel/code/watch",
    {},
    { attemptId: String(scan["attemptId"] ?? NOBODY) },
  );
  return { failures, statuses };
}

describe("a write from an old tab", () => {
  it("is refused at every checked door, and the same write passes with the mark of this tab", async () => {
    const told = await story(1, marks().here);
    expect(told.failures).toEqual([]);
    // Nothing is left untold: the story calls every door of the list, and no other.
    expect(Object.keys(told.statuses).sort()).toEqual([...CHECKED].sort());
    // A call that carries no mark, from a page opened before this row, is answered as with the right mark.
    const bare = await story(2, undefined);
    expect(bare.failures).toEqual([]);
    expect(bare.statuses).toEqual(told.statuses);
  }, 240_000);

  it("is refused before the rights are asked: who may not do a thing hears the same answer", async () => {
    await sql(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.X],
    );
    const { here, others } = marks();
    const invite = { email: "khac@example.test", name: "[Tên]", roles: ["ListAgent"] };
    const doors = [
      ["POST members", invite],
      ["POST handovers", { from: NOBODY, listingsTo: NOBODY, contactsTo: NOBODY }],
      ["POST messaging/channel/disconnect", {}],
    ] as const;
    for (const [door, body] of doors) {
      expect((await call(door, {}, body, others["of the company before"])).status, door).toBe(401);
      expect((await call(door, {}, body, here)).status, door).toBe(403);
    }
  });

  it("is refused by the inbox in its own words, 409 another-owner", async () => {
    const ids = { id: NOBODY, listing: NOBODY, entry: NOBODY, task: NOBODY };
    const before = await standing();
    for (const door of INBOX) {
      const got = await call(door, ids, {}, marks().others["of the company before"]);
      expect({ door, status: got.status, why: got.body["why"] }).toEqual({
        door,
        status: 409,
        why: "another-owner",
      });
      expect((await call(door, ids, {}, marks().here)).status, door).not.toBe(409);
    }
    expect(changed(before, await standing())).toEqual([]);
  });

  it("still reads: a GET of an old tab is not refused", async () => {
    for (const door of ["GET members", "GET saved-views", "GET messaging/channel"])
      expect(
        (await call(door, {}, null, marks().others["of the company before"])).status,
        door,
      ).not.toBe(401);
  });
});
