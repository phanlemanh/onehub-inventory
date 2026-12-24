// The brokerage's connection as the block of a person needs it (row ZL-4). What the database answers is measured on one:
// tests/db/ket-ban-api.db.test.ts.
import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";

import { openingGreeting } from "./greeting";
import { readZaloOffer } from "./relation-store";

const client = (state: object | null) =>
  ({
    query: async (sql: string) => ({
      rows: sql.includes("companies") ? [{ name: "[Tên]" }] : [{ answer: state }],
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

it.each(["connected", "lost"])("%s: the room of the day and the greeting", async (state) => {
  expect(await readZaloOffer(client(row(state, { account: "acc" })))).toEqual({
    state,
    lookRoom: true,
    inviteRoom: false,
    greeting: openingGreeting("[Tên]"),
  });
});

it("expired: who can scan again, and never the account", async () => {
  const offer = await readZaloOffer(client(row("expired", { account: "acc", admins: ["[Tên]"] })));
  expect(offer).toMatchObject({ state: "expired", admins: ["[Tên]"] });
  expect(JSON.stringify(offer)).not.toContain("acc");
});
