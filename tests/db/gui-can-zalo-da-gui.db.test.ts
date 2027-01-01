// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E7): what «Đã gửi» shows is the messages themselves. The table of who reads which row was
// written before the code, for K, K2 and T, after each thing that happens to a buyer; the other doors of the row answer by it too.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sendDoors, WORDS } from "./gui-can-zalo-doors";
import { buyerInTouch, dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import {
  ABLE,
  as,
  bring,
  disown,
  eraseContact,
  message,
  one,
  own,
  pass,
  poll,
  rows,
  settle,
} from "./hop-thu-world";
import { PERSON, zaloOf } from "./khach-world";

import { readConversation } from "@/modules/messaging/conversation-store";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let d: ReturnType<typeof sendDoors>;
/** The second buyer of K, whose message Zalo refuses. */
let m2: { contact: string; conversation: string };
/** Each message by its name in the table. */
const sent: Record<string, string> = {};
/** What the service was given to send. */
const given: Record<string, string> = {};
/** When the buyer wrote, as the inbox tells it. */
const wrote: Record<string, string> = {};

const later = (seconds: number) => pass(w, seconds);
async function send(
  name: string,
  who: "K" | "K2",
  conversation: string,
  units: readonly string[],
  result: Parameters<typeof settle>[2] = {
    ...{ outcome: "done", kind: "send-text", messageRef: `tin-gui-${name}` },
  },
): Promise<void> {
  await later(120);
  await poll(w, ABLE);
  const { status, body } = await d.press(who, conversation, units);
  expect([name, status]).toEqual([name, 200]);
  const { offers } = await poll(w, ABLE);
  const offer = (offers ?? []).find((of) => of.taskId === body.taskId) as { text?: string };
  given[name] = offer.text!;
  await settle(w, body.taskId!, result);
  sent[name] = body.entryId!;
}
async function hear(name: string, from: string, agoMs = 0): Promise<void> {
  await bring(w, await message(w, from, name, { agoMs }));
}
const readTimes = async () => {
  for (const { text, at } of await rows<{ text: string; at: Date }>(
    w,
    "select text, wrote_at as at from conversation_entries where kind = 'in' and text like 'tra-loi%'",
  ))
    wrote[text] = at.toISOString();
};

beforeAll(async () => {
  w = await sendWorld("da_gui");
  d = sendDoors(w);
  m2 = await buyerInTouch(w, "zalo-M2");

  const u = w.ready;
  await send("m-ba-can", "K", w.conversations.M, [u[2]!, u[0]!, u[1]!]);
  await later(600);
  // Written a minute before the message and brought after it: no answer to it. (The service drops what is older than the connection.)
  await hear("tra-loi-muon", zaloOf("M"), 660_000);
  await hear("tra-loi-m-1", zaloOf("M"));
  await later(60);
  await hear("tra-loi-m-2", zaloOf("M"));
  await send("m2-bi-tu-choi", "K", m2.conversation, [u[3]!], {
    outcome: "not-done",
    why: "refused",
  });
  await later(30);
  await hear("tra-loi-m2", "zalo-M2");
  await send("q-truoc", "K2", w.conversations.Q, [u[4]!, u[5]!]);
  await send("q-sau", "K2", w.conversations.Q, [u[6]!]);
  await later(30);
  await hear("tra-loi-q", zaloOf("Q"));
  // An ordinary message is no sending, and neither is a link of row 16.
  await rows(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id, message_ref)
     values ($1, $2, 'out', '[lời thường]', $3, '[Tên]', 'delivered', gen_random_uuid(), 'tin-thuong')`,
    [w.A, w.conversations.M, w.id[PERSON.K]],
  );
  await rows(
    w,
    "insert into share_link (company_id, sender_id, recipient_name, code) values ($1, $2, '[Tên] link', 'MAUMAUMAUMAUMAUMAUMAUM')",
    [w.A, w.id[PERSON.K]],
  );
  await readTimes();
}, 120_000);
afterAll(() => dropSendWorld(w));

/** Newest first, as the names above. */
type Shown = Record<"K" | "K2" | "T", string[]>;
async function shownTo(): Promise<Shown> {
  await readTimes();
  const names = Object.fromEntries(Object.entries(sent).map(([name, id]) => [id, name]));
  const of = async (who: "K" | "K2" | "T") => {
    const { status, body } = await d.sent(who);
    expect([who, status]).toEqual([who, 200]);
    return body.sent!.map((row) => names[row.entryId] ?? `not a sending: ${row.entryId}`);
  };
  return { K: await of("K"), K2: await of("K2"), T: await of("T") };
}
const ALL: Shown = {
  K: ["m2-bi-tu-choi", "m-ba-can"],
  K2: ["q-sau", "q-truoc"],
  T: ["q-sau", "q-truoc", "m2-bi-tu-choi", "m-ba-can"],
};

describe("the rows", () => {
  it("each person sees what they may read, newest first, and no link and no ordinary message", async () => {
    expect(await shownTo()).toEqual(ALL);
  });

  it("a row has its six columns, and the reply counts for the last message before it", async () => {
    const { body } = await d.sent("T");
    const byId = new Map(body.sent!.map((row) => [row.entryId, row]));
    const cells = Object.entries(sent).map(([name, id]) => {
      const row = byId.get(id)!;
      return [name, row.buyer, row.units, row.outcome, row.repliedAt];
    });
    expect(cells, "a reply is told of the wrong message").toEqual([
      ["m-ba-can", "[Tên] M", 3, "delivered", wrote["tra-loi-m-1"]],
      ["m2-bi-tu-choi", "[Tên]", 1, "not-sent", undefined],
      ["q-truoc", "[Tên] Q", 2, "delivered", undefined],
      ["q-sau", "[Tên] Q", 1, "delivered", wrote["tra-loi-q"]],
    ]);
    const { at, author } = await one<{ at: Date; author: string }>(
      w,
      "select wrote_at as at, author_name as author from conversation_entries where id = $1",
      [sent["m-ba-can"]],
    );
    const row = byId.get(sent["m-ba-can"]!)!;
    // The scene itself: that line was written before the message and brought after it.
    const late = await one<{ wrote: boolean; brought: boolean }>(
      w,
      `select i.wrote_at < e.wrote_at as wrote, i.arrived_at > e.wrote_at as brought
         from conversation_entries i, conversation_entries e where i.text = 'tra-loi-muon' and e.id = $1`,
      [sent["m-ba-can"]],
    );
    expect(late, "the late line of the scene is not late").toEqual({ wrote: true, brought: true });
    expect([row.sentAt, row.sender]).toEqual([at.toISOString(), author]);
    expect(Object.keys(row).sort(), "a row carries the words or the units of a message").toEqual(
      [
        ...["buyer", "contactId", "conversationId", "entryId", "outcome"],
        ...["repliedAt", "sender", "sentAt", "units"],
      ].sort(),
    );
  });

  it("the id of a press is told to whoever pressed, in the list and in the conversation, and to nobody else", async () => {
    const pressed = async (name: string) =>
      (
        await one<{ id: string }>(
          w,
          "select request_id::text as id from conversation_entries where id = $1",
          [sent[name]],
        )
      ).id;
    const told = async (who: "K" | "K2" | "T") =>
      Object.fromEntries((await d.sent(who)).body.sent!.map((row) => [row.entryId, row.press]));
    expect(await told("K"), "a press is not told to whoever made it").toEqual({
      [sent["m-ba-can"]!]: await pressed("m-ba-can"),
      [sent["m2-bi-tu-choi"]!]: await pressed("m2-bi-tu-choi"),
    });
    expect(new Set(Object.values(await told("T"))), "a colleague's press is told").toEqual(
      new Set([undefined]),
    );
    const inTalk = async (who: "K" | "T") => {
      const talk = await as(w, PERSON[who], (c) =>
        readConversation(c, null, { conversation: w.conversations.M }),
      );
      if (typeof talk === "string") throw new Error(talk);
      return talk.entries.flatMap((entry) =>
        entry.kind === "out"
          ? [
              {
                id: entry.id,
                press: entry.press,
                cards: entry.cards?.map((c) => [c.position, c.code]),
              },
            ]
          : [],
      );
    };
    const cards = [
      [1, "MAU-03"],
      [2, "MAU-01"],
      [3, "MAU-02"],
    ];
    // An ordinary message has no units. Its press is told as well since row ZL-7, and to whoever pressed alone too.
    const [mine, theLeads] = [await inTalk("K"), await inTalk("T")];
    const { rows: written } = await w.db.owner.query<{ id: string; who: string; press: string }>(
      `select id::text, author_user_id::text as who, request_id::text as press from conversation_entries
        where conversation_id = $1 and kind = 'out'`,
      [w.conversations.M],
    );
    expect(mine.length, "the scene has no ordinary message").toBeGreaterThan(1);
    for (const [who, lines] of [
      ["K", mine],
      ["T", theLeads],
    ] as const) {
      expect(
        lines.filter((line) => line.cards).map((line) => [line.id, line.cards]),
        who,
      ).toEqual([[sent["m-ba-can"], cards]]);
      const own = written.filter((line) => line.who === w.id[PERSON[who]]);
      for (const { id, press } of lines)
        expect(press, `${who}: a colleague's press is told, or not their own`).toBe(
          own.find((line) => line.id === id)?.press,
        );
    }
  });

  it("D, F and CA are refused; the other brokerage has none", async () => {
    for (const who of ["D", "F", "CA"] as const) {
      expect([who, (await d.sent(who)).status]).toEqual([who, 403]);
      expect([who, (await d.one(who, sent["m-ba-can"]!)).status]).toEqual([who, 403]);
    }
    expect((await d.sent("KB")).body).toEqual({ sent: [] });
    expect((await d.one("KB", sent["m-ba-can"]!)).status).toBe(404);
  });
});

describe("one message", () => {
  it("the words as Zalo got them, and the code of each unit by the number the buyer saw", async () => {
    const { status, body } = await d.one("K", sent["m-ba-can"]!);
    expect(status).toBe(200);
    expect(body.text, "another text than the one sent").toBe(given["m-ba-can"]);
    expect(body.words).toBe(WORDS);
    expect(body.cards.map(({ position, code }) => [position, code])).toEqual([
      [1, "MAU-03"],
      [2, "MAU-01"],
      [3, "MAU-02"],
    ]);
    expect(body.text, "the buyer was sent a code").not.toMatch(/MAU-\d/);
  });

  it("one that did not go says why", async () => {
    const { body } = await d.one("K", sent["m2-bi-tu-choi"]!);
    expect([body.outcome, body.why]).toEqual(["not-sent", "refused"]);
  });

  it("another price later leaves it as it went", async () => {
    const before = await d.one("K", sent["m-ba-can"]!);
    await rows(w, "update listings set list_price = 9900000000 where id = $1", [w.ready[2]]);
    expect(await d.one("K", sent["m-ba-can"]!)).toEqual(before);
    await rows(w, "update listings set list_price = 3000000000 where id = $1", [w.ready[2]]);
  });

  it("an ordinary message, one of a colleague's buyer, none at all: not found alike", async () => {
    const { id: ordinary } = await one<{ id: string }>(
      w,
      "select id from conversation_entries where message_ref = 'tin-thuong'",
    );
    const said = await Promise.all(
      [ordinary, sent["q-sau"]!, "00000000-0000-4000-8000-000000000000", "khong-phai-id"].map(
        (id) => d.one("K", id),
      ),
    );
    expect(said.map(({ status }) => status)).toEqual([404, 404, 404, 404]);
    expect(new Set(said.map(({ body }) => JSON.stringify(body))).size).toBe(1);
  });
});

describe("what happens to a buyer afterwards", () => {
  it("M goes to K2: K2 has the row, K has not", async () => {
    const give = (to: "K" | "K2") =>
      as(w, "TL", (c) =>
        c.query(
          "update contacts set owner_member = $2, version = version + 1, updated_at = now(), updated_by = $3 where id = $1",
          [w.contacts.M, w.id[PERSON[to]], w.id.TL],
        ),
      );
    await give("K2");
    expect(await shownTo(), "a row stayed with who sent it").toEqual({
      ...ALL,
      K: ["m2-bi-tu-choi"],
      K2: ["q-sau", "q-truoc", "m-ba-can"],
    });
    expect((await d.one("K", sent["m-ba-can"]!)).status).toBe(404);
    expect((await d.one("K2", sent["m-ba-can"]!)).status).toBe(200);
    await give("K");
    expect(await shownTo()).toEqual(ALL);
  });

  it("M owns a unit: K has not the row until they own none, T has it", async () => {
    await own(w, w.contacts.M, w.ready[11]!);
    expect(await shownTo()).toEqual({ ...ALL, K: ["m2-bi-tu-choi"] });
    await disown(w, w.contacts.M);
    expect(await shownTo()).toEqual(ALL);
  });

  it("their data is erased: no row, no name and no word is left", async () => {
    await eraseContact(w, w.contacts.M);
    expect(await shownTo()).toEqual({
      ...ALL,
      K: ["m2-bi-tu-choi"],
      T: ["q-sau", "q-truoc", "m2-bi-tu-choi"],
    });
    for (const who of ["K", "T"] as const) {
      expect((await d.one(who, sent["m-ba-can"]!)).status).toBe(404);
      expect(JSON.stringify((await d.sent(who)).body)).not.toContain("[Tên] M");
    }
    expect(
      await rows(w, "select 1 from conversation_cards where entry_id = $1", [sent["m-ba-can"]]),
      "the units of an erased person's message stay",
    ).toEqual([]);
  });
});
