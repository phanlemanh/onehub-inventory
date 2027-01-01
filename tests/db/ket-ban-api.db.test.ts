// Row ZL-4 (so-co-zalo-va-ket-ban, evals E1, E4, E5, E7), migration 073: what the pages read of the owners on Zalo. Every row
// is built by the doors and the service, then read back, and the button the screen would offer is held against the door itself:
// the block and the database never disagree on who may be invited. The words of each answer: relation.test.ts.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";
import { person } from "./khach-world";

vi.mock("server-only", () => ({}));

import type { ContactList } from "@/modules/contacts";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { withCompany } from "@/modules/identity/with-company";
import { createPeopleHandlers } from "@/modules/messaging/people-http";
import { standing, type RelationView, type ZaloPeople } from "@/modules/messaging/relation";
import { readRelations, readZaloPeople } from "@/modules/messaging/relation-store";
import { sampleZaloPeople } from "@/modules/messaging/sample";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ABLE,
  accountOf,
  as,
  bring,
  type Company,
  connect,
  contact,
  conversationOf,
  DAY,
  disconnect,
  disown,
  HASH_2,
  inbox,
  inboxWorld,
  invite,
  look,
  lookUp,
  mergeContacts,
  message,
  nobody,
  one,
  phones,
  poll,
  readTask,
  recognise,
  rewrite,
  rows,
  saw,
  settle,
  unit,
} from "./hop-thu-world";

const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await inbox(`ket_ban_api_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  return w;
};
afterEach(async () => {
  vi.restoreAllMocks();
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const number = (n: number) => `09000${String(n).padStart(5, "0")}`;
/** An owner of a unit `keeper` keeps, whom nobody looked up. */
async function owner(w: World, n: number, keeper: Person = "LA") {
  const id = await contact(w, [number(n)]);
  await unit(w, keeper, id);
  return id;
}
const read = (w: World, ids?: string[], who: Person = "LA", company: Company = "A") =>
  as(w, who, (c) => readRelations(c, ids), company);
const viewOf = async (w: World, id: string, who: Person = "LA"): Promise<RelationView> => {
  const all = await read(w, [id], who);
  expect(Object.keys(all)).toEqual([id]);
  return all[id]!;
};
/** The invitation of one conversation was pressed, and ended, that many days ago. */
const ago = async (w: World, conversation: string, days: number) => {
  const sql = (table: string, columns: string[], where: string) =>
    w.db.owner.query(
      `update ${table} set ${columns.map((c) => `${c} = ${c} - make_interval(secs => $2)`).join(", ")} where ${where}`,
      [conversation, days * DAY],
    );
  await sql(
    "messaging_tasks",
    ["placed_at", "granted_at", "ended_at"],
    "id = (select invite_task from messaging_relations where conversation_id = $1)",
  );
  await sql("messaging_relations", ["invited_at", "found_at", "looked_at"], "conversation_id = $1");
};
const handlers = (w: World, who: Person) =>
  createPeopleHandlers({
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w.A },
      scope: "own" as const,
    }),
    withCompany,
  });
const door = (w: World, who: Person) => {
  const h = handlers(w, who);
  return async (contactId: string) => {
    const res = await h.relation(new Request("http://127.0.0.1/x"), contactId);
    return { status: res.status, body: (await res.json()) as unknown };
  };
};
/** One press behind the route, as the page sends it: the status, and what is answered. */
const pressed = async (
  w: World,
  who: Person,
  what: "invite" | "lookContact" | "lookNumber",
  body: object,
) => {
  const res = await handlers(w, who)[what](
    new Request("http://127.0.0.1/x", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestId: randomUUID(), ...body }),
    }),
  );
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
};
/** The button of the block and the door of invitations say the same of this owner. */
const agree = async (w: World, view: RelationView) => {
  const { offers } = standing(view);
  if (!view.conversationId) return expect(offers).not.toBe("invite");
  const placed = await invite(w, "LA", view.conversationId);
  expect(placed.why === undefined, JSON.stringify([view, placed])).toBe(offers === "invite");
};

type Said = ReturnType<typeof saw>["relation"];
const MARKS = ["no mark", "within 30 days", "unclear", "past 30 days"] as const;
type Mark = (typeof MARKS)[number];
/** The owner, their conversation and our invitation to them, then a lookup today that says `now`; null finds nobody. */
async function build(w: World, n: number, mark: Mark, before: Said, now: Said | null) {
  const user = `u${n}`;
  const id = await owner(w, n);
  await look(w, "LA", id, number(n), saw(user, before));
  const { id: conversation } = await conversationOf(w, user);
  if (mark !== "no mark") {
    const { taskId } = await invite(w, "LA", conversation);
    await settle(
      w,
      taskId,
      mark === "unclear"
        ? { outcome: "unclear" }
        : { outcome: "done", kind: "ask-friend", now: "asked" },
    );
  }
  await ago(w, conversation, mark === "past 30 days" ? 40 : 3);
  await look(w, "LA", id, number(n), now === null ? nobody : saw(user, now));
  return { id, conversation };
}

/** What the screen says and whether it lets one invite: `!` marks a button that invites. */
const TABLE: [now: Said | null, says: [string, string, string, string]][] = [
  ["none", ["none!", "asked", "none!", "none!"]],
  ["asked", ["pending", "asked", "asked", "asked"]],
  ["friend", ["friend", "friend", "friend", "friend"]],
  ["asked-us", ["asked-us!", "asked", "asked-us!", "asked-us!"]],
  ["unknown", ["unknown!", "asked", "still-unclear!", "unknown!"]],
  // Found before with «none», and nobody now. Past day 30 Zalo's last word was «asked», from our own invitation: it is too old.
  [null, ["none!", "asked", "still-unclear!", "unknown!"]],
];
const say = (view: RelationView) => {
  const { says, offers } = standing(view);
  return `${says}${offers === "invite" ? "!" : offers === "look" ? "?" : ""}`;
};

describe("dau cua tung chu nha", () => {
  it.each(TABLE)(
    "after a lookup that said %s: the four marks, and the door agrees",
    async (now, says) => {
      const w = await make(`o_${now ?? "khong_thay"}`.replace("-", "_"));
      const got: string[] = [];
      const views: RelationView[] = [];
      for (const [i, mark] of MARKS.entries()) {
        const { id, conversation } = await build(w, i + 1, mark, "none", now);
        const view = await viewOf(w, id);
        expect(view).toMatchObject({ known: "person", conversationId: conversation });
        views.push(view);
        got.push(say(view));
      }
      expect(got).toEqual(says);
      for (const view of views) await agree(w, view);
    },
  );

  it("friends before, and nobody now: still friends", async () => {
    const w = await make("ban_roi_khong_thay");
    const { id } = await build(w, 1, "no mark", "friend", null);
    const view = await viewOf(w, id);
    expect(view).toMatchObject({ relation: "friend", missed: true });
    await agree(w, view);
  });

  it("never looked up, nobody found, somebody else's person, a number changed", async () => {
    const w = await make("chua_co_nguoi");
    const never = await owner(w, 1);
    expect(await viewOf(w, never)).toEqual({
      known: "never",
      relation: "unknown",
      missed: false,
      talked: false,
    });
    const missing = await owner(w, 2);
    await look(w, "LA", missing, number(2), nobody);
    expect(await viewOf(w, missing)).toMatchObject({ known: "not-found" });

    const first = await owner(w, 3);
    await look(w, "LA", first, number(3), saw("u3", "none"));
    const second = await owner(w, 4);
    await look(w, "LA", second, number(4), saw("u3", "friend"));
    const taken = await viewOf(w, second);
    // Whose person it is stays with the server.
    expect(taken).toEqual({ known: "attached", relation: "friend", missed: false, talked: false });

    await phones(w, first, [number(5)]);
    const changed = await viewOf(w, first);
    expect(changed).toMatchObject({ known: "number-changed" });
    expect(changed.conversationId).toBeUndefined();
    for (const id of [never, missing, second, first]) await agree(w, await viewOf(w, id));
  });

  it("found by the inbox, before anybody asked Zalo of the friendship: may be invited", async () => {
    const w = await make("hop_thu_da_tim");
    const id = await owner(w, 1);
    await recognise(w, "LA", id, number(1), "u1");
    await poll(w, ABLE);
    const quiet = await viewOf(w, id);
    expect(quiet, "seen but no way on").toMatchObject({
      known: "person",
      relation: "unknown",
      talked: false,
    });
    await bring(w, await message(w, "u1", "Căn này còn không?"));
    expect(await viewOf(w, id)).toMatchObject({ talked: true });
    await agree(w, quiet);
  });
});

describe("moi loi toi mot tinh trang, mot cau tra loi", () => {
  // The browser opens one way to each state (tests/e2e/ket-ban-trang-thai.ts), on the sample company. The door answers
  // every other way with the very same body, and that is the body the sample gives the screens: only the ids and the
  // times are its own.
  const answered = async (w: World, id: string, who: Person) => {
    const { status, body } = await door(w, who)(id);
    expect(status).toBe(200);
    const { relation } = body as { relation: RelationView };
    return { ...relation, ...(relation.conversationId && { conversationId: "a talk" }) };
  };
  const onScreen = (state: string, talk?: string) => {
    const shown = sampleZaloPeople(state, ["x"])!.relations!["x"]!;
    return { ...shown, ...(talk && { conversationId: talk }) };
  };

  it("seen, and nobody knows whether they are a friend: found by the inbox, told by Zalo, the page closed", async () => {
    const w = await make("ba_loi_chua_ro");
    const byInbox = await owner(w, 1);
    await recognise(w, "LA", byInbox, number(1), "u1");

    const wrote = await owner(w, 2);
    await bring(w, await message(w, "u2", "Căn này còn không?"));
    await rows(
      w,
      `insert into messaging_tasks (company_id, channel_id, account, kind, zalo_user)
       select company_id, channel_id, account, 'read-profile', zalo_user from conversations
        where zalo_user = 'u2' and not exists (select from messaging_tasks where kind = 'read-profile')`,
    );
    const { id: profile } = await one<{ id: string }>(
      w,
      "select id from messaging_tasks where kind = 'read-profile'",
    );
    await settle(w, profile, { outcome: "done", kind: "read-profile", phone: number(2) });

    const closed = await owner(w, 3);
    await look(w, "LA", closed, number(3), saw("u3", "none"), { read: false });

    const quiet = onScreen("unknown", "a talk");
    expect(quiet).toMatchObject({ known: "person", relation: "unknown", talked: false });
    expect(await answered(w, byInbox, "LA"), "found by the inbox").toEqual(quiet);
    expect(await answered(w, closed, "LA"), "the page was closed").toEqual(quiet);
    // They wrote, so there is a talk: the one difference, and the same words on the two records.
    expect(await answered(w, wrote, "LA"), "told by Zalo").toEqual({ ...quiet, talked: true });
  });

  it("the person is somebody else's: three ways, one body, and not whose", async () => {
    const taken = onScreen("other-contact");
    for (const [n, [way, held, looked]] of (
      [
        ["the other contact never had the number", undefined, 2],
        ["the other contact went to a second number, the person to a third", 2, 3],
        ["the other contact took off this very number", 2, 1],
      ] as const
    ).entries()) {
      const w = await make(`ba_loi_cua_nguoi_khac_${n}`);
      const theirs = await owner(w, 1);
      await look(w, "LA", theirs, number(1), saw("u1", "none"));
      if (held) await phones(w, theirs, [number(held)]);
      const mine = await owner(w, looked, "X");
      await look(w, "X", mine, number(looked), saw("u1", "unknown"));
      expect(await answered(w, mine, "X"), way).toEqual(taken);
    }
  });
});

describe("gop dung nhu man khuyen", () => {
  // «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.»: whichever of the two is kept.
  it.each(["the one that reads it", "the other one"])("kept: %s", async (kept) => {
    const w = await make(kept === "the other one" ? "gop_giu_kia" : "gop_giu_nay");
    const holds = await owner(w, 1);
    await look(w, "LA", holds, number(1), saw("u1", "none"));
    const reads = await owner(w, 2);
    await look(w, "LA", reads, number(2), saw("u1", "asked-us"));
    expect(say(await viewOf(w, reads))).toBe("attached");
    const [from, into] = kept === "the other one" ? [reads, holds] : [holds, reads];
    await mergeContacts(w, from, into);
    const { id: conversation } = await conversationOf(w, "u1");
    const view = await viewOf(w, into);
    expect(view, "still asks to merge").toMatchObject({
      known: "person",
      conversationId: conversation,
    });
    // What Zalo said of the person who moved, not of whom the contact was looked up for.
    expect(say(view), "still asks to merge").toBe("none!");
    await agree(w, view);
  });
});

describe("loi moi", () => {
  it("on its way, then gone: who, when, and whose, for both who keep a unit of the owner", async () => {
    const w = await make("dang_di");
    const id = await owner(w, 1);
    await unit(w, "X", id);
    await look(w, "LA", id, number(1), saw("u1", "none"));
    const { id: conversation } = await conversationOf(w, "u1");
    const { taskId } = await invite(w, "LA", conversation);
    const mine = await viewOf(w, id);
    expect(mine.invitation).toMatchObject({ state: "going", mine: true, held: false });
    expect(say(mine)).toBe("going");

    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    const { name } = await one<{ name: string }>(
      w,
      "select name from company_members where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    // A member who was locked since is still the one who invited.
    await w.db.owner.query(
      "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
      [w.A, w.id.LA, w.id.CA],
    );
    const theirs = await viewOf(w, id, "X");
    expect(theirs.invitation).toEqual({
      state: "asked",
      at: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
      by: name,
      mine: false,
      held: true,
      lookedSince: false,
    });
  });

  it("one that did not go is none; one that made friends is friends", async () => {
    const w = await make("khong_di");
    const id = await owner(w, 1);
    await look(w, "LA", id, number(1), saw("u1", "none"));
    const { id: conversation } = await conversationOf(w, "u1");
    const refused = await invite(w, "LA", conversation);
    await settle(w, refused.taskId, { outcome: "not-done", why: "refused" });
    const again = await viewOf(w, id);
    expect(again.invitation).toBeUndefined();
    expect(say(again)).toBe("none!");
    const { taskId } = await invite(w, "LA", conversation);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "friend" });
    expect(say(await viewOf(w, id))).toBe("friend");
  });

  it("day 30 and day 31, not looked again: held, then «look»; the invitation stays in the answer", async () => {
    const w = await make("ba_muoi_ngay");
    const id = await owner(w, 1);
    await look(w, "LA", id, number(1), saw("u1", "none"));
    const { id: conversation } = await conversationOf(w, "u1");
    const { taskId } = await invite(w, "LA", conversation);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    await ago(w, conversation, 30);
    const last = await viewOf(w, id);
    expect([say(last), last.invitation?.held]).toEqual(["asked", true]);
    await ago(w, conversation, 1);
    const past = await viewOf(w, id);
    expect([say(past), past.invitation]).toMatchObject(["asked?", { state: "asked", held: false }]);
    await agree(w, past);
  });

  it("unclear, not looked since: look first, and the door says so too", async () => {
    const w = await make("chua_ro");
    const id = await owner(w, 1);
    await look(w, "LA", id, number(1), saw("u1", "none"));
    const { id: conversation } = await conversationOf(w, "u1");
    const { taskId } = await invite(w, "LA", conversation);
    await settle(w, taskId, { outcome: "unclear" });
    const view = await viewOf(w, id);
    expect(say(view)).toBe("unclear?");
    await agree(w, view);
  });

  it("two people behind one owner: the one with an invitation in force, else the one looked at last", async () => {
    const w = await make("hai_nguoi");
    const id = await contact(w, [number(1), number(2)]);
    await unit(w, "LA", id);
    await look(w, "LA", id, number(1), saw("u1", "none"));
    await look(w, "LA", id, number(2), saw("u2", "asked-us"));
    const one_ = (await conversationOf(w, "u1")).id;
    const two = (await conversationOf(w, "u2")).id;
    expect(await viewOf(w, id)).toMatchObject({ conversationId: two, relation: "asked-us" });
    const { taskId } = await invite(w, "LA", one_);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    await look(w, "LA", id, number(2), saw("u2", "asked-us"));
    const held = await viewOf(w, id);
    expect(held).toMatchObject({ conversationId: one_, invitation: { held: true } });
    await agree(w, held);
  });
});

describe("qua cua that", () => {
  const greeting = "Chào chị, em xin kết bạn ạ.";
  /** Refused by this rule and no other. */
  const no = (why: string) => ({ status: 409, body: { error: "conflict", why } });
  const allInvitations = (w: World) =>
    rows(w, "select 1 from messaging_tasks where kind = 'ask-friend'");

  it.each([29, 30])("day %i after the invitation: refused, looked up again or not", async (day) => {
    const w = await make(`cua_ngay_${day}`);
    const { id, conversation } = await build(w, 1, "no mark", "none", "none");
    const first = await pressed(w, "LA", "invite", { conversationId: conversation, greeting });
    expect(first.status).toBe(200);
    await settle(w, String(first.body["taskId"]), {
      ...{ outcome: "done", kind: "ask-friend", now: "asked" },
    });
    await ago(w, conversation, day);
    const press = () => pressed(w, "LA", "invite", { conversationId: conversation, greeting });
    const early = await press();
    expect(early, `day ${day}`).toEqual(no("asked"));
    await look(w, "LA", id, number(1), saw("u1", "none"));
    expect(await press(), `day ${day}, looked up again`).toEqual(early);
    expect(await allInvitations(w), "two invitations").toHaveLength(1);
  });

  it.each<[Said, boolean]>([
    ["none", true],
    ["asked", false],
  ])("day 31: refused until looked up again, and then Zalo says «%s»", async (says, may) => {
    const w = await make(`cua_ngay_31_${says}`);
    const { id, conversation } = await build(w, 1, "no mark", "none", "none");
    const press = () => pressed(w, "LA", "invite", { conversationId: conversation, greeting });
    await settle(w, String((await press()).body["taskId"]), {
      ...{ outcome: "done", kind: "ask-friend", now: "asked" },
    });
    await ago(w, conversation, 31);
    expect(await press(), "not looked up again").toEqual(no("look-first"));
    await look(w, "LA", id, number(1), saw("u1", says));
    const answer = await press();
    if (may) expect(answer.status).toBe(200);
    else expect(answer).toEqual(no("asked"));
    expect(await allInvitations(w)).toHaveLength(may ? 2 : 1);
  });

  it("nothing written, blanks, 151 letters: refused, and nothing is placed", async () => {
    const w = await make("cua_loi_chao");
    const { conversation } = await build(w, 1, "no mark", "none", "none");
    for (const text of ["", "   ", "a".repeat(151)]) {
      const { status } = await pressed(w, "LA", "invite", {
        ...{ conversationId: conversation, greeting: text },
      });
      expect(status, `«${text.slice(0, 4)}»`).toBe(400);
    }
    expect(await allInvitations(w)).toEqual([]);
  });

  it("the same press twice is one invitation; the 21st of the day is refused", async () => {
    const w = await make("cua_lan_21");
    const { conversation } = await build(w, 1, "no mark", "none", "none");
    const other = await build(w, 2, "no mark", "none", "none");
    const body = { requestId: randomUUID(), conversationId: conversation, greeting };
    const [a, b] = await Promise.all([1, 2].map(() => pressed(w, "LA", "invite", body)));
    expect(b).toEqual(a);
    expect(a!.status).toBe(200);
    expect(await allInvitations(w), "two invitations").toHaveLength(1);
    await w.db.owner.query(
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
       select $1, c.id, 'x', 'ask-friend', $2, gen_random_uuid(), 'done', now()
         from messaging_channels c, generate_series(1, 19) where c.company_id = $1`,
      [w.A, w.id.X],
    );
    const over = await pressed(w, "LA", "invite", {
      ...{ conversationId: other.conversation, greeting },
    });
    expect(over, "21st invitation placed").toEqual(no("day-full"));
    expect(await allInvitations(w), "21st invitation placed").toHaveLength(20);
  });

  it("a brokerage that never connected: the three doors refuse, and no task is written", async () => {
    const w = await inboxWorld("ket_ban_api_chua_tung_noi");
    worlds.push(w);
    const id = await contact(w, [number(1)]);
    const listingId = await unit(w, "LA", id);
    for (const [what, body] of [
      ["lookContact", { contactId: id }],
      ["lookNumber", { listingId, phone: number(2) }],
      ["invite", { conversationId: randomUUID(), greeting }],
    ] as const) {
      const answer = await pressed(w, "LA", what, body);
      expect(answer, what).toEqual(no("not-connected"));
    }
    expect(await rows(w, "select 1 from messaging_tasks")).toEqual([]);
  });

  it("not an owner of a unit one keeps — a buyer, a contact who owns nothing, a former owner, a colleague's: refused, and nothing of Zalo is answered", async () => {
    const w = await make("cua_bon_loai");
    const buyer = await contact(w, [number(1)]);
    const nobodys = await contact(w, [number(2)]);
    const former = await contact(w, [number(3)]);
    await unit(w, "LA", former);
    await look(w, "LA", former, number(3), saw("u3", "none"));
    const { id: was } = await conversationOf(w, "u3");
    await disown(w, former);
    const theirs = await owner(w, 4, "X");
    await look(w, "X", theirs, number(4), saw("u4", "none"));
    const { id: talk } = await conversationOf(w, "u4");
    const before = (await rows(w, "select 1 from messaging_tasks")).length;
    for (const contactId of [buyer, nobodys, former, theirs]) {
      expect(await pressed(w, "LA", "lookContact", { contactId })).toEqual({
        ...{ status: 403, body: { error: "forbidden" } },
      });
      expect(await door(w, "LA")(contactId)).toEqual({
        ...{ status: 403, body: { error: "forbidden" } },
      });
    }
    for (const conversationId of [was, talk])
      expect(await pressed(w, "LA", "invite", { conversationId, greeting })).toEqual({
        ...{ status: 403, body: { error: "forbidden" } },
      });
    expect(await rows(w, "select 1 from messaging_tasks")).toHaveLength(before);
  });
});

describe("ai doc duoc gi", () => {
  it("a list names a colleague's owner, a buyer and another company's: only one's own are answered", async () => {
    const w = await make("chi_cua_minh");
    const mine = await owner(w, 1);
    const theirs = await owner(w, 2, "X");
    const buyer = await contact(w, [number(3)]);
    const elsewhere = await contact(w, [number(4)], "B");
    expect(Object.keys(await read(w, [mine, theirs, buyer, elsewhere, randomUUID()]))).toEqual([
      mine,
    ]);
    // Without a list: every owner of the units one keeps, once each however many units.
    await unit(w, "LA", mine);
    expect(Object.keys(await read(w))).toEqual([mine]);
    expect(Object.keys(await read(w, undefined, "X"))).toEqual([theirs]);
    expect(await read(w, [])).toEqual({});
    expect(await read(w, [mine], "CA")).toEqual({});
    // A team lead looks owners up for the whole brokerage (row ZL-3; the rest is in giao-quyen-tim-moi.db.test.ts).
    expect(Object.keys(await read(w, [mine, theirs, elsewhere], "TL")).sort()).toEqual(
      [mine, theirs].sort(),
    );
  });

  it("the door: one's own owner, and 403 for everybody else", async () => {
    const w = await make("cua");
    const mine = await owner(w, 1);
    const theirs = await owner(w, 2, "X");
    const ask = door(w, "LA");
    expect(await ask(mine)).toMatchObject({
      status: 200,
      body: { offer: { state: "connected", inviteRoom: true }, relation: { known: "never" } },
    });
    for (const id of [theirs, randomUUID()])
      expect(await ask(id)).toEqual({ status: 403, body: { error: "forbidden" } });
  });

  it.each([
    [
      "of an account that is not connected now",
      "update conversations set account = 'tai-khoan-cu'",
    ],
    ["of a number the owner no longer has", "update conversations set phone_changed_at = now()"],
  ])("a lookup never names a conversation %s", async (_, change) => {
    const w = await make("tim_ra_cuoc");
    const id = await owner(w, 1);
    const task = await look(w, "LA", id, number(1), saw("u1", "none"));
    const found = async () => {
      const res = await handlers(w, "LA").result(new Request("http://127.0.0.1/x"), task);
      return (await res.json()) as { state: string; conversationId?: string };
    };
    const { id: conversation } = await conversationOf(w, "u1");
    expect(await found()).toMatchObject({ state: "found", conversationId: conversation });
    await w.db.owner.query(change);
    expect((await found()).conversationId, "named a conversation of before").toBeUndefined();
  });

  it("disconnected: nothing to read; another account of the brokerage: nobody was looked up on it", async () => {
    const w = await make("doi_tai_khoan");
    const id = await owner(w, 1);
    await look(w, "LA", id, number(1), saw("u1", "friend"));
    const missing = await owner(w, 2);
    await look(w, "LA", missing, number(2), nobody);
    await disconnect(w);
    expect(await read(w, [id])).toEqual({});
    expect(
      await as(w, "LA", (c) => readZaloPeople(c)),
      "zalo shown while not connected",
    ).toBeNull();
    expect(await door(w, "LA")(id)).toMatchObject({
      status: 200,
      body: { offer: null, relation: { known: "never", relation: "unknown" } },
    });
    await connect(w, HASH_2);
    await poll(w, { accounts: [await accountOf(w, HASH_2)] });
    const now = await read(w);
    expect(Object.values(now).map((v) => v.known)).toEqual(["never", "never"]);
    expect(Object.keys(now).sort()).toEqual([id, missing].sort());
    // The first account again: what was known on it is back, for the one found and for the one nobody found.
    await disconnect(w);
    await connect(w);
    await poll(w, { ...ABLE, accounts: [await accountOf(w)] });
    expect(await viewOf(w, id), "not back with the old account").toMatchObject({
      ...{ known: "person", relation: "friend" },
    });
    expect(await viewOf(w, missing), "not back with the old account").toMatchObject({
      known: "not-found",
    });
    // Nobody was found by the number the owner had: with another number, nobody has looked yet.
    await phones(w, missing, [number(9)]);
    expect(await viewOf(w, missing)).toMatchObject({ known: "never" });
  });
});

/**
 * Both services are played by this test, on Postgres: what is held here is what the product keeps and answers for each of the
 * two. That the real service keeps two accounts apart is a test of row ZL-1.
 */
describe("hai san cung mot so", () => {
  /** What a press in B comes to: its own channel, its own service, the same person on the same network. */
  async function inB(w: World) {
    const settleB = async (taskId: string, result: object) => {
      const can = [...ABLE.can];
      const { granted } = await poll(w, { can, claims: [taskId] }, "B");
      expect(granted?.map((g) => g.taskId)).toEqual([taskId]);
      const results = [{ taskId, ...result } as never];
      expect((await poll(w, { can, results }, "B")).settled).toContain(taskId);
    };
    await poll(w, { can: [...ABLE.can] }, "B");
    return settleB;
  }

  it("A looked up and invited the owner both brokerages know: B reads nothing of it, finds and invites the same person", async () => {
    const w = await make("hai_san");
    await connect(w, "tai-khoan-b", "B");
    // Whoever connected it is a list agent from here on.
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const settleB = await inB(w);
    const [ours, theirs] = [await owner(w, 1), await contact(w, [number(1)], "B")];
    await unit(w, "Y", theirs, "B");
    const talkOf = async (company: Company) =>
      (
        await one<{ id: string }>(
          w,
          "select id from conversations where company_id = $1 and zalo_user = 'u1'",
          [w[company]],
        )
      ).id;

    await look(w, "LA", ours, number(1), saw("u1", "none"));
    const first = await invite(w, "LA", await talkOf("A"));
    await settle(w, first.taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    const before = await viewOf(w, ours);
    expect(before.invitation).toMatchObject({ state: "asked", mine: true, held: true });

    // A page of B before anybody of B pressed: an owner nobody looked up, no mark, no task.
    expect(await read(w, undefined, "Y", "B"), "B reads what A did").toEqual({
      [theirs]: { known: "never", relation: "unknown", missed: false, talked: false },
    });
    expect(await readTask(w, "Y", first.taskId, "B")).toBeNull();

    const looked = await lookUp(w, "Y", number(1), { contactId: theirs, card: true }, "B");
    await settleB(looked.taskId, saw("u1", "none"));
    expect(await readTask(w, "Y", looked.taskId, "B")).toMatchObject({
      result: { found: true, user: "u1" },
    });
    const second = await invite(w, "Y", await talkOf("B"), {}, "B");
    expect(second, "the invitation of A holds B back").toEqual({ taskId: expect.any(String) });
    await settleB(second.taskId, { outcome: "done", kind: "ask-friend", now: "asked" });

    const now = (await read(w, [theirs], "Y", "B"))[theirs]!;
    expect(now.invitation).toMatchObject({ state: "asked", mine: true, held: true });
    expect(standing(now)).toMatchObject({ says: "asked", column: "asked" });
    // And A is as it was: its own mark, by its own agent, once.
    expect(await viewOf(w, ours)).toEqual(before);
    expect(
      await rows(w, "select company_id, invited_by from messaging_relations order by invited_at"),
    ).toEqual([
      { company_id: w.A, invited_by: w.id.LA },
      { company_id: w.B, invited_by: w.id.Y },
    ]);
  });
});

describe("doc hong", () => {
  const broken = (body: string) => {
    const at = body.search(/\bbegin\b/i);
    return `${body.slice(0, at)}begin raise exception 'broken' using errcode = 'XX001';${body.slice(at + 5)}`;
  };

  it("sixty owners are one statement, whatever is known of them", async () => {
    const w = await make("sau_muoi");
    /** What a page asks the database; the rest opens and closes the savepoints. */
    const page = () =>
      as(w, "LA", async (c) => {
        const asked = vi.spyOn(c, "query");
        const { relations } = (await readZaloPeople(c))!;
        const all = asked.mock.calls.map(([sql]) => String(sql));
        // The pool may lend this connection to the next page, which must count its own alone.
        asked.mockRestore();
        return {
          owners: Object.keys(relations!).length,
          reads: all.filter((sql) => !sql.includes("savepoint")),
        };
      });
    const known = async (n: number) => {
      await look(w, "LA", await owner(w, n), number(n), saw(`u${n}`, "none"));
      await invite(w, "LA", (await conversationOf(w, `u${n}`)).id);
    };
    await known(1);
    const one = await page();
    // Three of the sixty were looked up and invited: a read for each of those is seen as well as one for each row.
    for (let n = 2; n <= 60; n += 1) await (n <= 3 ? known(n) : owner(w, n));
    const sixty = await page();
    expect([one.owners, sixty.owners]).toEqual([1, 60]);
    expect(
      sixty.reads.filter((sql) => sql.includes("messaging_relations")),
      "one read per row",
    ).toHaveLength(1);
    expect(sixty.reads, "a statement more for every owner").toHaveLength(one.reads.length);
    // The connection, whether the person has to do with buyers (row ZL-8a), the name of the brokerage, and the owners with the
    // conversation a record opens for each (row ZL-5).
    expect(sixty.reads).toHaveLength(4);
  });

  it("the relations cannot be read, then not even the connection: the page's transaction goes on", async () => {
    const w = await make("doc_hong");
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const id = await owner(w, 1);
    await look(w, "LA", id, number(1), saw("u1", "none"));
    await invite(w, "LA", (await conversationOf(w, "u1")).id);
    const page = () =>
      as(w, "LA", async (c): Promise<[ZaloPeople | null, number]> => {
        const people = await readZaloPeople(c);
        const { rows: after } = await c.query("select 1 from listings");
        return [people, after.length];
      }).catch((err: unknown) => `contacts closed by a zalo failure: ${String(err)}`);
    await rewrite(w, "app.messaging_read_task", broken);
    expect(await page()).toMatchObject([{ offer: { state: "connected" }, relations: null }, 1]);
    await rewrite(w, "app.messaging_state", broken);
    expect(await page()).toEqual([null, 1]);
    // A code, and nothing of whom it was about.
    expect(said.mock.calls.map((call) => call.at(-1))).toEqual(["XX001", "XX001"]);
  });
});

describe("beside the contacts", () => {
  /** GET /contacts as its route calls it, for a person with this scope. */
  const list = async (w: World, who: Person, scope: "own" | "company") => {
    const door = { pool: w.pool, ctx: { userId: w.id[who], companyId: w.A }, scope };
    const answer = await createContactsHandlers({
      withCompany,
      door: () => Promise.resolve(door as never),
    }).list(new Request("http://x/api/v1/contacts"), readZaloPeople);
    return (await answer.json()) as ContactList & { beside: ZaloPeople | null };
  };

  it("the list carries one's own owners and nobody else's; a team lead has everybody", async () => {
    const w = await make("canh_danh_sach");
    const mine = await owner(w, 11);
    const theirs = await owner(w, 12, "X");
    const got = await list(w, "LA", "own");
    expect(got.contacts.map((c) => c.id)).toEqual(expect.arrayContaining([mine]));
    expect(Object.keys(got.beside!.relations!)).toEqual([mine]);
    expect(Object.keys((await list(w, "X", "own")).beside!.relations!)).toEqual([theirs]);
    // Row ZL-3 (AC-2): a team lead has the owners of every unit. Row ZL-8a: and every buyer, who is told apart; a list agent has none.
    const buyer = await person(w, ["Buyer"]);
    const lead = await list(w, "TL", "company");
    expect(lead.contacts.map((c) => c.id).sort()).toEqual([mine, theirs, buyer].sort());
    expect(Object.keys(lead.beside!.relations!).sort()).toEqual([mine, theirs, buyer].sort());
    expect(
      Object.entries(lead.beside!.relations!).flatMap(([id, seen]) => (seen.buyer ? [id] : [])),
    ).toEqual([buyer]);
    expect(Object.keys((await list(w, "LA", "own")).beside!.relations!)).toEqual([mine]);
    expect((await list(w, "CA", "company")).beside, "the company admin").toBeNull();
  });
});
