// What the inbox's doors answer in the browser test of the screen (row ZL-2): made-up owners, written against the shapes the
// screen reads, so a changed shape is a type error here.
import type { Page } from "@playwright/test";

import type {
  ConversationView,
  EntryView,
  InboxView,
} from "../../src/modules/messaging/conversation";
import type { NoCall } from "../../src/modules/messaging/unlock-store";

export const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
export const LONG = "Chị bận mấy hôm nay, em cứ cho khách xem nhà rồi báo chị. ".repeat(12).trim();
/** The sample company of a development machine has no session, so the person at this screen has no id: the units are theirs. */
const NOBODY_SIGNED_IN = "";
const LINK = `https://example.com/${"a".repeat(180)}`;
const NAMES = [
  ...["An", "Bình", "Chi", "Dũng", "Em", "Giang", "Hà", "Khánh", "Lan"].map((n) => `[Tên] ${n}`),
  "[Tên] rất dài để thử chỗ cắt chữ của một dòng tên người không vừa",
];

const came = (seq: number, text: string, min: number): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "in",
  body: "text",
  text,
  wroteAt: ago(min),
});
type Out = Extract<EntryView, { kind: "out" }>;
export const went = (seq: number, text: string, min: number, more: Partial<Out>): EntryView => ({
  id: `e${seq}`,
  seq,
  kind: "out",
  text,
  author: "[Tên] D",
  at: ago(min),
  delivery: "delivered",
  ...more,
});

/** The doors a person pressed; that they are here is told by the screen itself, again and again (viewers.test.tsx). */
export const pressed = <T extends { path: string }>(got: readonly T[]): T[] =>
  got.filter(({ path }) => !path.endsWith("/here"));

/** What a door does instead of answering well: refuse with a status, never answer, or be out of reach. */
type Fault = number | "never" | "cut";
export type Said = {
  inbox: InboxView;
  talks: Record<string, ConversationView>;
  /** By the path of the door. */
  faults: Record<string, Fault>;
  /** How a lookup stands. */
  lookup: { state: "going" | "done" | "not-done"; why?: string };
  /** Who else has the conversation open. */
  others?: string[];
  /** Whom to call before sending again; without one, no number is surely the owner's. */
  card?: { name: string; units: string[]; tail: string; number: string; wroteAt: string };
};

/** Ten conversations, the first with one entry of every kind and three units, and one owner nobody looked up yet. */
export function said(change: (all: Said) => void = () => {}): Said {
  const conversations = NAMES.map((name, i) => ({
    id: `t${i}`,
    contactId: `c${i}`,
    name,
    units: i ? ["SA5 12.08"] : ["SA5 12.08", "S2 03.11", "S1 21.05"],
    status: i === 8 ? ("done" as const) : ("open" as const),
    waiting: i % 2 === 0 && i !== 8,
    inCharge: [{ userId: NOBODY_SIGNED_IN, name: "[Tên] D", how: "unit" as const }],
    last: came(9, LONG, i * 200 + 3),
    lastAt: ago(i * 200 + 3),
  }));
  const talks = Object.fromEntries(
    conversations.map(({ last: _last, lastAt: _lastAt, ...row }) => [
      row.contactId,
      {
        ...row,
        assignedTo: null,
        assignment: null,
        block: null,
        more: true,
        keptUnits: row.units.map((unitCode, n) => ({
          listingId: `00000000-0000-4000-8000-00000000000${n}`,
          unitCode,
          status: n ? "Hold" : "Active",
          listPrice: n === 2 ? null : 3_250_000_000,
          lastConfirmedAt: n === 2 ? null : ago(3 * 1440),
        })),
        entries: [
          came(1, "Chào em, căn này chị vẫn bán", 1700),
          went(2, "Dạ em chào chị", 1690, {}),
          { id: "e3", seq: 3, kind: "note", text: LONG, author: "[Tên] D", at: ago(1600) },
          came(4, LONG, 300),
          came(5, LINK, 299),
          { id: "e6", seq: 6, kind: "in", body: "photo", wroteAt: ago(298) },
          went(7, "Dạ vâng chị", 200, { delivery: "not-sent", why: "refused" }),
          went(8, "Em gửi khách chiều nay", 100, { delivery: "unclear" }),
          went(9, "Khách xem lúc 4 giờ", 4, { delivery: "sending" }),
          came(10, "Ừ em", 3),
        ],
      } satisfies ConversationView,
    ]),
  );
  const all: Said = {
    inbox: {
      channel: { state: "connected" },
      held: true,
      dayHasRoom: true,
      conversations,
      owners: [
        ...conversations.map((c) => ({ ...c, phones: 1, found: true })),
        { contactId: "v", name: "[Tên] Vân", units: ["S2 07.02"], phones: 2, found: false },
      ],
    },
    talks,
    faults: {},
    lookup: { state: "going" },
  };
  change(all);
  return all;
}

/** The doors answer with `all`; what was sent to them is kept in the returned list. */
export async function doors(page: Page, all: Said): Promise<{ path: string; body: unknown }[]> {
  const got: { path: string; body: unknown }[] = [];
  await page.route("**/api/v1/messaging/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/v1/messaging", "");
    if (request.method() !== "GET") got.push({ path, body: request.postDataJSON() as unknown });
    const fault = all.faults[path];
    if (fault === "never") return;
    if (fault === "cut") return route.abort("connectionrefused");
    if (fault) return route.fulfill({ status: fault, json: { error: "x" } });
    if (path === "/inbox") return route.fulfill({ json: all.inbox });
    if (path.endsWith("/here")) return route.fulfill({ json: { others: all.others ?? [] } });
    if (path === "/find") return route.fulfill({ json: { taskId: "k" } });
    if (path === "/tasks/k") return route.fulfill({ json: all.lookup });
    if (path.endsWith("/unlock"))
      return all.card
        ? route.fulfill({ json: all.card })
        : route.fulfill({
            status: 409,
            json: { error: "conflict", why: "no-sure-number" satisfies NoCall },
          });
    const stranger = Object.values(all.talks).find((t) => path === `/conversations/${t.id}`);
    if (stranger && request.method() === "GET") return route.fulfill({ json: stranger });
    const talk = all.talks[path.replace("/inbox/", "")];
    if (talk) return route.fulfill({ json: talk });
    const to = /^\/conversations\/(t\d+)\/messages$/.exec(path)?.[1];
    const owner = Object.values(all.talks).find((t) => t.id === to);
    if (owner) {
      const { text } = request.postDataJSON() as { text: string };
      const entry = went(11, text, 0, { delivery: "sending" });
      owner.entries = [...owner.entries, entry];
      return route.fulfill({ json: entry });
    }
    const marked = Object.values(all.talks).find((t) => path === `/conversations/${t.id}`);
    if (marked) {
      const { status } = request.postDataJSON() as { status: "open" | "done" };
      marked.status = status;
      for (const row of all.inbox.conversations) if (row.id === marked.id) row.status = status;
      return route.fulfill({ json: { status } });
    }
    return route.fulfill({ status: 404, json: { error: "not-found" } });
  });
  return got;
}
