// A tab drawn before the session changed writes nothing (record trang-cu-khong-ghi-nham, AC-1, AC-2, AC-3, AC-9, AC-10), on
// this lane's Postgres. Every call goes through the real route file, so the door each module was really given is what is
// measured, not one this test hands in. The story below makes each write twice over: first with the marks of other tabs,
// which must be refused with nothing changed, then with a mark that must pass — the same body and the same ids, so a
// refusal here is a refusal of a write that would have gone through.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog, unitCode } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { feeVersionSeen, type FeeScheduleView } from "@/modules/company-config/fee-types";
import { NO_CHOICES } from "@/modules/imports";

import { jpeg } from "../fixtures/anh/sinh-anh";
import { CHECKED } from "../support/cua-ghi";

import { dropWorld, world, type World } from "./bang-quyen-world";
import {
  NOBODY,
  otherMarks,
  refusedThenDone,
  signedIn,
  sql as query,
  type Browser,
  type Ids,
  type Json,
  type Sends,
} from "./trang-cu-world";

const REFUSED = { status: 401, text: '{"error":"unauthenticated"}' };
/** Doors that change no row even when they go through; every other door must be seen to write. */
const NO_ROW = new Set([
  "POST contacts/lookup",
  "POST imports/preview",
  "POST imports/suggest",
  "POST company-layer/pending-units/match",
]);

let w: World;
let browser: Browser;
let units: { upi: string; code: string }[];

const sql = <T extends object = Record<string, string>>(text: string, values: unknown[] = []) =>
  query<T>(w, text, values);
const call = (door: string, ids: Ids, sends: Sends, mark?: string) =>
  browser.call(door, ids, sends, mark);
/** The first value a query gives, or no id at all: a story whose refusals slip goes on to its end and is told whole. */
const one = async (text: string, values: unknown[] = []): Promise<string> =>
  String(Object.values((await sql(text, values))[0] ?? { none: NOBODY })[0]);

const marks = () => ({ here: `${w.id.X} ${w.B}`, others: otherMarks(w, w.B, w.A) });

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
  browser = await signedIn(w, w.B);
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
  const step = async (door: string, ids: Ids, sends: Sends): Promise<Json> => {
    const noRow = NO_ROW.has(door);
    const done = await refusedThenDone(
      w,
      browser,
      { door, ids, sends },
      { others, pass },
      REFUSED,
      { noRow },
    );
    failures.push(...done.failures);
    statuses[door] = done.status;
    return done.body;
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

  it("still reads: a GET of an old tab is not refused", async () => {
    for (const door of ["GET members", "GET saved-views", "GET messaging/channel"])
      expect(
        (await call(door, {}, null, marks().others["of the company before"])).status,
        door,
      ).not.toBe(401);
  });
});
