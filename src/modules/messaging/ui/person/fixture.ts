// What the tests of an owner on the network share: the doors, answered from a table, and the owners they speak of.
import { vi } from "vitest";

import type { RelationView, ZaloOffer } from "../../relation";
import { TAB_OWNER } from "../../tab-owner";

export const API = "/api/v1/messaging";
export type Call = { method: string; path: string; body: Record<string, unknown> | undefined };
/** What the doors answer now: a value, a status, a broken network, or an answer that comes later. */
export type Answer = object | number | "broken" | Promise<object>;
export type Answers = Record<string, Answer | (() => Answer)>;

export const NOW = "2026-12-24T03:00:00.000Z";
export const GREETING = "Chào anh/chị, sàn xin phép kết bạn.";
export const OFFER: ZaloOffer = {
  state: "connected",
  lookRoom: true,
  inviteRoom: true,
  greeting: GREETING,
};
export const view = (change: Partial<RelationView> = {}): RelationView => ({
  known: "person",
  conversationId: "talk-x",
  relation: "none",
  missed: false,
  talked: false,
  ...change,
});
export const NEVER = { known: "never", relation: "unknown", missed: false, talked: false } as const;
type Invitation = NonNullable<RelationView["invitation"]>;
export const invited = (
  change: Partial<Invitation> = {},
  rest: Partial<RelationView> = {},
): RelationView =>
  view({
    ...rest,
    invitation: {
      state: "asked",
      at: NOW,
      by: "[Tên] B",
      mine: false,
      held: true,
      lookedSince: false,
      ...change,
    },
  });

/** Stands in for the server; `answers` may be changed while a test runs. */
export function doors(answers: Answers) {
  const calls: Call[] = [];
  /** For whom each call said its page was drawn. */
  const owners: (string | null)[] = [];
  vi.stubGlobal("fetch", async (path: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    owners.push(new Headers(init.headers).get(TAB_OWNER));
    calls.push({
      method,
      path: path.slice(API.length),
      body: init.body ? JSON.parse(String(init.body)) : undefined,
    });
    const known = answers[`${method} ${path.slice(API.length)}`] ?? 404;
    const answer = await (typeof known === "function" ? known() : known);
    if (answer === "broken") throw new TypeError("Failed to fetch");
    if (typeof answer === "number") return Response.json({ error: "x" }, { status: answer });
    const { httpStatus = 200, ...body } = answer as { httpStatus?: number };
    return Response.json(body, { status: httpStatus });
  });
  return {
    calls,
    owners,
    to: (door: string) => calls.filter((c) => `${c.method} ${c.path}` === door),
  };
}
export const refusal = (why: string) => ({ httpStatus: 409, error: "conflict", why });
