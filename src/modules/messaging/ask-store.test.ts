// What the store of row ZL-5 makes of the database's answers. The answers themselves, and who may read what, are measured on a
// database: tests/db/nhan-chu-nha-cua.db.test.ts.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const deep = vi.hoisted(() => ({
  readKeptUnits: vi.fn(),
  keepsListing: vi.fn(),
  readRoundStarts: vi.fn(),
  readContactBriefs: vi.fn(),
  readConversation: vi.fn(),
  placeMessage: vi.fn(),
  readInboxState: vi.fn(),
}));
vi.mock("@/modules/listings/server", () => ({
  keepsListing: deep.keepsListing,
  readKeptUnits: deep.readKeptUnits,
  readRoundStarts: deep.readRoundStarts,
}));
vi.mock("@/modules/contacts/server", () => ({ readContactBriefs: deep.readContactBriefs }));
vi.mock("./conversation-store", () => ({
  placeMessage: deep.placeMessage,
  readConversation: deep.readConversation,
}));
vi.mock("./tasks", () => ({ readInboxState: deep.readInboxState }));
vi.mock("./relation-store", () => ({ readTalksOf: vi.fn() }));

import type { DbClient } from "@/modules/identity/server";

import { readAsk, readAsks, sendAsk } from "./ask-store";

const AT = new Date("2026-12-25T09:30:00+07:00");
const A = { id: "c-a", name: "[Tên] A", phones: 1 };
const FORMER = { id: "c-f", name: "[Tên] F", phones: 1 };
const question = (contactId: string, seq: number) => ({
  id: `e-${seq}`,
  listing: "l-1",
  talk: `v-${contactId}`,
  contactId,
  seq: String(seq),
  at: AT,
  delivery: "delivered",
  why: null,
});
let maySend: string | null;
let asked: ReturnType<typeof question>[];
const client = {
  query: async (sql: string) => ({
    rows: sql.includes("member_roles")
      ? [{ roles: ["ListAgent"] }]
      : sql.includes("messaging_may_send")
        ? [{ why: maySend }]
        : sql.includes("cross join lateral")
          ? []
          : asked,
  }),
} as unknown as DbClient;
const channel = (state: string) => deep.readInboxState.mockResolvedValue({ channel: { state } });

beforeEach(() => {
  vi.resetAllMocks();
  maySend = null;
  asked = [];
  channel("connected");
  deep.readKeptUnits.mockResolvedValue([
    { listingId: "l-1", unitCode: "S1.01-0901", ownerContactIds: ["c-a"] },
  ]);
  deep.readContactBriefs.mockImplementation(async (_client: DbClient, ids: string[]) =>
    [A, FORMER].filter(({ id }) => ids.includes(id)),
  );
  deep.readRoundStarts.mockResolvedValue(new Map([["l-1", null]]));
  deep.readConversation.mockResolvedValue({ id: "v-a", entries: [] });
});

describe("why nothing goes now", () => {
  const block = async () => {
    const view = await readAsk(client, "l-1", {});
    return typeof view === "string" ? view : view.talk.block;
  };

  it.each([
    ["connected", "lost"],
    ["lost", "lost"],
    ["expired", "expired"],
    ["not-connected", "not-connected"],
  ])("the channel is not ready and stands at %s: %s, a word the drawer has", async (state, why) => {
    channel(state);
    maySend = "offline";
    expect(await block()).toBe(why);
  });

  it.each([null, "unit-moved", "never-wrote", "number-changed", "old-account", "locked"])(
    "%s is passed on",
    async (why) => {
      maySend = why;
      expect(await block()).toBe(why);
    },
  );

  it("a person who may not send at all is refused the drawer", async () => {
    maySend = "not-allowed";
    expect(await block()).toBe("forbidden");
  });
});

describe("a press about a conversation that cannot be read any more", () => {
  const PRESS = { requestId: "r-1", contactId: "c-a", text: "Còn bán không ạ?" };
  beforeEach(() => void deep.readConversation.mockResolvedValue("not-found"));

  it("was stored before: its task, and never a word that it did not go", async () => {
    deep.keepsListing.mockResolvedValue(false);
    deep.placeMessage.mockResolvedValue({ entry: null, taskId: "t-1" });
    expect(await sendAsk(client, "l-1", PRESS)).toEqual({ entry: null, taskId: "t-1" });
    expect(deep.placeMessage).toHaveBeenCalledExactlyOnceWith(client, null, {
      requestId: "r-1",
      text: PRESS.text,
      listingId: "l-1",
    });
  });

  it.each([
    [true, "never-wrote"],
    [false, "unit-moved"],
  ])("was not stored, the unit kept: %s, is refused as %s", async (kept, refused) => {
    deep.keepsListing.mockResolvedValue(kept);
    deep.placeMessage.mockResolvedValue({ refused: "unit-moved" });
    expect(await sendAsk(client, "l-1", PRESS)).toEqual({ refused });
  });
});

it("a question to somebody who is no longer an owner of the unit leaves no mark on it", async () => {
  const marks = async () => {
    const view = await readAsks(client);
    return typeof view === "string" ? view : view.marks;
  };
  deep.readContactBriefs.mockResolvedValue([A, FORMER]);
  asked = [question("c-f", 1)];
  expect(await marks()).toEqual({});
  asked = [question("c-a", 2), question("c-f", 3)];
  expect(await marks()).toEqual({ "l-1": { kind: "waiting", at: AT.toISOString() } });
});
