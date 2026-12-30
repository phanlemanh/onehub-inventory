// The brokerage's connection as the block of a person needs it (row ZL-4). What the database answers is measured on one:
// tests/db/ket-ban-api.db.test.ts.
import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";

import { buyerGreeting } from "./buyer-greeting";
import { openingGreeting } from "./greeting";
import { readRelation, readRelations, readZaloOffer, readZaloPeople } from "./relation-store";

const client = (state: object | null, agent = false, acts = true) =>
  ({
    query: async (sql: string) => ({
      rows: sql.includes("companies")
        ? [{ name: "[Tên]" }]
        : sql.includes("member_roles")
          ? [{ acts, everybody: false, agent, beside: false }]
          : [{ answer: state }],
    }),
  }) as unknown as DbClient;
const room = { "find-user": true, "ask-friend": false };
const row = (state: string, more: object = {}) => ({ state, held: false, room, ...more });

it.each([
  ["a role without an inbox", null],
  ["never connected, or disconnected", row("not-connected", { admins: ["[Tên]"] })],
])("%s: nothing to show", async (_what, state) => {
  expect(await readZaloOffer(client(state))).toBeNull();
});

it("whoever may neither look up nor invite gets nothing of the connection, connected or not", async () => {
  for (const state of ["connected", "lost", "expired"])
    expect(
      await readZaloOffer(client(row(state, { account: "acc" }), false, false)),
      state,
    ).toBeNull();
});

it.each(["connected", "lost"])("%s: the room of the day and the greeting", async (state) => {
  expect(await readZaloOffer(client(row(state, { account: "acc" })))).toEqual({
    state,
    lookRoom: true,
    inviteRoom: false,
    greeting: openingGreeting("[Tên]"),
  });
});

it("whoever may look a buyer up also gets the buyers' share and their greeting; a list agent gets neither", async () => {
  const buyerRoom = { "find-user": false, "ask-friend": true };
  const state = row("connected", { account: "acc", buyerRoom });
  expect((await readZaloOffer(client(state, true)))?.buyers).toEqual({
    lookRoom: false,
    inviteRoom: true,
    greeting: buyerGreeting("[Tên]"),
  });
  expect(await readZaloOffer(client(state))).not.toHaveProperty("buyers");
});

it("whoever reads the inbox and looks nobody up: nothing to show, on the page too (row ZL-3)", async () => {
  const admin = client(row("connected", { account: "acc" }), false, false);
  expect(await readZaloOffer(admin)).toBeNull();
  expect(await readZaloPeople(admin)).toBeNull();
});

it("expired: who can scan again, and never the account", async () => {
  const offer = await readZaloOffer(client(row("expired", { account: "acc", admins: ["[Tên]"] })));
  expect(offer).toMatchObject({ state: "expired", admins: ["[Tên]"] });
  expect(JSON.stringify(offer)).not.toContain("acc");
});

it("an empty list, no inbox, or no connection: nothing, and the owners are not even asked for", async () => {
  const asked = (state: object | null) => {
    const c = client(state);
    return { c, query: vi.spyOn(c, "query") };
  };
  const connected = asked(row("connected", { account: "acc" }));
  expect(await readRelations(connected.c, [])).toEqual({});
  expect(connected.query).not.toHaveBeenCalled();
  for (const state of [null, row("not-connected")]) {
    const { c, query } = asked(state);
    expect(await readRelations(c)).toEqual({});
    expect(query.mock.calls.map(([sql]) => String(sql)).join()).not.toContain(
      "messaging_relations",
    );
  }
});

it("disconnected: the door of one owner asks for nobody on the account of before", async () => {
  const c = client(row("not-connected", { account: "acc" }));
  const query = vi.spyOn(c, "query");
  await readRelation(c, "a");
  const asked = query.mock.calls.filter(([sql]) => String(sql).includes("messaging_relations"));
  expect(asked.map(([, values]) => values)).toEqual([[null, ["a"]]]);
});

it("a page without the messaging app closes its savepoint and asks for no owner", async () => {
  const c = client(null);
  const query = vi.spyOn(c, "query");
  expect(await readZaloPeople(c)).toBeNull();
  const said = query.mock.calls.map(([sql]) => String(sql));
  expect([said[0], said.at(-1)]).toEqual([
    "savepoint zalo_people",
    "release savepoint zalo_people",
  ]);
  expect(said.join()).not.toContain("messaging_relations");
});
