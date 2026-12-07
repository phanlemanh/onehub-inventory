// Row 16 (gui-link), the read door of share links without a database: the door and withCompany are fakes, the client
// answers the one read from memory. These cases pin the shape of the answer — listingCount from the units the link
// carries, no recipient or last-open field when there is none — and that the door's refusal is answered as it is. Who
// reads which link is the database's rule: tests/db/gui-link-quyen-xem.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, DoorError, OpenedDoor } from "@/modules/identity/server";

import { createListShareLinksHandler } from "./list-share-links";

const A = "00000000-0000-4000-8000-00000000000a";
const ME = "00000000-0000-4000-8000-0000000000a6";

let denied: DoorError | null;
let fail: boolean;

const client = {
  query: (async () => {
    if (fail) throw Object.assign(new Error("x"), { code: "XX000" });
    return {
      rows: [
        {
          id: "link-2",
          company_id: A,
          sender_id: ME,
          code: "BBBBBBBBBBBBBBBBBBBBBB",
          recipient_name: "[Tên]",
          sent_at: new Date("2026-12-08T03:00:00Z"),
          open_count: 2,
          interest_count: 1,
          last_opened_at: new Date("2026-12-08T04:00:00Z"),
          listing_ids: ["l-3", "l-1", "l-2"],
        },
        {
          id: "link-1",
          company_id: A,
          sender_id: ME,
          code: "AAAAAAAAAAAAAAAAAAAAAA",
          recipient_name: null,
          sent_at: new Date("2026-12-07T03:00:00Z"),
          open_count: 0,
          interest_count: 0,
          last_opened_at: null,
          listing_ids: ["l-1"],
        },
      ],
    };
  }) as unknown as DbClient["query"],
} as DbClient;

const list = createListShareLinksHandler({
  door: async (): Promise<OpenedDoor | DoorError> =>
    denied ?? {
      pool: {} as OpenedDoor["pool"],
      ctx: { userId: ME, companyId: A },
      scope: "own",
    },
  withCompany: async (_pool, _ctx, fn) => fn(client),
});

const get = () => list(new Request("http://127.0.0.1:3487/api/v1/share-links"));

beforeEach(() => {
  denied = null;
  fail = false;
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("GET /api/v1/share-links", () => {
  it("answers the readable links with the count and order of their units", async () => {
    const res = await get();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      links: [
        {
          id: "link-2",
          companyId: A,
          senderId: ME,
          code: "BBBBBBBBBBBBBBBBBBBBBB",
          recipientName: "[Tên]",
          listingCount: 3,
          sentAt: "2026-12-08T03:00:00.000Z",
          openCount: 2,
          interestCount: 1,
          lastOpenedAt: "2026-12-08T04:00:00.000Z",
        },
        {
          id: "link-1",
          companyId: A,
          senderId: ME,
          code: "AAAAAAAAAAAAAAAAAAAAAA",
          listingCount: 1,
          sentAt: "2026-12-07T03:00:00.000Z",
          openCount: 0,
          interestCount: 0,
        },
      ],
      includes: { "link-2": ["l-3", "l-1", "l-2"], "link-1": ["l-1"] },
    });
  });

  it("answers the door's refusal as it is, and a failed read as a server error", async () => {
    denied = "forbidden";
    expect((await get()).status).toBe(403);
    denied = "unauthenticated";
    expect((await get()).status).toBe(401);
    denied = null;
    fail = true;
    const res = await get();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "server-error" });
  });
});
