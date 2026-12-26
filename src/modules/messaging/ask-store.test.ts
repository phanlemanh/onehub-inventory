// What the store of row ZL-5 makes of the database's answers. The answers themselves, and who may read what, are measured on a
// database: tests/db/nhan-chu-nha-cua.db.test.ts.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const deep = vi.hoisted(() => ({
  readKeptUnits: vi.fn(),
  keepsListing: vi.fn(),
  readOwnerIds: vi.fn(),
  readRoundStarts: vi.fn(),
  readContactBriefs: vi.fn(),
  readConversation: vi.fn(),
  placeMessage: vi.fn(),
  readInboxState: vi.fn(),
  zaloPeopleOf: vi.fn(),
}));
vi.mock("@/modules/listings/server", () => ({
  readKeptUnits: deep.readKeptUnits,
  keepsListing: deep.keepsListing,
  readOwnerIds: deep.readOwnerIds,
  readRoundStarts: deep.readRoundStarts,
}));
vi.mock("@/modules/contacts/server", () => ({ readContactBriefs: deep.readContactBriefs }));
vi.mock("./conversation-store", () => ({
  placeMessage: deep.placeMessage,
  readConversation: deep.readConversation,
}));
vi.mock("./tasks", () => ({ readInboxState: deep.readInboxState }));
vi.mock("./relation-store", () => ({
  readTalksOf: vi.fn(),
  zaloPeopleOf: deep.zaloPeopleOf,
}));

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
let opens: boolean;
let asked: ReturnType<typeof question>[];
const client = {
  query: async (sql: string) => ({
    rows: sql.includes("member_roles")
      ? [{ roles: ["ListAgent"] }]
      : sql.includes("messaging_may_send")
        ? [{ why: maySend, opens }]
        : sql.includes("as chosen")
          ? [{ chosen: "v-a" }]
          : sql.includes("cross join lateral")
            ? []
            : asked,
  }),
} as unknown as DbClient;
const channel = (state: string) => deep.readInboxState.mockResolvedValue({ channel: { state } });

beforeEach(() => {
  vi.resetAllMocks();
  maySend = null;
  opens = true;
  asked = [];
  channel("connected");
  deep.readKeptUnits.mockResolvedValue([
    { listingId: "l-1", unitCode: "S1.01-0901", ownerContactIds: ["c-a"] },
  ]);
  deep.keepsListing.mockResolvedValue(true);
  deep.readOwnerIds.mockResolvedValue(["c-a"]);
  deep.readContactBriefs.mockImplementation(async (_client: DbClient, ids: string[]) =>
    [A, FORMER].filter(({ id }) => ids.includes(id)),
  );
  deep.readRoundStarts.mockResolvedValue(new Map([["l-1", null]]));
  deep.readConversation.mockResolvedValue({
    ...{ id: "v-a", entries: [], keptUnits: [], recorded: [], unkept: [] },
  });
});

describe("why nothing goes now", () => {
  const block = async () => {
    const view = await readAsk(client, "l-1", {});
    return typeof view === "string" ? view : "talk" in view ? view.talk.block : view.refused;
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

  it("only the connection is missing: the box waits for it, and not for an owner nobody could write to", async () => {
    channel("lost");
    maySend = "offline";
    const waits = async () => {
      const view = await readAsk(client, "l-1", {});
      return typeof view === "object" && "talk" in view ? view.talk.waits : view;
    };
    expect(await waits()).toBe(true);
    opens = false;
    expect(await waits()).toBeUndefined();
    opens = true;
    maySend = "number-changed";
    expect(await waits(), "a call or a lookup is what opens it").toBeUndefined();
  });

  it("a person who may not send at all is refused the drawer", async () => {
    maySend = "not-allowed";
    expect(await block()).toBe("forbidden");
  });
});

describe("a press about a conversation that cannot be read any more", () => {
  const PRESS = { requestId: "r-1", contactId: "c-a", text: "Còn bán không ạ?" };
  beforeEach(() => void deep.readConversation.mockResolvedValue("not-found"));

  it("was stored before: its task, and never a word that it did not go", async () => {
    deep.readKeptUnits.mockResolvedValue([]);
    deep.placeMessage.mockResolvedValue({ entry: null, taskId: "t-1" });
    expect(await sendAsk(client, "l-1", PRESS)).toEqual({ entry: null, taskId: "t-1" });
    expect(deep.placeMessage).toHaveBeenCalledExactlyOnceWith(client, null, {
      requestId: "r-1",
      text: PRESS.text,
      listingId: "l-1",
    });
  });

  it.each([
    ["the unit and its owner are as they were", ["c-a"], "never-wrote"],
    ["the unit has another owner", ["c-b"], "not-owner"],
    ["the unit has no owner left", [], "not-owner"],
    ["the unit went to somebody else", null, "unit-moved"],
  ])("was not stored, and %s: refused as such", async (_name, owners, refused) => {
    deep.keepsListing.mockResolvedValue(owners !== null);
    deep.readOwnerIds.mockResolvedValue(owners ?? []);
    deep.placeMessage.mockResolvedValue({ refused: "unit-moved" });
    expect(await sendAsk(client, "l-1", PRESS)).toEqual({ refused });
  });
});

describe("the owner the drawer is with is one no longer", () => {
  beforeEach(
    () =>
      void deep.readKeptUnits.mockResolvedValue([
        { listingId: "l-1", unitCode: "S1.01-0901", ownerContactIds: ["c-a"] },
      ]),
  );

  it("the drawer hears it with who is, and nothing of the former one is read", async () => {
    expect(await readAsk(client, "l-1", { owner: "c-f" })).toEqual({
      refused: "not-owner",
      owners: [{ contactId: "c-a", name: "[Tên] A" }],
    });
    expect(deep.readConversation).not.toHaveBeenCalled();
  });

  it("the last owner left, and a unit without one is still its keeper's", async () => {
    // Without an owner the unit is not among those a person may ask about.
    deep.readKeptUnits.mockResolvedValue([]);
    expect(await readAsk(client, "l-1", { owner: "c-f" })).toEqual({
      refused: "not-owner",
      owners: [],
    });
  });

  it("still an owner, with no number any more: that, and not that they own it no longer", async () => {
    deep.readContactBriefs.mockResolvedValue([{ ...A, phones: 0 }]);
    expect(await readAsk(client, "l-1", { owner: "c-a" })).toEqual({
      refused: "no-number",
      owners: [],
    });
  });

  it("a unit this person does not keep says nothing of its owners", async () => {
    deep.readKeptUnits.mockResolvedValue([]);
    deep.keepsListing.mockResolvedValue(false);
    expect(await readAsk(client, "l-1", { owner: "c-f" })).toBe("not-found");
  });

  it("a press for them says so too, though their conversation can still be read", async () => {
    deep.placeMessage.mockResolvedValue({ refused: "unit-moved" });
    expect(
      await sendAsk(client, "l-1", {
        requestId: "r-1",
        contactId: "c-f",
        text: "Còn bán không ạ?",
      }),
    ).toEqual({ refused: "not-owner" });
  });

  it("another refusal is passed on as it is", async () => {
    deep.placeMessage.mockResolvedValue({ refused: "number-changed" });
    expect(
      await sendAsk(client, "l-1", {
        requestId: "r-1",
        contactId: "c-a",
        text: "Còn bán không ạ?",
      }),
    ).toEqual({ refused: "number-changed" });
  });
});

it("a question to somebody who is no longer an owner of the unit leaves no mark on it", async () => {
  const marks = async () => {
    const view = await readAsks(client);
    return typeof view === "string" ? view : view.marks;
  };
  deep.readContactBriefs.mockResolvedValue([A, FORMER]);
  asked = [question("c-f", 1)];
  expect(await marks(), "a former owner leaves a mark").toEqual({});
  asked = [question("c-a", 2), question("c-f", 3)];
  expect(await marks()).toEqual({ "l-1": { kind: "waiting", at: AT.toISOString() } });
});

describe("what stands beside an owner's replies", () => {
  const replies = async () => {
    const view = await readAsk(client, "l-1", {});
    return typeof view === "object" && "talk" in view ? view.talk : view;
  };

  it("it is passed on as the inbox reads it, with the conversation it is of", async () => {
    const beside = { keptUnits: ["unit"], recorded: ["line"], unkept: ["nobody's"] };
    deep.readConversation.mockResolvedValue({ id: "v-a", entries: [], ...beside });
    expect(await replies()).toMatchObject({ conversationId: "v-a", replies: beside });
  });

  it("whether replies are read is asked with the limits of the door", async () => {
    const limits = { limits: { shut: null, perDay: 200 }, now: () => AT };
    await readAsk(client, "l-1", {}, limits);
    expect(deep.readConversation).toHaveBeenCalledExactlyOnceWith(
      ...[client, "c-a", { conversation: "v-a" }, limits],
    );
  });

  it("there is none before the first message", async () => {
    deep.readConversation.mockResolvedValue("not-found");
    expect(await replies()).toEqual({ conversationId: null, entries: [], block: "never-wrote" });
  });
});
