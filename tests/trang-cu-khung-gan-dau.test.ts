// The App Shell itself marks the writes of every screen, for the person and the company it is drawn for (record
// trang-cu-khong-ghi-nham, AC-5). Without this line of the layout no page is protected, and only a browser would show it.
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { TabOwnerCalls } from "../src/app/(app)/tab-owner-calls";
import Layout from "../src/app/(app)/layout";

const { session } = vi.hoisted(() => ({
  session: { userId: "", companyId: null as string | null },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", async (whole) => ({
  ...(await whole<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: () => {} }),
}));
vi.mock("../src/modules/identity/server", () => ({
  currentSession: async () => {
    if (session.userId === "") return null;
    const company = session.companyId === null ? null : { id: session.companyId, name: "[MAU]" };
    const who = { userId: session.userId, name: "[Tên]", email: "dau-chu@example.test" };
    return { ...who, company, companies: company ? [company] : [], roles: ["ListAgent"] };
  },
  databaseConfigured: () => true,
}));
vi.mock("../src/modules/listings/server", () => ({
  myInventory: async () => ({ kind: "forbidden" }),
  mySavedViews: async () => null,
}));

type Drawn = { type?: unknown; props?: { children?: ReactNode; owner?: string } } | null;
const marksIn = (node: unknown): (string | undefined)[] => {
  if (Array.isArray(node)) return node.flatMap(marksIn);
  if (!node || typeof node !== "object") return [];
  const { type, props } = node as NonNullable<Drawn>;
  return [...(type === TabOwnerCalls ? [props!.owner] : []), ...marksIn(props?.children)];
};

/** The key nearest above the screens: drawn for another owner, everything under it begins anew. */
const keyOver = (node: unknown, above: string | null = null): string | null | undefined => {
  if (node === SCREEN) return above;
  if (Array.isArray(node)) {
    for (const one of node) {
      const found = keyOver(one, above);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  if (!node || typeof node !== "object") return undefined;
  const { key, props } = node as { key?: string | null; props?: { children?: ReactNode } };
  return keyOver(props?.children, key ?? above);
};
const SCREEN = "the screen";

it("draws the screens anew for another person or company, in the same step as the mark", async () => {
  for (const [userId, companyId] of [
    ["u1", "san-a"],
    ["u1", "san-b"],
    ["u2", "san-a"],
  ] as const) {
    Object.assign(session, { userId, companyId });
    expect(keyOver(await Layout({ children: SCREEN })), "the key over the screens").toBe(
      `${userId} ${companyId}`,
    );
  }
});

it.each([
  ["u1", "san-a", "u1 san-a"],
  ["u1", "san-b", "u1 san-b"],
  ["u2", "san-a", "u2 san-a"],
  // Nobody signed in, or somebody without a company: the writes are marked as nobody's, and every door is shut to them.
  ["u1", null, ""],
  ["", null, ""],
])("the frame of %s in %s is drawn for «%s»", async (userId, companyId, mark) => {
  Object.assign(session, { userId, companyId });
  expect(marksIn(await Layout({ children: null })), "marks drawn by the frame").toEqual([mark]);
});
