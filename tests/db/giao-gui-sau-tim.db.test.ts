// Row ZL-3 (hop-thu-giao-va-quyen, E7): what comes of a lookup, counted where Zalo stands. The rule is measured state by state in
// giao-su-kien and giao-chuyen-that; here somebody presses send after it, and what the service is given is counted.
//   «mo thi gui duoc»  — the ways a lookup opens a conversation: one message goes, and who reads is told when the number came late.
//   «loi nhac»         — the reminder is gone with the first message, for everybody and for good.
//   «ba man»           — the same lookup pressed from the inbox, from the unit and from the contact: one outcome.
//   «khoa thi khong»   — the ways it does not: nothing is given to Zalo, whatever was pressed.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, type Said } from "./giao-cua-world";
import { claim, find, given, lock, owner, reaches } from "./giao-goi-world";
import { age, DAY, removeContact, stranger } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  connect,
  contact,
  conversationOf,
  disconnect,
  HASH_2,
  inbox,
  mergeContacts,
  message,
  nobody,
  one,
  phones,
  place,
  poll,
  saw,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const [Q, P, K] = ["0900000001", "0900000002", "0900000003"] as [string, string, string];
const LATE = { reminder: "late-number" };

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`gui_sau_${suffix}`);
  worlds.push(w);
  return w;
}
const changeAccount = async (w: World) => {
  await disconnect(w);
  await connect(w, HASH_2);
};
/** Somebody writes to the account the brokerage has now. */
async function writes(w: World, user: string, account?: string): Promise<string> {
  await poll(w);
  await bring(w, await message(w, user, "Chào sàn", account ? { account } : {}));
  return (
    await one<{ id: string }>(
      w,
      "select v.id from conversations v join messaging_channels c on c.id = v.channel_id and c.account = v.account where zalo_user = $1",
      [user],
    )
  ).id;
}
const linesReadBy = async (w: World, who: Person, talk: string) =>
  (
    await as(w, who, (c) =>
      c.query("select id from conversation_entries where conversation_id = $1", [talk]),
    )
  ).rows.length;

/** Each leaves the conversation of the owner open, and says whether whoever reads it is told the number came late. */
const OPENED: Record<string, [(w: World) => Promise<string>, boolean]> = {
  "the number is changed, and shows the same person": [
    async (w) => {
      const { A } = await owner(w, Q);
      await find(w, A, Q, "x");
      const talk = await writes(w, "x");
      await age(w, DAY);
      await phones(w, A, [K]);
      await find(w, A, K, "x");
      return talk;
    },
    true,
  ],
  "an owner first recorded after they wrote": [
    async (w) => {
      const talk = await stranger(w, "x");
      await age(w, DAY);
      const A = await contact(w, [Q]);
      await unit(w, "LA", A);
      await find(w, A, Q, "x");
      return talk;
    },
    true,
  ],
  "the brokerage changed its account, the owner wrote first, and the number was in the book before":
    [
      async (w) => {
        // In the book before the brokerage ever connected.
        const { A } = await owner(w, Q);
        await w.db.owner.query("alter table contact_numbers disable trigger user");
        await w.db.owner.query(
          "update contact_numbers set entered_at = entered_at - interval '90 days'",
        );
        await w.db.owner.query("alter table contact_numbers enable trigger user");
        await find(w, A, Q, "cu");
        await writes(w, "cu");
        await age(w, DAY);
        await changeAccount(w);
        const talk = await writes(w, "x", HASH_2);
        await find(w, A, Q, "x");
        return talk;
      },
      false,
    ],
  "changed account, a number written after the first connection, the owner writes first": [
    async (w) => {
      await age(w, DAY);
      const { A } = await owner(w, Q);
      await changeAccount(w);
      await age(w, DAY);
      const talk = await writes(w, "x", HASH_2);
      await find(w, A, Q, "x");
      return talk;
    },
    true,
  ],
  "the same, looked up before the owner writes": [
    async (w) => {
      await age(w, DAY);
      const { A } = await owner(w, Q);
      await changeAccount(w);
      await age(w, DAY);
      await find(w, A, Q, "x");
      await age(w, DAY);
      return writes(w, "x", HASH_2);
    },
    true,
  ],
  "a number written a whole year after the change": [
    async (w) => {
      await age(w, DAY);
      await changeAccount(w);
      await age(w, 365 * DAY);
      const A = await contact(w, [Q]);
      await unit(w, "LA", A);
      await age(w, DAY);
      const talk = await writes(w, "x", HASH_2);
      await find(w, A, Q, "x");
      return talk;
    },
    true,
  ],
  "the contact was taken out of the book, and a new one finds them": [
    async (w) => {
      const { A } = await owner(w, Q);
      await find(w, A, Q, "x");
      const talk = await writes(w, "x");
      await age(w, DAY);
      await removeContact(w, A);
      const C = await contact(w, [K]);
      await unit(w, "LA", C);
      await find(w, C, K, "x");
      expect((await conversationOf(w, "x")).contact_id).toBe(C);
      return talk;
    },
    true,
  ],
};

describe("mo thi gui duoc", () => {
  it.each(Object.entries(OPENED))("%s: one message goes", async (name, [build, isLate]) => {
    const w = await make(`mo_${Object.keys(OPENED).indexOf(name)}`);
    const talk = await build(w);
    expect(await lock(w, "LA", talk), "late number opened without a reminder").toEqual(
      isLate ? LATE : null,
    );
    expect(await given(w, talk)).toBe(0);
    expect(await reaches(w, "LA", talk), "account change locked the ordinary way").toBe(1);
    expect(await given(w, talk)).toBe(1);
  });
});

describe("loi nhac", () => {
  it("is there for everybody who reads, gone for all of them with the first message, and does not come back", async () => {
    const w = await make("nhac");
    const talk = await OPENED["an owner first recorded after they wrote"]![0](w);
    const readers = ["LA", "TL", "CA"] as const;
    for (const who of readers) expect(await lock(w, who, talk), who).toEqual(LATE);
    // Placed is not sent: a message that never left turns nothing off.
    expect(await reaches(w, "LA", talk)).toBe(1);
    for (let look = 0; look < 2; look++) {
      for (const who of readers)
        expect(await lock(w, who, talk), `${who} is reminded after the answer`).toBeNull();
      await age(w, DAY);
      await writes(w, "x");
    }
  });
});

/** What a screen asks when somebody presses «find» there, in the words of its door; the number is the first one of the contact. */
const SCREENS: Record<
  string,
  (call: ReturnType<typeof openDoors>["call"], of: Asked) => Promise<string>
> = {
  // From a locked conversation the server chooses the number: the screen names the conversation, and no more.
  inbox: async (call, { A, talk, isMerged }) =>
    (
      await call("inbox.find", undefined, {
        requestId: randomUUID(),
        ...(isMerged ? { conversationId: talk } : { contactId: A, phone: 0 }),
      })
    )["taskId"] as string,
  "the contact": async (call, { A }) =>
    (await call("people.lookContact", undefined, { requestId: randomUUID(), contactId: A }))[
      "taskId"
    ] as string,
  "the unit": async (call, { listing, phone }) =>
    (
      await call("people.lookNumber", undefined, {
        requestId: randomUUID(),
        listingId: listing,
        phone,
      })
    )["taskId"] as string,
};
type Asked = { A: string; listing: string; phone: string; talk: string; isMerged: boolean };
/** Whoever keeps the unit presses «find» at that screen, and Zalo answers `user`; a merged conversation is asked by the owner's own number. */
async function pressedAt(w: World, screen: string, of: Asked, user: string, own: string | null) {
  await poll(w);
  const said: Said[] = [];
  const { call } = openDoors(w, "LA", said, { tableAsks: true });
  const taskId = await SCREENS[screen]!(call, of);
  expect(said.at(-1), `${screen} could not look up`).toMatchObject({ 1: 200 });
  const { phone } = await one<{ phone: string }>(
    w,
    "select phone from messaging_tasks where id = $1",
    [taskId],
  );
  // The inbox never asks by a number the stranger may have brought, whatever stands first in the book.
  const isOwn = screen === "inbox" && own !== null;
  expect(phone, "the stranger's own number was looked up").toBe(isOwn ? own : of.phone);
  await carryOut(w, taskId, isOwn ? nobody : saw(user, "none"));
  if (screen === "the unit") await call("people.tie", taskId, { contactId: of.A });
  if (screen === "inbox") return;
  await call("people.result", taskId);
  expect(said.at(-1)![1]).toBe(200);
  expect(said.at(-1)![2], "the record reminds too").not.toContain("late");
}
/** What was done before the press, the number that is pressed, and what whoever keeps the unit may do after it. */
const PRESSED: Record<string, [merged: boolean, numbers: string[], after: "opens" | "locked"]> = {
  "only the number changed": [false, [K], "opens"],
  "merged, by the number that came along": [true, [P, Q], "locked"],
  "merged, by a number added after it": [true, [K, Q], "locked"],
  "merged, by the number the owner had before": [true, [Q, P], "opens"],
};

describe("ba man", () => {
  it.each(
    Object.keys(PRESSED).flatMap((what) => Object.keys(SCREENS).map((screen) => [what, screen])),
  )("%s, pressed at %s", async (what, screen) => {
    const [isMerged, numbers, after] = PRESSED[what!]!;
    const w = await make(
      `man_${Object.keys(PRESSED).indexOf(what!)}_${Object.keys(SCREENS).indexOf(screen!)}`,
    );
    const { A, listing } = await owner(w, Q);
    const talk = await writes(w, "x");
    if (isMerged) {
      const B = await contact(w, [P]);
      await find(w, B, P, "x");
      await mergeContacts(w, B, A);
    } else await find(w, A, Q, "x");
    await age(w, DAY);
    await phones(w, A, numbers);
    // Zalo answers the owner's own number with nobody when that is what keeps the conversation locked.
    const own = isMerged && after === "locked" ? Q : null;
    await pressedAt(w, screen!, { A, listing, phone: numbers[0]!, talk, isMerged }, "x", own);

    if (after === "opens") {
      expect(
        await reaches(w, "LA", talk),
        `plain number change got the merge lock: ${screen}`,
      ).toBe(1);
      return;
    }
    for (const who of ["LA", "TL", "CA"] as const)
      expect(await reaches(w, who, talk), `lookup lifted the merge lock: ${screen}`).toBe("locked");
    expect(await given(w, talk)).toBe(0);
  });
});

const merged = async (w: World, A: string, B: string) => {
  await mergeContacts(w, B, A);
  await phones(w, A, [Q, P]);
};
const ORDERS: Record<string, (w: World, A: string, B: string) => Promise<void>> = {
  "merged, then a new account": async (w, A, B) => {
    await merged(w, A, B);
    await changeAccount(w);
  },
  "a new account, then merged": async (w, A, B) => {
    await changeAccount(w);
    await merged(w, A, B);
  },
};
const BROUGHT: Record<string, string[]> = {
  "the number that came along": [P, Q],
  "a number added after the merge": [K, Q, P],
};

describe("gop va doi so Zalo, tung man", () => {
  it.each(
    Object.keys(ORDERS).flatMap((order) =>
      Object.keys(BROUGHT).flatMap((number) =>
        Object.keys(SCREENS).map((screen) => [order, number, screen] as const),
      ),
    ),
  )("%s: by %s, pressed at %s, nothing goes to them", async (order, number, screen) => {
    const at = [
      Object.keys(ORDERS).indexOf(order),
      Object.keys(BROUGHT).indexOf(number),
      Object.keys(SCREENS).indexOf(screen),
    ];
    const w = await make(`gop_doi_man_${at.join("")}`);
    const { A, listing } = await owner(w, Q);
    const B = await contact(w, [P]);
    await writes(w, "x");
    await find(w, B, P, "x");
    await ORDERS[order]!(w, A, B);
    const talk = await writes(w, "x2", HASH_2);
    await age(w, DAY);
    await phones(w, A, BROUGHT[number]!);
    const phone = BROUGHT[number]![0]!;
    // On the new account they are somebody unknown until a lookup shows them: only then is there a locked conversation to press at.
    if (screen === "inbox") await find(w, A, phone, "x2");
    await pressedAt(w, screen, { A, listing, phone, talk, isMerged: true }, "x2", Q);
    const why = `account change lifted the merge lock: ${order}, ${number}, ${screen}`;
    for (const who of ["LA", "TL", "CA"] as const)
      expect(await reaches(w, who, talk), why).toBe("locked");
    expect(await given(w, talk), why).toBe(0);
  });
});

describe("khoa thi khong", () => {
  it.each([
    ["a new code", "x2"],
    ["the code they had", "x"],
  ])(
    "merged, then a new account that knows them by %s: neither number lets a message through",
    async (_, user) => {
      const w = await make(`gop_doi_${user}`);
      const { A } = await owner(w, Q);
      const B = await contact(w, [P]);
      await writes(w, "x");
      await find(w, B, P, "x");
      await mergeContacts(w, B, A);
      await phones(w, A, [Q, P]);
      await changeAccount(w);
      const talk = await writes(w, user, HASH_2);
      await find(w, A, P, user);
      expect(await reaches(w, "TL", talk), "account change lifted the merge lock").toBe("locked");
      await age(w, DAY);
      await phones(w, A, [Q, P, K]);
      await find(w, A, K, user);
      for (const who of ["LA", "TL", "CA"] as const)
        expect(await reaches(w, who, talk), "account change lifted the merge lock").toBe("locked");
      expect(await given(w, talk)).toBe(0);
    },
  );

  it("what they gave is corrected into the number of an owner: whoever keeps the unit reads nothing, and nothing goes", async () => {
    const w = await make("sua_khai");
    await owner(w, Q);
    const talk = await stranger(w, "x");
    expect(await claim(w, "TL", talk, K)).toBe("saved");
    expect(await reaches(w, "TL", talk), "the brokerage answers whoever wrote").toBe(1);
    expect(await claim(w, "TL", talk, Q)).toBe("corrected");
    expect(await linesReadBy(w, "LA", talk), "a claim opened the conversation to a keeper").toBe(0);
    expect(await reaches(w, "LA", talk)).toBe("not-allowed");
    expect(await reaches(w, "TL", talk), "message sent to an unverified owner").toBe("locked");
    expect(await given(w, talk)).toBe(1);
  });

  it("merged into an owner who has no number of their own: there is nothing to look up", async () => {
    const w = await make("khong_so_rieng");
    const { A } = await owner(w, Q);
    const B = await contact(w, [P]);
    await writes(w, "x");
    await find(w, B, P, "x");
    await mergeContacts(w, B, A);
    await phones(w, A, [P]);
    // The one they came with is what is left, and it shows them again: that proves nothing of the owner.
    await find(w, A, P, "x");
    const talk = (await conversationOf(w, "x")).id;
    expect(await lock(w, "TL", talk)).toMatchObject({ why: "merged-no-number", find: false });
    const count = async () =>
      (await one<{ n: number }>(w, "select count(*)::int as n from messaging_tasks")).n;
    const before = await count();
    await poll(w);
    expect(
      await place(w, "TL", { kind: "find-user", conversationId: talk }),
      "the stranger's own number was looked up",
    ).toEqual({ why: "nothing-to-look-up" });
    expect(await count()).toBe(before);
    expect(await reaches(w, "TL", talk)).toBe("locked");
  });
});
