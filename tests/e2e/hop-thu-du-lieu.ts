// What the inbox's doors answer in the browser test of the screen (row ZL-2): made-up owners, written against the shapes the
// screen reads, so a changed shape is a type error here. That every answer is one the real doors can give is measured by
// tests/hop-thu-trang.test.tsx.
import type { Page } from "@playwright/test";

import type {
  ConversationView,
  EntryView,
  InboxView,
} from "../../src/modules/messaging/conversation";
import type { Known } from "../../src/modules/messaging/ui/inbox/assign-copy";
import type { LookupReason } from "../../src/modules/messaging/ui/inbox/use-inbox";
import type { Pressed, ReplyAnswer } from "../../src/modules/messaging/reply/view";
import type { NoCall } from "../../src/modules/messaging/unlock-store";

export const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
export const LONG = "Chị bận mấy hôm nay, em cứ cho khách xem nhà rồi báo chị. ".repeat(12).trim();
/** The sample company of a development machine has no session, so the person at this screen has no id: the units are theirs. */
export const NOBODY_SIGNED_IN = "";
const LINK = `https://example.com/${"a".repeat(180)}`;
const NAMES = [
  ...["An", "Bình", "Chi", "Dũng", "Em", "Giang", "Hà", "Khánh", "Lan"].map((n) => `[Tên] ${n}`),
  "[Tên] rất dài để thử chỗ cắt chữ của một dòng tên người không vừa",
];

export const came = (seq: number, text: string, min: number): EntryView => ({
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

/**
 * The doors a person pressed. Two are asked by the screen itself: that they are here, again and again (viewers.test.tsx), and
 * whether the owner's last words say a result (row ZL-6, goi-y-tra-loi-khoi.test.tsx).
 */
export const pressed = <T extends { path: string }>(got: readonly T[]): T[] =>
  got.filter(({ path }) => !path.endsWith("/here") && !path.endsWith("/reply"));

/** What a door does instead of answering well: refuse with a status, never answer, or be out of reach. */
const REFUSED = {
  401: "unauthenticated",
  403: "forbidden",
  404: "not-found",
  500: "server-error",
} as const;
type Fault = keyof typeof REFUSED | "never" | "cut";
/** Why the chat app, or the service, did not do a lookup: the found-but reasons come with «done». */
export type FindFailure = Exclude<LookupReason, "not-found" | "attached" | "held">;
export type Said = {
  inbox: InboxView;
  talks: Record<string, ConversationView>;
  /** By the path of the door. */
  faults: Record<string, Fault>;
  /** How a lookup stands. */
  lookup:
    | { state: "going" | "unclear"; why?: undefined }
    | { state: "done"; why?: "not-found" | "attached" | "held" }
    | { state: "not-done"; why: FindFailure };
  /** Who else has the conversation open. */
  others?: string[];
  /** What the machine reads in the owner's last words (row ZL-6), and what a press on it is told; nothing when not said. */
  reply?: ReplyAnswer;
  told?: Pressed | "forbidden";
  /** What is suggested after that press; nothing when not said. */
  after?: ReplyAnswer;
  /** Whose the number is that somebody writes down for a stranger; nobody's when nothing is said. */
  known?: Known;
  /** Whom to call before sending again; without one, no number is surely the owner's. */
  card?: { name: string; units: string[]; tail: string; number: string; wroteAt: string };
};

/** Whom a conversation can be given to. */
export const PERSON_E = { userId: "e", name: "[Tên] E" };

type Entry<Kind> = Extract<EntryView, { kind: Kind }>;
const seqOf = (entries: EntryView[], is: (entry: EntryView) => boolean) =>
  entries.findLast(is)?.seq ?? 0;
const delivered = (entry: EntryView) => entry.kind === "out" && entry.delivery === "delivered";
/** What the doors work out from the rest: who waits, the last words in the list, and what a lost connection closes. */
function settle({ inbox, talks }: Said): void {
  const { state } = inbox.channel;
  if (state !== "connected") inbox.held = false;
  for (const talk of Object.values(talks)) {
    const { entries } = talk;
    if (state !== "connected") talk.block = state;
    talk.waiting =
      talk.status === "open" && seqOf(entries, (e) => e.kind === "in") > seqOf(entries, delivered);
    const row = inbox.conversations.find(({ id }) => id === talk.id);
    const last = entries.findLast(
      (e): e is Entry<"in" | "out"> => e.kind === "in" || e.kind === "out",
    );
    if (!row || !last) continue;
    const lastAt = last.kind === "in" ? last.wroteAt : last.at;
    Object.assign(row, { status: talk.status, waiting: talk.waiting, last, lastAt });
  }
}

/** Ten conversations, the first with one entry of every kind and three units, and one owner nobody looked up yet. */
export function said(change: (all: Said) => void = () => {}): Said {
  const conversations = NAMES.map((name, i) => ({
    id: `t${i}`,
    contactId: `c${i}`,
    name,
    units: i ? ["SA5 12.08"] : ["SA5 12.08", "S2 03.11", "S1 21.05"],
    status: i === 8 ? ("done" as const) : ("open" as const),
    inCharge: [{ userId: NOBODY_SIGNED_IN, name: "[Tên] D", how: "unit" as const }],
    // These three follow from the entries: `settle`.
    waiting: false,
    last: came(0, "", 0),
    lastAt: "",
  }));
  const talks = Object.fromEntries(
    conversations.map(({ last: _last, lastAt: _lastAt, ...row }, i) => {
      const t = i * 200;
      // The last conversation is a whole page, with older entries behind it.
      const before = i < 9 ? [] : Array.from({ length: 39 }, (_, n) => n + 1);
      const seq = before.length;
      return [
        row.contactId,
        {
          ...row,
          assignedTo: null,
          assignment: null,
          block: null,
          more: before.length > 0,
          keptUnits: row.units.map((unitCode, n) => ({
            listingId: `00000000-0000-4000-8000-00000000000${n}`,
            unitCode,
            status: n ? "Hold" : "Active",
            listPrice: n === 2 ? null : 3_250_000_000,
            lastConfirmedAt: n === 2 ? null : ago(3 * 1440),
            keeper: "me",
          })),
          recorded: [],
          unkept: [],
          entries: [
            ...before.map((n) => came(n, `Tin cũ ${n}`, t + 1800 - n)),
            came(seq + 1, "Chào em, căn này chị vẫn bán", t + 1700),
            went(seq + 2, "Dạ em chào chị", t + 1690, {}),
            {
              id: `e${seq + 3}`,
              seq: seq + 3,
              kind: "note",
              text: LONG,
              author: "[Tên] D",
              at: ago(t + 1600),
            },
            came(seq + 4, LONG, t + 300),
            came(seq + 5, LINK, t + 299),
            { id: `e${seq + 6}`, seq: seq + 6, kind: "in", body: "photo", wroteAt: ago(t + 298) },
            went(seq + 7, "Dạ vâng chị", t + 200, { delivery: "not-sent", why: "refused" }),
            went(seq + 8, "Em gửi khách chiều nay", t + 100, { delivery: "unclear" }),
            // Nothing stays on its way for longer than a minute.
            went(seq + 9, "Khách xem lúc 4 giờ", t + 0.5, i ? {} : { delivery: "sending" }),
            came(seq + 10, i ? LONG : "Ừ em", t + 0.2),
            ...(i % 2 ? [went(seq + 11, LONG, t + 0.1, {})] : []),
          ],
        } satisfies ConversationView,
      ];
    }),
  );
  const all: Said = {
    inbox: {
      channel: { state: "connected" },
      held: true,
      dayHasRoom: true,
      conversations,
      owners: [
        ...conversations.map((c) => ({ ...c, phones: 1, version: 1, found: true })),
        {
          contactId: "v",
          name: "[Tên] Vân",
          units: ["S2 07.02"],
          phones: 2,
          version: 1,
          found: false,
        },
      ],
    },
    talks,
    faults: {},
    lookup: { state: "going" },
  };
  change(all);
  settle(all);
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
    if (fault) {
      const error = REFUSED[fault];
      // The door that records names its own fault (row ZL-6).
      const why = path.endsWith("/reply/record") && fault === 500 ? { why: error } : {};
      return route.fulfill({ status: fault, json: { error, ...why } });
    }
    if (path === "/inbox") return route.fulfill({ json: all.inbox });
    if (path.endsWith("/here")) return route.fulfill({ json: { others: all.others ?? [] } });
    if (path.endsWith("/reply"))
      return route.fulfill({ json: all.reply ?? ({ suggestion: null } satisfies ReplyAnswer) });
    if (path.endsWith("/reply/dismiss")) return route.fulfill({ json: { dismissed: true } });
    if (path.endsWith("/reply/record") && all.told) {
      // What was recorded, or refused, is suggested no more, unless the state says what is.
      if (all.after) all.reply = all.after;
      else delete all.reply;
      return all.told === "forbidden"
        ? route.fulfill({ status: 403, json: { error: "forbidden" } })
        : route.fulfill({ json: all.told });
    }
    if (path === "/find") return route.fulfill({ json: { taskId: "k" } });
    if (path === "/tasks/k") {
      const ended = all.lookup.state !== "going" && { at: ago(0) };
      return route.fulfill({ json: { ...all.lookup, ...ended } });
    }
    if (path === "/conversations/assignees") return route.fulfill({ json: { people: [PERSON_E] } });
    if (path.endsWith("/assignment")) {
      const given = Object.values(all.talks).find((t) => path.includes(`/${t.id}/`))!;
      const { to } = request.postDataJSON() as { to: string | null };
      Object.assign(given, {
        assignedTo: to,
        assignment: "a1",
        inCharge: to ? [{ ...PERSON_E, how: "assigned" }] : [],
      });
      const listed = all.inbox.conversations.find((row) => row.id === given.id);
      if (listed) listed.inCharge = given.inCharge;
      return route.fulfill({ json: { assignment: "a1" } });
    }
    if (path.endsWith("/contact")) return route.fulfill({ json: all.known ?? { saved: true } });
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
      const entry = went(owner.entries.at(-1)!.seq + 1, text, 0, { delivery: "sending" });
      owner.entries = [...owner.entries, entry];
      settle(all);
      return route.fulfill({ json: entry });
    }
    const marked = Object.values(all.talks).find((t) => path === `/conversations/${t.id}`);
    if (marked) {
      const { status, seenSeq } = request.postDataJSON() as {
        status: "open" | "done";
        seenSeq: number;
      };
      if (status === "done" && seqOf(marked.entries, (e) => e.kind === "in") > seenSeq)
        return route.fulfill({ status: 409, json: { error: "conflict" } });
      marked.status = status;
      settle(all);
      return route.fulfill({ json: { status } });
    }
    return route.fulfill({ status: 404, json: { error: "not-found" } });
  });
  return got;
}
