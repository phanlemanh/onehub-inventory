// @vitest-environment jsdom
// Row ZL-2: who the inbox's address opens for, before the screen asks its first question.
import { readFileSync } from "node:fs";

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";

import { STATES } from "./e2e/hop-thu-trang-thai";

const { state } = vi.hoisted(() => ({
  state: { session: null as unknown, live: true },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("@/modules/identity/server", () => ({ currentSession: async () => state.session }));
vi.mock("@/modules/messaging/ui", () => ({ InboxScreen: () => <p>inbox</p> }));
vi.mock("../src/app/(app)/inventory-source", async (original) => ({
  ...(await original<object>()),
  inventorySource: async () =>
    state.live ? { kind: "signed-out" } : { kind: "ready", live: false, data: null },
}));

const { default: InboxPage } = await import("../src/app/(app)/inbox/[[...contact]]/page");

const as = (...roles: Role[]) => (state.session = { userId: "u", company: { id: "c" }, roles });
const open = async (contact: string[] | undefined, search: Record<string, string> = {}) => {
  render(
    await InboxPage({
      params: Promise.resolve(contact ? { contact } : {}),
      searchParams: Promise.resolve(search),
    }),
  );
  return document.body.textContent;
};
beforeEach(() => {
  state.session = null;
  state.live = true;
});
afterEach(cleanup);

describe("the inbox's address", () => {
  it("signed out: to the sign-in page, and back to the same conversation", async () => {
    await expect(open(["a"], { conversation: "b" })).rejects.toThrow(
      "redirect /login?next=%2Finbox%2Fa%3Fconversation%3Db",
    );
    state.session = { userId: "u", company: null, roles: [] };
    await expect(open(undefined)).rejects.toThrow("redirect /login?next=%2Finbox");
  });
  it("the list agent, the team lead and the company admin read it (row ZL-3); the buyer's agent does not", async () => {
    for (const role of ["ListAgent", "TeamLead", "CompanyAdmin"] as const) {
      as(role);
      expect(await open(undefined), role).toBe("inbox");
      cleanup();
    }
    as("BuyerAgent");
    expect(await open(["a"])).toContain(FRAME_COPY.forbidden.title);
  });
  it("signing in leads back to the same conversation in the same place (row ZL-3)", async () => {
    state.session = null;
    await expect(open(["a"], { conversation: "t", place: "all" })).rejects.toThrow(
      "redirect /login?next=%2Finbox%2Fa%3Fconversation%3Dt%26place%3Dall",
    );
  });
  it("two contacts in one address are no address", async () => {
    as("ListAgent");
    await expect(open(["a", "b"])).rejects.toThrow("not found");
  });
  it("?role= stands in for a role on the sample company only", async () => {
    await expect(open(undefined, { role: "ListAgent" })).rejects.toThrow("redirect");
    state.live = false;
    expect(await open(undefined, { role: "ListAgent" })).toBe("inbox");
    cleanup();
    expect(await open(undefined, { role: "BuyerAgent" })).toContain(FRAME_COPY.forbidden.title);
    await expect(open(undefined)).rejects.toThrow("redirect");
  });
});

it("every row of the approved table has its state in the browser test", () => {
  const table = readFileSync("_acceptance/hop-thu-doc-va-tra-loi/design.md", "utf8")
    .split("<!-- <<<UX-STATE-TABLE -->")[1]!
    .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
  const rows = [...table.matchAll(/^\| ST-inbox-(\S+) /gm)].map(([, id]) => id!);
  const here = new Set(Object.entries(STATES).map(([name, { row }]) => row ?? name));
  expect([...here].sort()).toEqual(rows.sort());
});
