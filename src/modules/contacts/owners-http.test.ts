// Row 13 (so-chu-nha), the four owner commands without a database: the door and withCompany are fakes, the client
// answers the handlers' statements from memory. These cases pin what the HTTP layer owns — the answers and their
// status, what never leaves the server (the full number outside reveal, a name or a number in a log line), validation
// before any query, and the reveal mark in the same transaction. The same rules on Postgres: tests/db/so-chu-nha.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DoorError, OpenedDoor } from "@/modules/identity/server";

import { createOwnersHandlers } from "./owners-http";

const A = "00000000-0000-4000-8000-00000000000a";
const P = "00000000-0000-4000-8000-0000000000a1"; // the agent keeping listing X
const Q = "00000000-0000-4000-8000-0000000000a2"; // another agent of the same company
const X = "11111111-1111-4111-8111-111111111111"; // P's listing
const Y = "22222222-2222-4222-8222-222222222222"; // listing of another company: not visible
const NAME = "[Tên] Chủ 01";
const DIGITS = "0900000012";

type Scope = "own" | "company";
interface World {
  // Row 18b: an erased contact keeps its row with the name and number emptied (null).
  contacts: {
    id: string;
    full_name: string | null;
    phones: string | null;
    phone_key: string | null;
    /** Row 18b: what an edit of the owner reads; absent on contacts the cases push by hand (version 1, nobody). */
    version?: number;
    owner_member?: string;
  }[];
  owners: {
    id: string;
    contact_id: string;
    listing_id: string;
    contact_type: string;
    removed_at: Date | null;
    created_at: number;
  }[];
  reveals: { listing_id: string; contact_id: string; user_id: string }[];
  failMark: boolean;
  /** Another agent records this number between the lookup and the insert (the race of two sessions). */
  raceOn: string | null;
}

let world: World;
let txns: number;
let logs: string[];

function client(user: string): DbClient {
  const q = async (text: string, params: unknown[] = []) => {
    const t = text.replace(/\s+/g, " ").trim();
    const p = params as string[];
    if (t.startsWith("select app.listing_kept_by_me"))
      return { rows: p[0] === X ? [{ mine: user === P }] : [], rowCount: p[0] === X ? 1 : 0 };
    if (t.startsWith("select lo.id, lo.contact_id, c.full_name")) {
      const rows = world.owners
        .filter((o) => o.listing_id === p[0] && !o.removed_at)
        .map((o) => {
          const c = world.contacts.find((x) => x.id === o.contact_id)!;
          return {
            id: o.id,
            contact_id: c.id,
            full_name: c.full_name,
            contact_type: o.contact_type,
            phone_tail: c.phone_key === null ? null : c.phone_key.slice(-3),
            version: c.version ?? 1,
            owner_member: c.owner_member ?? "",
          };
        });
      return { rows, rowCount: rows.length };
    }
    if (t === "savepoint new_contact" || t === "rollback to savepoint new_contact")
      return { rows: [], rowCount: 0 };
    if (t.startsWith("select app.contact_for_phone")) {
      if (world.raceOn === p[0]) {
        world.raceOn = null;
        world.contacts.push({
          id: "other-agent",
          full_name: "[Tên] Q",
          phones: p[0]!,
          phone_key: p[0]!,
        });
        return { rows: [{ id: null }], rowCount: 1 };
      }
      return {
        rows: [{ id: world.contacts.find((c) => c.phone_key === p[0])?.id ?? null }],
        rowCount: 1,
      };
    }
    if (t.startsWith("insert into contacts")) {
      // contact_types is a text[] column: Postgres refuses a bare word with 22P02 (found on the lane's database).
      if (!Array.isArray(p[3]))
        throw Object.assign(new Error("malformed array literal"), { code: "22P02" });
      // Postgres checks an ON CONFLICT insert against the read rule, which a new contact fails (lane's database).
      if (/on conflict/.test(t))
        throw Object.assign(new Error("row-level security"), { code: "42501" });
      if (world.contacts.some((c) => c.phone_key === p[4]))
        throw Object.assign(new Error("duplicate key"), {
          code: "23505",
          constraint: "contacts_one_number_one_contact",
        });
      world.contacts.push({
        id: p[0]!,
        full_name: p[2]!,
        phones: p[4]!,
        phone_key: p[4]!,
        version: 1,
        owner_member: p[5]!,
      });
      return { rows: [], rowCount: 1 };
    }
    if (t.startsWith("insert into listing_owners")) {
      if (world.owners.some((o) => o.listing_id === p[3] && o.contact_id === p[2] && !o.removed_at))
        throw Object.assign(new Error("duplicate key"), { code: "23505" });
      world.owners.push({
        id: p[0]!,
        contact_id: p[2]!,
        listing_id: p[3]!,
        contact_type: p[4]!,
        removed_at: null,
        created_at: world.owners.length,
      });
      return { rows: [], rowCount: 1 };
    }
    // Row 13a: the API role reads the last three digits (phone_tail), never phones or phone_key.
    if (t.startsWith("select full_name, phone_tail from contacts")) {
      const c = world.contacts.find((x) => x.id === p[0]);
      return {
        rows: c ? [{ full_name: c.full_name, phone_tail: c.phone_key?.slice(-3) ?? null }] : [],
        rowCount: c ? 1 : 0,
      };
    }
    if (t.startsWith("select lo.contact_id from listing_owners")) {
      const o = world.owners.find((x) => x.id === p[0] && x.listing_id === p[1] && !x.removed_at);
      return { rows: o ? [{ contact_id: o.contact_id }] : [], rowCount: o ? 1 : 0 };
    }
    if (t.startsWith("select app.contact_phones")) {
      const c = world.contacts.find((x) => x.id === p[0]);
      // app.contact_phones gives nothing for an erased contact (migration 044).
      return { rows: [{ phones: c?.phones ? c.phones.split(", ") : [] }], rowCount: 1 };
    }
    if (t.startsWith("insert into owner_phone_reveals")) {
      if (world.failMark) throw Object.assign(new Error("mark refused"), { code: "XX000" });
      world.reveals.push({ listing_id: p[2]!, contact_id: p[3]!, user_id: p[4]! });
      return { rows: [], rowCount: 1 };
    }
    if (t.startsWith("update listing_owners set removed_at")) {
      const o = world.owners.find((x) => x.id === p[0] && x.listing_id === p[1] && !x.removed_at);
      if (o) o.removed_at = new Date();
      return { rows: [], rowCount: o ? 1 : 0 };
    }
    throw new Error(`unexpected statement: ${t}`);
  };
  return { query: q, release: () => {} };
}

const CELLS: Record<string, Partial<Record<ActionName, Scope>>> = {
  ListAgent: { viewOwnerPhone: "own", addListingOwner: "own", removeListingOwner: "own" },
  TeamLead: {
    viewOwnerPhone: "company",
    addListingOwner: "company",
    removeListingOwner: "company",
  },
  BuyerAgent: {},
};

function handlers(user = P, role: keyof typeof CELLS = "ListAgent") {
  return createOwnersHandlers({
    door: async (_req: Request, action: ActionName): Promise<OpenedDoor | DoorError> => {
      const scope = CELLS[role]![action];
      if (!scope) return "forbidden";
      return {
        pool: { connect: async () => client(user) },
        ctx: { userId: user, companyId: A },
        scope,
      };
    },
    withCompany: async (_pool, _ctx, fn) => {
      txns += 1;
      // One transaction: on a failure nothing it wrote stays (the reveal mark and the number go together).
      const before = structuredClone(world);
      try {
        return await fn(client(user));
      } catch (err) {
        world = { ...before, failMark: world.failMark };
        throw err;
      }
    },
  });
}

const req = (method = "GET", body?: unknown) =>
  new Request("http://x/api/v1", {
    method,
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const add = (h: ReturnType<typeof handlers>, body: Record<string, unknown>, listing = X) =>
  h.add(req("POST", body), listing);
const OWNER_INPUT = { fullName: NAME, phone: "0900 000 012", contactType: "Seller" };

beforeEach(() => {
  world = { contacts: [], owners: [], reveals: [], failMark: false, raceOn: null };
  txns = 0;
  logs = [];
  vi.spyOn(console, "info").mockImplementation((...a: unknown[]) => void logs.push(a.join(" ")));
  vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => void logs.push(a.join(" ")));
});
afterEach(() => {
  vi.restoreAllMocks();
  // No log line carries a run of nine digits or more, nor the owner's name.
  for (const line of logs) {
    expect(
      line.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "‹id›"),
    ).not.toMatch(/\d{9,}/);
    expect(line).not.toContain(NAME);
  }
});

describe("ghi chủ nhà", () => {
  it("ghi chủ nhà: a valid POST answers 201 with the new owner, its last three digits, never the full number", async () => {
    const res = await add(handlers(), OWNER_INPUT);
    expect(res.status).toBe(201);
    const text = await res.clone().text();
    expect(text).not.toContain(DIGITS);
    const body = (await res.json()) as { owner: Record<string, string>; linkedExisting: boolean };
    expect(body.linkedExisting).toBe(false);
    expect(body.owner).toMatchObject({ fullName: NAME, contactType: "Seller", phoneTail: "012" });
    expect(world.contacts).toHaveLength(1);
    expect(world.contacts[0]!.phones).toBe(DIGITS);
    expect(logs).toEqual([`[chu-nha] addListingOwner user=${P} listing=${X} result=201`]);
  });

  it("ghi chủ nhà: when another agent records the same number between lookup and insert, the one contact is linked", async () => {
    world.raceOn = DIGITS;
    const res = await add(handlers(), OWNER_INPUT);
    expect(res.status).toBe(201);
    const body = (await res.json()) as { owner: { contactId: string }; linkedExisting: boolean };
    expect(body).toMatchObject({ linkedExisting: true, owner: { contactId: "other-agent" } });
    expect(world.contacts).toHaveLength(1);
  });

  it("ghi chủ nhà: the same number written another way links the contact already there", async () => {
    await add(handlers(P, "TeamLead"), OWNER_INPUT);
    world.owners = [];
    const res = await add(handlers(), {
      ...OWNER_INPUT,
      fullName: "[Tên] Người khác",
      phone: "+84 900 000 012",
    });
    const body = (await res.json()) as { owner: { fullName: string }; linkedExisting: boolean };
    expect(res.status).toBe(201);
    expect(body.linkedExisting).toBe(true);
    expect(body.owner.fullName).toBe(NAME);
    expect(world.contacts).toHaveLength(1);
  });

  it("ghi chủ nhà: the same contact twice on one listing is refused with 409", async () => {
    await add(handlers(), OWNER_INPUT);
    const res = await add(handlers(), OWNER_INPUT);
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "already-owner" });
    expect(world.owners).toHaveLength(1);
  });

  it("ghi chủ nhà: a listing the agent does not keep answers 403, another company's listing 404", async () => {
    expect((await add(handlers(Q), OWNER_INPUT)).status).toBe(403);
    expect((await add(handlers(), OWNER_INPUT, Y)).status).toBe(404);
    expect((await add(handlers(P, "BuyerAgent"), OWNER_INPUT)).status).toBe(403);
    expect(world.owners).toEqual([]);
  });
});

describe("số sai", () => {
  const WRONG: [string, Record<string, unknown>, string[]][] = [
    ["090", { ...OWNER_INPUT, phone: "090" }, ["phone"]],
    ["0900 000 01a", { ...OWNER_INPUT, phone: "0900 000 01a" }, ["phone"]],
    ["09000000123", { ...OWNER_INPUT, phone: "09000000123" }, ["phone"]],
    ["empty number", { ...OWNER_INPUT, phone: "" }, ["phone"]],
    ["empty name", { ...OWNER_INPUT, fullName: "" }, ["fullName"]],
    ["name of spaces only", { ...OWNER_INPUT, fullName: "   " }, ["fullName"]],
    ["101-character name", { ...OWNER_INPUT, fullName: "x".repeat(101) }, ["fullName"]],
  ];
  for (const [what, body, fields] of WRONG)
    it(`số sai: ${what} answers 400 invalid naming ${fields.join(", ")}, before any query`, async () => {
      const res = await add(handlers(), body);
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ error: "invalid" });
      expect(txns).toBe(0);
    });

  it("số sai: a body that is not the three fields answers 400 bad-request", async () => {
    expect((await add(handlers(), { ...OWNER_INPUT, contactType: "Buyer" })).status).toBe(400);
    expect((await add(handlers(), { ...OWNER_INPUT, extra: 1 })).status).toBe(400);
    expect(txns).toBe(0);
  });
});

describe("mở số", () => {
  async function recorded() {
    const res = await add(handlers(), OWNER_INPUT);
    return ((await res.json()) as { owner: { id: string } }).owner.id;
  }

  it("mở số: GET gives the last three digits and never the number; reveal gives the number and leaves one mark", async () => {
    const id = await recorded();
    const list = await handlers().list(req(), X);
    expect(list.status).toBe(200);
    const listText = await list.text();
    expect(listText).not.toContain(DIGITS);
    expect(JSON.parse(listText)).toMatchObject({ mine: true, owners: [{ id, phoneTail: "012" }] });
    const shown = await handlers().reveal(req("POST"), X, id);
    expect(shown.status).toBe(200);
    expect(await shown.json()).toEqual({ phones: [DIGITS] });
    expect(world.reveals).toEqual([
      { listing_id: X, contact_id: world.contacts[0]!.id, user_id: P },
    ]);
  });

  it("sửa chủ nhà: the list gives each owner's contact version, and whether the reader is in charge of it", async () => {
    const id = await recorded();
    const first = await (await handlers().list(req(), X)).json();
    expect(first.owners).toEqual([
      expect.objectContaining({ id, contactVersion: 1, inCharge: true }),
    ]);
    world.contacts[0] = { ...world.contacts[0]!, version: 4, owner_member: "someone-else" };
    const later = await (await handlers().list(req(), X)).json();
    expect(later.owners).toEqual([
      expect.objectContaining({ id, contactVersion: 4, inCharge: false }),
    ]);
  });

  it("chủ nhà đã xoá đọc nhãn, không số: erased, no name, no last digits", async () => {
    const id = await recorded();
    // The contact's id holds the last three digits, as one random id in a hundred or so does.
    const c = { ...world.contacts[0]!, id: "15d623f4-6012-4778-a589-bb77effbbf92" };
    world.contacts[0] = { ...c, full_name: null, phones: null, phone_key: null };
    world.owners[0] = { ...world.owners[0]!, contact_id: c.id };
    const list = await handlers().list(req(), X);
    expect(list.status).toBe(200);
    const text = await list.text();
    expect(text).not.toContain(NAME);
    // Only the two ids are taken out: the last three digits anywhere else in the answer are still a leak.
    expect(text.replaceAll(id, "").replaceAll(c.id, "")).not.toContain("012");
    expect(JSON.parse(text)).toEqual({
      mine: true,
      owners: [
        { id, contactId: c.id, fullName: "", contactType: "Seller", phoneTail: null, erased: true },
      ],
    });
    // No number is left to show, and no reveal mark is written.
    const shown = await handlers().reveal(req("POST"), X, id);
    expect(shown.status).toBe(403);
    expect(await shown.text()).not.toContain(DIGITS);
    expect(world.reveals).toEqual([]);
  });

  it("mở số: when the mark cannot be written, no number is given", async () => {
    const id = await recorded();
    world.failMark = true;
    const res = await handlers().reveal(req("POST"), X, id);
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain(DIGITS);
    expect(world.reveals).toEqual([]);
  });

  it("mở số: a removed owner, an unknown id and another agent's listing give no number and leave no mark", async () => {
    const id = await recorded();
    expect((await handlers(Q).reveal(req("POST"), X, id)).status).toBe(403);
    expect((await handlers(Q).list(req(), X)).status).toBe(403);
    expect((await handlers().reveal(req("POST"), X, "not-an-id")).status).toBe(404);
    await handlers().remove(req("DELETE"), X, id);
    expect((await handlers().reveal(req("POST"), X, id)).status).toBe(404);
    expect(world.reveals).toEqual([]);
  });

  it("mở số: the team lead sees and reveals on any listing of the company", async () => {
    const id = await recorded();
    const list = await handlers(Q, "TeamLead").list(req(), X);
    expect(await list.json()).toMatchObject({ mine: false, owners: [{ id }] });
    expect((await handlers(Q, "TeamLead").reveal(req("POST"), X, id)).status).toBe(200);
  });
});

describe("gỡ", () => {
  it("gỡ: DELETE answers 204 and keeps the contact; removing it again answers 404", async () => {
    const res = await add(handlers(), OWNER_INPUT);
    const id = ((await res.json()) as { owner: { id: string } }).owner.id;
    const gone = await handlers().remove(req("DELETE"), X, id);
    expect(gone.status).toBe(204);
    expect(world.owners[0]!.removed_at).not.toBeNull();
    expect(world.contacts).toHaveLength(1);
    expect((await handlers().remove(req("DELETE"), X, id)).status).toBe(404);
    expect(await (await handlers().list(req(), X)).json()).toEqual({ mine: true, owners: [] });
  });

  it("gỡ: recording the same number again after a removal links the same contact", async () => {
    const first = await add(handlers(), OWNER_INPUT);
    const id = ((await first.json()) as { owner: { id: string; contactId: string } }).owner;
    await handlers().remove(req("DELETE"), X, id.id);
    const again = await add(handlers(), OWNER_INPUT);
    expect(again.status).toBe(201);
    expect(((await again.json()) as { owner: { contactId: string } }).owner.contactId).toBe(
      id.contactId,
    );
  });

  it("gỡ: another agent's listing answers 403 and removes nothing", async () => {
    const res = await add(handlers(), OWNER_INPUT);
    const id = ((await res.json()) as { owner: { id: string } }).owner.id;
    expect((await handlers(Q).remove(req("DELETE"), X, id)).status).toBe(403);
    expect(world.owners[0]!.removed_at).toBeNull();
  });
});
