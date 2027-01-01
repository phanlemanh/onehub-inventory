// Row ZL-3 (hop-thu-giao-va-quyen, E10): what the doors of the inbox answer. Numbers of every kind stand in the book, and no door gives a
// whole one, not even to the team lead who may read them in Contacts. A merge loses no message, and the later assignment holds.
import { randomUUID } from "node:crypto";
import { format } from "node:util";

import { afterEach, describe, expect, it, vi } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, photoForm, type Said } from "./giao-cua-world";
import { find, owner, reaches } from "./giao-goi-world";
import { age, assign, DAY, doors, invite, stranger } from "./giao-world";
import {
  bring,
  carryOut,
  contact,
  inbox,
  mergeContacts,
  message,
  nobody,
  one,
  poll,
  rows,
  talk as talkOf,
} from "./hop-thu-world";
import { mayGo } from "./the-can-anh-world";
import { photo } from "./the-can-anh-cua-world";

vi.mock("server-only", () => ({}));

const [OWN, SECOND, THEIRS, TYPED] = ["0900000061", "0900000062", "0900000063", "0900000064"];
const KEPT = "0900000065";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`cua_dap_${suffix}`);
  worlds.push(w);
  return w;
}

describe("cua tra loi", () => {
  it("no door gives a whole number, to a team lead or to whoever has the conversation", async () => {
    const w = await make("so");
    const kept = await talkOf(w, "z", KEPT);
    const F = await invite(w, "F", "ListAgent");
    const { A, listing } = await owner(w, OWN!, SECOND!);
    const talk = await stranger(w, "x");
    const other = await stranger(w, "y");
    await assign(w, talk, F);
    await assign(w, other, F);
    const line = await photo(w, "x");
    const secrets = [OWN, SECOND, THEIRS, TYPED, KEPT].map((n) => n!.slice(1));
    const givesNone = (who: Person, said: Said[]) => {
      for (const [door, , text] of said) {
        const bare = text.replace(/[\s.\u00a0]/g, "");
        for (const secret of secrets)
          expect(bare, `${door} gave ${who} a whole number`).not.toContain(secret);
      }
    };
    // Row ZL-7: who keeps a unit of the one they write with. For them the card and the photo are not refused: a real card is read.
    await mayGo(w, kept.listing, "CĂN 05");
    const ownLine = await photo(w, "z");
    const heard: Said[] = [];
    const keeper = openDoors(w, "LA", heard, { tableAsks: true });
    await keeper.call(
      "inbox.card",
      kept.conversation,
      undefined,
      "",
      kept.listing,
      PUBLIC_UNIT_WORDS,
    );
    await keeper.call("photos.picture", ownLine, undefined, "", "small");
    await keeper.call("photos.add", ownLine, photoForm(kept.listing));
    await keeper.call("inbox.read", kept.conversation);
    await keeper.call("inbox.open", kept.owner);
    expect(
      heard.map(([door, status]) => [door, status]),
      JSON.stringify(heard),
    ).toEqual(
      ["inbox.card", "photos.picture", "photos.add", "inbox.read", "inbox.open"].map((door) => [
        door,
        200,
      ]),
    );
    givesNone("LA", heard);
    for (const who of ["TL", F] as Person[]) {
      const said: Said[] = [];
      const { names, call } = openDoors(w, who, said, { tableAsks: true });
      const id = () => ({ requestId: randomUUID() });
      await poll(w);
      await call("assign.assignees");
      const { assignment } = await one<{ assignment: string }>(
        w,
        "select assignment from conversations where id = $1",
        [other],
      );
      await call("assign.assign", other, { ...id(), to: w.id[F], seen: assignment });
      await call("assign.here", talk, {});
      await call("inbox.card", talk, undefined, "", listing, PUBLIC_UNIT_WORDS);
      await call("photos.picture", line, undefined, "", "small");
      await call("photos.add", line, photoForm(listing));
      await call("photos.ofContact", A);
      // Saved with one number, corrected to the owner's.
      await call("sender.save", other, {
        ...id(),
        name: "[Tên] Người lạ",
        phone: THEIRS,
        contactType: "Seller",
      });
      await call("sender.save", talk, {
        ...id(),
        name: "[Tên] Người lạ",
        phone: SECOND,
        contactType: "Seller",
      });
      await call("sender.correct", talk, { phone: OWN });
      await call("inbox.note", talk, { ...id(), text: "ghi chú" });
      await call("inbox.send", talk, { ...id(), text: "chào anh chị" });
      await call("inbox.mark", talk, { status: "open", seenSeq: 0 });
      // Row ZL-8a: placing a line on a side.
      const { id: heardLine } = await one<{ id: string }>(
        w,
        "select id from conversation_entries where conversation_id = $1 and kind = 'in' limit 1",
        [talk],
      );
      await call("inbox.tag", talk, { side: "list" }, "", heardLine);
      for (const [door, body] of [
        ["people.lookContact", { contactId: A }],
        ["people.lookNumber", { listingId: listing, phone: TYPED }],
        ["inbox.find", { conversationId: talk }],
      ] as const) {
        const { taskId } = (await call(door, undefined, { ...id(), ...body })) as {
          taskId?: string;
        };
        await call("people.result", taskId ?? randomUUID());
        await call("inbox.task", taskId ?? randomUUID());
        // Whoever may not look up has nothing to tie either, and is told so.
        if (!taskId) {
          await call("people.tie", randomUUID(), { contactId: A });
          continue;
        }
        await poll(w);
        await carryOut(w, taskId, nobody);
        await call("people.result", taskId);
        await call("inbox.task", taskId);
        await call("people.tie", taskId, { contactId: A });
      }
      await call("people.relation", A);
      await call("people.invite", undefined, {
        ...id(),
        conversationId: talk,
        greeting: "Chào anh chị",
      });
      await find(w, A, OWN!, null);
      await find(w, A, SECOND!, null);
      const card = await call("unlock.card", talk);
      await call("unlock.confirm", talk, { ...id(), number: card["number"] ?? randomUUID() });
      await call("inbox.list");
      await call("inbox.open", A);
      await call("inbox.read", talk);
      await call("inbox.read", other);
      await call("ask.list");
      await call("ask.open", listing);
      await call("ask.send", listing, {
        ...{ ...id(), contactId: A, conversationId: talk },
        text: "Căn này còn bán không ạ?",
      });
      await call("ask.tasks");
      await call("ask.talks", undefined, undefined, `?contact=${A}`);
      // Row ZL-6.
      await call("reply.reading");
      await call("reply.open", talk, { about: null });
      const suggestionId = randomUUID();
      await call("reply.dismiss", talk, { suggestionId });
      await call("reply.record", talk, {
        ...{ ...id(), suggestionId, listingId: listing, version: 1 },
        ...{ as: "offered", outcome: "PriceKept", price: null },
      });
      await call("reply.setReading", undefined, { on: false });
      // Row ZL-8.
      await call("units.buyers", undefined, { words: "" });
      await call("units.buyers", undefined, { contactId: A });
      const units = { listingIds: [listing], words: "chào", digest: "0".repeat(64) };
      await call("units.send", talk, { ...id(), ...units }, "", PUBLIC_UNIT_WORDS);
      await call("units.sent");
      await call("units.one", heardLine);

      expect([...new Set(said.map(([door]) => door))].sort(), "a door nobody asked").toEqual(
        [...names].sort(),
      );
      expect(said.filter(([, status]) => status >= 500)).toEqual([]);
      const answered = new Set(said.flatMap(([door, status]) => (status === 200 ? [door] : [])));
      // Whoever does not lead the team is refused at the two doors of the call; the rest answers with something in it.
      if (who === "TL")
        for (const door of [
          "unlock.card",
          "unlock.confirm",
          "inbox.list",
          "inbox.read",
          "photos.picture",
          "photos.ofContact",
        ])
          expect(answered, `${door} said nothing: ${JSON.stringify(said)}`).toContain(door);
      givesNone(who, said);
    }
  });
});

describe("nhat ky cua cua", () => {
  it("a door that fails writes a code and nothing of what was typed, nor who was given it", async () => {
    const w = await make("nhat_ky");
    const F = await invite(w, "F", "ListAgent");
    const talk = await stranger(w, "x", "chuoi-tin-cua-ho");
    // Postgres repeats the whole line in what it raises: the worst a door can be handed.
    await w.db.owner.query(`
      create function app.do_nhat_ky() returns trigger language plpgsql as $f$
        begin raise exception 'chuoi-loi %', to_jsonb(new)::text; end $f$;
      create trigger do_nhat_ky before insert on conversation_entries for each row execute function app.do_nhat_ky();
      create trigger do_nhat_ky before insert on contacts for each row execute function app.do_nhat_ky();`);
    await poll(w);
    const log: string[] = [];
    const spies = (["log", "info", "warn", "error"] as const).map((how) =>
      vi.spyOn(console, how).mockImplementation((...args) => void log.push(format(...args))),
    );
    const said: Said[] = [];
    try {
      const { call } = openDoors(w, "TL", said, { tableAsks: true });
      const id = () => ({ requestId: randomUUID() });
      await call("inbox.note", talk, { ...id(), text: "chuoi-ghi-chu" });
      await call("inbox.send", talk, { ...id(), text: "chuoi-tra-loi" });
      await call("assign.assign", talk, { ...id(), to: w.id[F], seen: null });
      const saved = { name: "[Tên] chuoi-ten", phone: TYPED, contactType: "Seller" };
      await call("sender.save", talk, { ...id(), ...saved });
    } finally {
      for (const spy of spies) spy.mockRestore();
    }
    expect(
      said.map(([door, status]) => [door, status]),
      "a door did not fail, so its log says nothing",
    ).toEqual(["inbox.note", "inbox.send", "assign.assign", "sender.save"].map((d) => [d, 500]));
    expect(log, "a failure nobody is told of").toHaveLength(4);
    for (const secret of [/chuoi-/, /\[Tên\]/, new RegExp(TYPED!.slice(1)), new RegExp(w.id[F]!)])
      expect(log.join("\n"), `${secret.source} in the log`).not.toMatch(secret);
    for (const [door, , text] of said)
      expect(text, `${door} answers with what failed`).not.toMatch(/chuoi-/);
  });
});

describe("gop hai lien he", () => {
  it.each(["the first is kept", "the second is kept"])(
    "%s: every message is still there, and the later assignment holds for both",
    async (kept) => {
      const w = await make(kept.includes("first") ? "gop_dau" : "gop_sau");
      const F = await invite(w, "F", "ListAgent");
      const K = await invite(w, "K", "ListAgent");
      const { A } = await owner(w, OWN!);
      const B = await contact(w, [THEIRS!]);
      for (const user of ["a", "b"])
        for (const n of [1, 2, 3]) await bring(w, await message(w, user, `tin ${user}${n}`));
      await find(w, A, OWN!, "a");
      await find(w, B, THEIRS!, "b");
      const talkOf = async (user: string) =>
        (await one<{ id: string }>(w, "select id from conversations where zalo_user = $1", [user]))
          .id;
      await assign(w, await talkOf("a"), F);
      await age(w, DAY);
      await assign(w, await talkOf("b"), K);
      const { call } = openDoors(w, "TL", [], { tableAsks: true });
      for (const user of ["a", "b"]) {
        expect(
          await reaches(w, "TL", await talkOf(user)),
          "an owner who is found is answered",
        ).toBe(1);
        await call("inbox.note", await talkOf(user), { requestId: randomUUID(), text: "ghi chú" });
      }
      const refs = () =>
        rows<{ user: string; kind: string; ref: string | null }>(
          w,
          `select v.zalo_user as "user", e.kind, e.id, e.message_ref as ref, e.text from conversation_entries e
             join conversations v on v.id = e.conversation_id order by v.zalo_user, e.seq`,
        );
      const before = await refs();
      const count = (kind: string) => before.filter((line) => line.kind === kind).length;
      expect(["in", "out", "note", "assign"].map(count)).toEqual([6, 2, 2, 2]);
      if (kept === "the first is kept") await doors(w).merge(B, A);
      else await mergeContacts(w, A, B);
      const after = await refs();
      const isLine = ({ kind }: { kind: string }) => kind === "assign";
      expect(
        after.filter((line) => !isLine(line)),
        "a merge lost a message",
      ).toEqual(before.filter((line) => !isLine(line)));
      // The one whose turn did not win is told in a line of its own, and the lines before it stay.
      expect(after.filter(isLine)).toEqual(expect.arrayContaining(before.filter(isLine)));
      expect(after.filter(isLine)).toHaveLength(3);
      const now = await rows(
        w,
        "select contact_id as contact, assigned_to as to from conversations order by zalo_user",
      );
      const into = kept === "the first is kept" ? A : B;
      expect(now, "the later assignment does not hold").toEqual([
        { contact: into, to: w.id[K] },
        { contact: into, to: w.id[K] },
      ]);
    },
  );
});
