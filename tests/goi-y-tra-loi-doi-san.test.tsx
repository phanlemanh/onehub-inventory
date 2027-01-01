// Row ZL-6 (AC-7, SP-1): the settings page draws the switch of one person in one company. A switch of company is a soft refresh, so
// with the same key React keeps what the switch remembers, and it would go on saying whether the company BEFORE has reading on.
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { ReadingSwitch } from "@/modules/messaging/ui";

import Page from "../src/app/(app)/settings/zalo/page";

/** `before`: who the page found the first time it asked; the switch moved to another company right after. */
const { session, before } = vi.hoisted(() => ({
  session: { userId: "", companyId: "" },
  before: { companyId: null as string | null },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), useRouter: () => ({}) }));
vi.mock("../src/modules/identity/server", () => ({
  currentSession: async () => ({
    ...{
      userId: session.userId,
      company: { id: before.companyId ?? session.companyId },
      roles: ["CompanyAdmin"],
    },
  }),
  sessionDoor: async () => ({ pool: {}, ctx: { ...session } }),
  withCompany: async (_pool: unknown, _ctx: unknown, run: (client: object) => unknown) => run({}),
}));
vi.mock("../src/modules/messaging/server", () => ({
  readChannel: async () => ({}),
  readReplyReading: async () => ({}),
}));

type Drawn = { type?: unknown; key?: string | null; props?: { children?: ReactNode } } | null;
const keysIn = (node: unknown): (string | null)[] => {
  if (Array.isArray(node)) return node.flatMap(keysIn);
  if (!node || typeof node !== "object") return [];
  const { type, key, props } = node as NonNullable<Drawn>;
  return [...(type === ReadingSwitch ? [key ?? null] : []), ...keysIn(props?.children)];
};

it("the switch of another company, or of another person, starts from what that one has", async () => {
  const keys: (string | null)[] = [];
  for (const [userId, companyId] of [
    ["u1", "san-a"],
    ["u1", "san-b"],
    ["u2", "san-a"],
  ] as const) {
    Object.assign(session, { userId, companyId });
    const drawn = keysIn(await Page());
    expect(drawn, "no switch on the page").toHaveLength(1);
    keys.push(...drawn);
  }
  expect(new Set(keys).size, "the switch remembers the company before").toBe(3);
});

it("belongs to the company it was read in, also when the session moved while the page was drawn", async () => {
  Object.assign(session, { userId: "u1", companyId: "san-b" });
  const drawn = keysIn(await Page());
  before.companyId = "san-a";
  expect(keysIn(await Page()), "one company's switch under the other one's name").toEqual(drawn);
  before.companyId = null;
});
