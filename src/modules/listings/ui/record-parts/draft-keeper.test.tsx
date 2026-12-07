// @vitest-environment jsdom
// Row 12 (them-can), AC-6: who keeps the new unit. A list agent keeps it and reads their own name; a team lead (company
// scope of createListing) chooses one of the company's list agents, and a list that cannot be read is said, with «Thử
// lại» reading it again.
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";

import { useKeeperChoice, useKeeperRequired } from "./draft-keeper";

const roles = vi.hoisted(() => ({ now: [] as readonly string[] }));
vi.mock("@/modules/identity/ui", () => ({ useSessionRoles: () => roles.now }));

const answer = (body: unknown, ok = true): Response =>
  ({ ok, json: () => Promise.resolve(body) }) as unknown as Response;

const AGENTS = [
  { userId: "u-1", name: "[Tên] 01" },
  { userId: "u-2", name: "[Tên] 02" },
];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** Lets the readers' promises settle. */
const settle = () => act(async () => {});

function as(role: Role): void {
  roles.now = [role];
}

describe("keeper of the new unit (them-can AC-6)", () => {
  it("a list agent keeps it and reads their own name", async () => {
    as("ListAgent");
    const fetch = vi.fn(() => Promise.resolve(answer({ user: { name: "[Tên]" } })));
    vi.stubGlobal("fetch", fetch);
    expect(renderHook(() => useKeeperRequired()).result.current).toBe(false);
    const { result } = renderHook(() => useKeeperChoice());
    await settle();
    expect(fetch).toHaveBeenCalledWith("/api/v1/auth/session", expect.anything());
    expect(result.current).toMatchObject({ forOthers: false, agents: [], selfName: "[Tên]" });
  });

  it.each([
    ["a blank name", () => Promise.resolve(answer({ user: { name: "  " } }))],
    ["a refused read", () => Promise.resolve(answer({}, false))],
    ["no network", () => Promise.reject(new TypeError("offline"))],
  ])("a list agent's name stays unread on %s", async (_, reply) => {
    as("ListAgent");
    vi.stubGlobal("fetch", vi.fn(reply));
    const { result } = renderHook(() => useKeeperChoice());
    await settle();
    expect(result.current.selfName).toBeNull();
  });

  it("a team lead chooses among the company's list agents", async () => {
    as("TeamLead");
    const fetch = vi.fn(() => Promise.resolve(answer(AGENTS)));
    vi.stubGlobal("fetch", fetch);
    expect(renderHook(() => useKeeperRequired()).result.current).toBe(true);
    const { result } = renderHook(() => useKeeperChoice());
    expect(result.current).toMatchObject({ forOthers: true, agents: [], failed: false });
    await settle();
    expect(fetch).toHaveBeenCalledWith("/api/v1/imports/list-agents", expect.anything());
    expect(result.current).toMatchObject({ agents: AGENTS, failed: false });
  });

  it.each([
    ["a refused read", () => Promise.resolve(answer(AGENTS, false))],
    ["a list that is not one of agents", () => Promise.resolve(answer([{ userId: 1 }]))],
    ["no network", () => Promise.reject(new TypeError("offline"))],
  ])("%s is said, and «Thử lại» reads the list again", async (_, reply) => {
    as("TeamLead");
    const fetch = vi.fn(reply);
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(() => useKeeperChoice());
    await settle();
    expect(result.current).toMatchObject({ agents: [], failed: true });
    fetch.mockImplementation(() => Promise.resolve(answer(AGENTS)));
    act(() => result.current.retry());
    expect(result.current.failed).toBe(false);
    await settle();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(result.current).toMatchObject({ agents: AGENTS, failed: false });
  });
});
