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
  readStored: vi.fn(),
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
  readStored: deep.readStored,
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
/** Whether the conversation the drawer shows is one of this owner's. */
let theirs: boolean;
/** Whether the message that is stored is the very question that is pressed again. */
let same = true;
const client = {
  query: async (sql: string) => ({
    rows: sql.includes("member_roles")
      ? [{ roles: ["ListAgent"] }]
      : sql.includes("messaging_may_send")
        ? [{ why: maySend, opens }]
        : sql.includes("as same")
          ? same
            ? [{ same: 1 }]
            : []
          : sql.includes("as theirs")
            ? theirs
              ? [{ theirs: 1 }]
              : []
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
  theirs = true;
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
  const PRESS = {
    requestId: "r-1",
    contactId: "c-a",
    conversationId: "v-a",
    text: "Còn bán không ạ?",
  };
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

describe("the conversation the drawer shows", () => {
  it("is the one that is read, and nobody is chosen again", async () => {
    await readAsk(client, "l-1", { owner: "c-a", talk: "v-b" });
    expect(deep.readConversation).toHaveBeenCalledExactlyOnceWith(
      ...[client, "c-a", { conversation: "v-b" }, undefined],
    );
  });

  it("is this owner's no longer: the box is closed, and nobody else takes its place", async () => {
    theirs = false;
    const view = await readAsk(client, "l-1", { owner: "c-a", talk: "v-b" });
    expect(view).toMatchObject({
      talk: { conversationId: null, entries: [], block: "locked" },
    });
    expect(deep.readConversation, "somebody else was read in its place").not.toHaveBeenCalled();
  });

  it("is this owner's no longer: a press stores nothing in it", async () => {
    theirs = false;
    deep.placeMessage.mockResolvedValue({ refused: "unit-moved" });
    const press = { requestId: "r-1", contactId: "c-a", conversationId: "v-b", text: "x" };
    expect(await sendAsk(client, "l-1", press)).toEqual({ refused: "never-wrote" });
    expect(deep.placeMessage.mock.calls.map(([, to]) => to as unknown)).toEqual([null]);
  });

  it("stands still since a moment ago: closed like one that is not there, and a press stores nothing in it", async () => {
    deep.readConversation.mockResolvedValue("assignment-paused");
    const none = { talk: { conversationId: null, entries: [], block: "locked" } };
    const drawer = await readAsk(client, "l-1", { owner: "c-a", talk: "v-b" }).catch(String);
    expect(drawer, "the drawer takes it for a conversation").toMatchObject(none);
    deep.placeMessage.mockResolvedValue({ refused: "unit-moved" });
    const press = { requestId: "r-1", contactId: "c-a", conversationId: "v-b", text: "x" };
    expect(await sendAsk(client, "l-1", press)).toEqual({ refused: "never-wrote" });
    expect(deep.placeMessage.mock.calls.map(([, to]) => to as unknown)).toEqual([null]);
  });

  it("is another one than the press was stored in: the message that is stored is the answer", async () => {
    const press = { requestId: "r-1", contactId: "c-a", conversationId: "v-b", text: "x" };
    const entry = { id: "e-1" };
    deep.placeMessage.mockResolvedValue("conflict");
    deep.readStored.mockResolvedValueOnce([{ requestId: "r-1", taskId: "t-1", entry }]);
    expect(await sendAsk(client, "l-1", press)).toEqual({ entry, taskId: "t-1", elsewhere: true });
    deep.readStored.mockResolvedValueOnce([]);
    expect(await sendAsk(client, "l-1", press), "somebody else's press").toBe("conflict");
    // Stored, and this person may not read it any more: nobody can say here that it is the same question.
    deep.readStored.mockResolvedValueOnce([{ requestId: "r-1", taskId: "t-1", entry: null }]);
    expect(await sendAsk(client, "l-1", press), "not to be read").toBe("conflict");
    same = false;
    deep.readStored.mockResolvedValueOnce([{ requestId: "r-1", taskId: "t-1", entry }]);
    expect(await sendAsk(client, "l-1", press), "other words").toBe("conflict");
    same = true;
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
        conversationId: "v-c-f",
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
        conversationId: "v-a",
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

  it("so is the conversation the drawer already shows", async () => {
    const limits = { limits: { shut: null, perDay: 200 }, now: () => AT };
    await readAsk(client, "l-1", { owner: "c-a", talk: "v-b" }, limits);
    expect(deep.readConversation, "the replies of the shown talk").toHaveBeenCalledExactlyOnceWith(
      ...[client, "c-a", { conversation: "v-b" }, limits],
    );
  });

  it("there is none before the first message", async () => {
    deep.readConversation.mockResolvedValue("not-found");
    expect(await replies()).toEqual({ conversationId: null, entries: [], block: "never-wrote" });
  });
});

it("the channel is asked for by whoever keeps a unit, or has a press on its way, and by nobody else", async () => {
  const NOTHING = { zalo: null, reach: [], marks: {} };
  deep.readKeptUnits.mockResolvedValue([]);
  expect(await readAsks(client)).toEqual(NOTHING);
  expect(await readAsks(client, { press: [] })).toEqual(NOTHING);
  expect(
    deep.readInboxState,
    "a page with nothing to ask hurries the service",
  ).not.toHaveBeenCalled();

  deep.readContactBriefs.mockResolvedValue([]);
  deep.readRoundStarts.mockResolvedValue(new Map());
  const stored = [{ requestId: "r-1", taskId: "t-1", entry: null }];
  deep.readStored.mockResolvedValue(stored);
  expect(
    await readAsks(client, { press: ["r-1"] }),
    "a press on its way is not followed to its task",
  ).toMatchObject({ stored });
  expect(deep.readInboxState, "a press on its way is not looked after").toHaveBeenCalledTimes(1);

  deep.readKeptUnits.mockResolvedValue([
    { listingId: "l-1", unitCode: "S1.01-0901", ownerContactIds: ["c-a"] },
  ]);
  await readAsks(client);
  expect(deep.readInboxState, "a keeper's page does not know the channel").toHaveBeenCalledTimes(2);
});
