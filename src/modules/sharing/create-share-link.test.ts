// Row 16 (gui-link), the write door of share links without a database: the door, withCompany and the listings' send
// rule are fakes, the client keeps what the handler writes. These cases pin what the HTTP layer owns — the order of
// refusals, that a refusal writes nothing, that the sender is the person of the session and never a field of the body,
// that a message in the body is stored nowhere, and that logs carry no name. The same rules on Postgres:
// tests/db/gui-link-cua-ghi.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, DoorError, OpenedDoor } from "@/modules/identity/server";
import type { SendCheck } from "@/modules/listings/server";

import { createShareLinksHandlers, pickRefusal, refusedListings } from "./create-share-link";

const A = "00000000-0000-4000-8000-00000000000a";
const ME = "00000000-0000-4000-8000-0000000000a6";
const OTHER = "00000000-0000-4000-8000-0000000000a2";
const id = (n: number) => `11111111-1111-4111-8111-${String(n).padStart(12, "0")}`;
const CODE = "AAAAAAAAAAAAAAAAAAAAAA";

/** What the send rule answers for each listing id: ready unless named here. */
let rule: Map<string, SendCheck>;
let written: { links: unknown[][]; units: unknown[][] };
let logs: string[];
let denied: DoorError | null;
let failInsert: string | null;
/** Row 18b: the database's refusal of a listing removed while the link was written (migration 045). */
let removedMeanwhile: string | null = null;

const client: DbClient = {
  query: (async (text: string, params: unknown[] = []) => {
    if (failInsert) throw Object.assign(new Error("x"), { code: failInsert });
    if (text.includes("insert into share_link (")) {
      written.links.push(params);
      return { rows: [{ id: "link-1" }], rowCount: 1 };
    }
    if (text.includes("insert into share_link_listing")) {
      if (removedMeanwhile)
        throw Object.assign(new Error("share_link_listing: listing removed"), {
          code: "23503",
          detail: removedMeanwhile,
        });
      written.units.push(params);
      return { rows: [], rowCount: (params[2] as string[]).length };
    }
    throw new Error(`câu lạ: ${text}`);
  }) as DbClient["query"],
} as DbClient;

const handlers = () =>
  createShareLinksHandlers({
    door: async (): Promise<OpenedDoor | DoorError> =>
      denied ?? {
        pool: { connect: async () => client } as unknown as OpenedDoor["pool"],
        ctx: { userId: ME, companyId: A },
        scope: "own",
      },
    withCompany: async (_pool, _ctx, fn) => fn(client),
    checkSendable: async (_c, ids) =>
      ids.map((x) => rule.get(x) ?? { id: x, found: true, status: "Active", missing: [] }),
    newCode: () => CODE,
  });

const post = (body: unknown) =>
  new Request("http://127.0.0.1:3487/api/v1/share-links", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => {
  rule = new Map();
  written = { links: [], units: [] };
  logs = [];
  denied = null;
  failInsert = null;
  vi.spyOn(console, "info").mockImplementation((m: string) => void logs.push(m));
  vi.spyOn(console, "error").mockImplementation((...m: unknown[]) => void logs.push(m.join(" ")));
});
afterEach(() => vi.restoreAllMocks());

describe("pickRefusal", () => {
  it("refuses none, more than 30 and a listing twice, in that order", () => {
    expect(pickRefusal([])).toEqual({ error: "no_listings", listingIds: [] });
    const many = Array.from({ length: 31 }, (_, i) => id(i));
    expect(pickRefusal(many)).toEqual({ error: "too_many_listings", listingIds: [] });
    expect(pickRefusal([id(1), id(2), id(1), id(1)])).toEqual({
      error: "duplicate_listing",
      listingIds: [id(1)],
    });
    expect(pickRefusal(many.slice(0, 30))).toBeNull();
  });
});

describe("refusedListings", () => {
  it("names every listing that may not go, with its reason", () => {
    expect(
      refusedListings([
        { id: id(1), found: false },
        { id: id(2), found: true, status: "Hold", missing: [] },
        { id: id(3), found: true, status: "Active", missing: ["listPrice"] },
        { id: id(4), found: true, status: "Active", missing: [] },
      ]),
    ).toEqual([
      { id: id(1), why: "listing_not_found" },
      { id: id(2), why: "listing_not_active" },
      { id: id(3), why: "listing_not_ready" },
    ]);
  });
});

describe("POST /api/v1/share-links", () => {
  it("writes one link in the session's name, the units in the order picked, and answers its url", async () => {
    const picked = [id(3), id(1), id(2)];
    const res = await handlers().create(
      post({ listingIds: picked, recipientName: " [Tên] ", senderId: OTHER, message: "TIN-RIENG" }),
    );
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({
      id: "link-1",
      code: CODE,
      url: `http://127.0.0.1:3487/s/${CODE}`,
    });
    expect(written.links).toEqual([[A, ME, "[Tên]", CODE]]);
    expect(written.units).toEqual([["link-1", A, picked]]);
    expect(JSON.stringify(written)).not.toContain("TIN-RIENG");
    expect(logs.join("\n")).not.toContain("[Tên]");
  });

  it("stores a blank recipient as no name", async () => {
    await handlers().create(post({ listingIds: [id(1)], recipientName: "   " }));
    expect(written.links[0]![2]).toBeNull();
  });

  it("refuses with the first reason in order, lists every refused listing, and writes nothing", async () => {
    rule.set(id(2), { id: id(2), found: true, status: "Active", missing: ["listPrice"] });
    rule.set(id(3), { id: id(3), found: true, status: "Closed", missing: [] });
    const res = await handlers().create(post({ listingIds: [id(1), id(2), id(3)] }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      error: "listing_not_active",
      listingIds: [id(3)],
      refused: [
        { id: id(2), why: "listing_not_ready" },
        { id: id(3), why: "listing_not_active" },
      ],
    });
    expect(written).toEqual({ links: [], units: [] });
  });

  it("answers an id that is not a uuid as not found, before any read", async () => {
    const res = await handlers().create(post({ listingIds: ["khong-phai-id"] }));
    expect(res.status).toBe(422);
    expect(((await res.json()) as { error: string }).error).toBe("listing_not_found");
  });

  it("answers a pick over the limit before reading the listings", async () => {
    const res = await handlers().create(
      post({ listingIds: Array.from({ length: 31 }, (_, i) => id(i)) }),
    );
    expect(res.status).toBe(422);
    expect(((await res.json()) as { error: string }).error).toBe("too_many_listings");
  });

  it("refuses a recipient name over 80 characters and a body that is not the shape", async () => {
    const long = await handlers().create(
      post({ listingIds: [id(1)], recipientName: "ă".repeat(81) }),
    );
    expect(long.status).toBe(400);
    expect(await long.json()).toEqual({ error: "invalid", fields: ["recipientName"] });
    expect((await handlers().create(post("{"))).status).toBe(400);
    expect((await handlers().create(post({ listingIds: "x" }))).status).toBe(400);
    expect(written.links).toEqual([]);
  });

  it("answers the door's refusal as it is", async () => {
    denied = "forbidden";
    const res = await handlers().create(post({ listingIds: [id(1)] }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden" });
    denied = "unauthenticated";
    expect((await handlers().create(post({ listingIds: [id(1)] }))).status).toBe(401);
  });

  // Security review of migration 044, LOW-4: a listing removed while the link is written is answered as not found,
  // naming it, as the read before the write answers a listing already removed.
  it("answers a listing removed while the link was written as not found, naming it", async () => {
    removedMeanwhile = id(2);
    try {
      const res = await handlers().create(post({ listingIds: [id(1), id(2)] }));
      expect(res.status).toBe(422);
      expect(await res.json()).toEqual({
        error: "listing_not_found",
        listingIds: [id(2)],
        refused: [{ id: id(2), why: "listing_not_found" }],
      });
    } finally {
      removedMeanwhile = null;
    }
  });

  it("answers a row rule refusal as forbidden and anything else as a server error", async () => {
    failInsert = "42501";
    expect((await handlers().create(post({ listingIds: [id(1)] }))).status).toBe(403);
    failInsert = "XX000";
    expect((await handlers().create(post({ listingIds: [id(1)] }))).status).toBe(500);
  });
});
