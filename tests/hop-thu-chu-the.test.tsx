// Row ZL-2 (AC-12, SP-1): the App Shell draws the inbox for one person in one company. Another of either is another owner, and
// that is the one the door compares with, so what was read or written for the one before never stands under the new name.
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { InboxDrafts } from "@/modules/messaging/ui";
import { tabOwner } from "@/modules/messaging";

import Layout from "../src/app/(app)/layout";

const { session } = vi.hoisted(() => ({ session: { userId: "", companyId: "" } }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", async (whole) => ({
  ...(await whole<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: () => {} }),
}));
vi.mock("../src/modules/identity/server", () => ({
  currentSession: async () => {
    const company = { id: session.companyId, name: "[MAU]" };
    const who = { userId: session.userId, name: "[Tên]", email: "dau-chu@example.test" };
    return { ...who, company, companies: [company], roles: ["ListAgent"] };
  },
  databaseConfigured: () => true,
}));
vi.mock("../src/modules/listings/server", () => ({
  myInventory: async () => ({ kind: "forbidden" }),
  mySavedViews: async () => null,
}));

type Drawn = { type?: unknown; props?: { children?: ReactNode; owner?: string } } | null;
const ownersIn = (node: unknown): string[] => {
  if (Array.isArray(node)) return node.flatMap(ownersIn);
  if (!node || typeof node !== "object") return [];
  const { type, props } = node as NonNullable<Drawn>;
  return [...(type === InboxDrafts ? [props!.owner!] : []), ...ownersIn(props?.children)];
};

it("the inbox is drawn for this person in this company", async () => {
  const drawn: string[] = [];
  for (const [userId, companyId] of [
    ["u1", "san-a"],
    ["u1", "san-b"],
    ["u2", "san-a"],
  ] as const) {
    Object.assign(session, { userId, companyId });
    const owners = ownersIn(await Layout({ children: null }));
    expect(owners).toEqual([tabOwner(userId, companyId)]);
    drawn.push(...owners);
  }
  expect(new Set(drawn).size, "two owners told apart").toBe(3);
});
