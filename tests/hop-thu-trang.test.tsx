// @vitest-environment jsdom
// Row ZL-2: who the inbox's address opens for, before the screen asks its first question.
import { readFileSync } from "node:fs";

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { Role } from "@/generated/ontology";

import { isWaiting, sendBlock, type EntryView } from "../src/modules/messaging/conversation";
import { said, type Said } from "./e2e/hop-thu-du-lieu";
import { MORE_STATES } from "./e2e/hop-thu-nhieu-nguoi";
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

/** The rows of ZL-3's table that a state of ZL-2 comes to, because the words are the same. */
const SAME_WORDS = {
  "number-changed": "so-vua-doi",
  "old-account": "san-doi-so",
  "no-longer-mine-given": "mat-quyen",
};
/** Nothing of these two stays on the screen: in-charge.test.tsx holds them. */
const PASSING = ["dang-giao", "giao-trung"];
it("every row of ZL-3's approved table has its state in the browser test", () => {
  const table = readFileSync("_acceptance/hop-thu-giao-va-quyen/design.md", "utf8")
    .split("<!-- <<<UX-STATE-TABLE -->")[1]!
    .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
  const rows = [...table.matchAll(/^\| ST-inbox-(\S+) /gm)].map(([, id]) => id!);
  const here = new Set([
    ...Object.entries(MORE_STATES).map(([name, { row }]) => row ?? name),
    ...Object.entries(SAME_WORDS).flatMap(([name, row]) => (name in STATES ? [row] : [])),
    ...PASSING,
  ]);
  expect([...here].sort()).toEqual(rows.filter((row) => !(row in NOT_SAID_YET)).sort());
});
/** The approved words are not the ones on the screen yet, and which stand is not for a test to choose. */
const NOT_SAID_YET = {
  "chua-tung-nhan": "the screen says ZL-2's sentence of somebody found who never wrote",
  "gan-lien-he-khac": "a team lead still reads the sentence for everybody else",
};
for (const [row, why] of Object.entries(NOT_SAID_YET)) it.todo(`${row}: ${why}`);

/** What is in the made-up answers that the real doors (conversation-store.ts, tasks.ts, migration 072) never say. */
function neverSaid({ inbox, talks, lookup }: Said): string[] {
  const wrong: string[] = [];
  const must = (what: string, ok: boolean) => void (ok || wrong.push(what));
  const { channel } = inbox;
  const last = (all: EntryView[], is: (entry: EntryView) => boolean) =>
    all.findLast(is)?.seq ?? null;
  const pairs = {
    going: [undefined],
    done: [undefined, "not-found", "attached"],
    unclear: [undefined, "unsupported"],
    "not-done": ["refused", "offline", "waited", "wrong-account", "not-allowed", "unsupported"],
  };
  pairs["not-done"].push("number-changed");
  must("lookup", (pairs[lookup.state] as unknown[]).includes(lookup.why));
  must("held", !inbox.held || channel.state === "connected");
  must("since", !!channel.since === ["lost", "expired"].includes(channel.state));
  must("admins", !!channel.admins === ["expired", "not-connected"].includes(channel.state));
  const times = inbox.conversations.map((row) => row.lastAt);
  must("the newest first", times.join() === times.toSorted().reverse().join());
  for (const row of inbox.conversations) {
    const talk = Object.values(talks).find((t) => t.id === row.id);
    const said = talk?.entries.filter((entry) => entry.kind !== "note").at(-1);
    must(`${row.id}: last`, !talk || JSON.stringify(said) === JSON.stringify(row.last));
    must(`${row.id}: row`, !talk || (talk.waiting === row.waiting && talk.status === row.status));
  }
  for (const [contactId, talk] of Object.entries(talks)) {
    const { entries, status, waiting, closed, block } = talk;
    const lastInSeq = last(entries, (entry) => entry.kind === "in");
    const lastDeliveredSeq = last(entries, (e) => e.kind === "out" && e.delivery === "delivered");
    must(`${talk.id}: waiting`, waiting === isWaiting({ status, lastInSeq, lastDeliveredSeq }));
    must(`${talk.id}: a page is 50`, talk.more === (entries.length === 50));
    must(
      `${talk.id}: sending past its minute`,
      entries.every(
        (e) =>
          e.kind !== "out" || e.delivery !== "sending" || Date.now() - Date.parse(e.at) < 60_000,
      ),
    );
    const found = inbox.owners.find((owner) => owner.contactId === contactId)?.found;
    const foundOnAccount = found ?? !closed;
    const of = {
      numberChanged: closed === "number-changed",
      sameAccount: closed !== "old-account",
    };
    must(`${talk.id}: found`, !!closed || foundOnAccount);
    const rows = inbox.conversations.filter((row) => row.contactId === contactId).length;
    must(`${talk.id}: wrote elsewhere`, !!talk.wroteElsewhere === rows > 1);
    must(`${talk.id}: wrote elsewhere`, !talk.wroteElsewhere || (!!closed && foundOnAccount));
    must(
      `${talk.id}: block`,
      block ===
        sendBlock({ channel: channel.state, wrote: lastInSeq !== null, ...of, foundOnAccount }),
    );
  }
  return wrong;
}

it.each(Object.entries(STATES))("%s: its answers are ones the real doors give", (_name, state) => {
  expect(neverSaid(said(state.change))).toEqual([]);
});
