// Row ZL-3 (hop-thu-giao-va-quyen, E2, E3, E7), migration 077: a team lead looks an owner up and invites them as the keeper does; whoever
// only reads the conversation still does not learn what is known of the owner on Zalo; and nobody invites a person a merge left in doubt,
// or one a call to the owner set aside.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, type Said } from "./giao-cua-world";
import { card, confirm, lock, owner as ownerOf, ownSide } from "./giao-goi-world";
import {
  age,
  assign,
  DAY,
  doors,
  invite as join,
  removeContact,
  setRoles,
  stranger,
} from "./giao-world";
import {
  ABLE,
  as,
  bring,
  connect,
  contact,
  conversationOf,
  disconnect,
  disown,
  HASH_2,
  inbox,
  invite,
  linkFound,
  look,
  lookUp,
  mergeContacts,
  message,
  one,
  own,
  phones,
  poll,
  readTask,
  rewrite,
  rows,
  saw,
  settle,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { readRelation, readZaloPeople } from "@/modules/messaging/relation-store";

const PHONE = "0900000001";
const OTHER = "0900000002";
const BUYER = "0900000003";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
/** X keeps the unit of an owner a team lead found on Zalo. */
async function make(suffix: string) {
  const w = await inbox(`tim_moi_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  const owner = await contact(w, [PHONE]);
  const listing = await unit(w, "X", owner);
  return { w, owner, listing };
}
const found = async (w: World, owner: string) => {
  await look(w, "TL", owner, PHONE, saw("u1", "none"));
  return (await conversationOf(w, "u1")).id;
};
const relations = async (w: World, who: Person, company: "A" | "B" = "A") =>
  (await as(w, who, (c) => c.query("select id from messaging_relations"), company)).rowCount;

describe("truong nhom", () => {
  it("looks up and invites the owner of a colleague's unit, and one who owns nothing", async () => {
    const { w, owner } = await make("duoc");
    const talk = await found(w, owner);
    expect(await relations(w, "TL")).toBe(1);
    const { taskId, why } = await invite(w, "TL", talk);
    expect(why, "a team lead could not invite").toBeUndefined();
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    const [row] = await rows<{ invited_by: string }>(
      w,
      "select invited_by from messaging_relations",
    );
    expect(row!.invited_by).toBe(w.id.TL);

    const nothing = await contact(w, [OTHER]);
    await look(w, "TL", nothing, OTHER, saw("u2", "none"));
    expect(await invite(w, "TL", (await conversationOf(w, "u2")).id)).toHaveProperty("taskId");
  });

  it("a buyer too since row ZL-8a, by the contact or by the number", async () => {
    const { w } = await make("khach_mua");
    const { id } = await one<{ id: string }>(
      w,
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
       values ($1, '[Tên]', '{Buyer}', $2, $2, $3, 'Referral') returning id`,
      [w.A, BUYER, w.id.TL],
    );
    for (const more of [{ contactId: id }, {}])
      expect(await lookUp(w, "TL", BUYER, more), "a buyer was not looked up").toMatchObject({
        taskId: expect.any(String) as string,
      });
    expect(await lookUp(w, "LA", BUYER, { contactId: id }), "somebody else's buyer").toEqual({
      why: "not-allowed",
    });
  });

  it("shares the 100 lookups and 20 invitations of the day with everybody", async () => {
    const { w, owner } = await make("tran");
    const talk = await found(w, owner);
    const fill = (kind: string, n: number) =>
      w.db.owner.query(
        `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
         select company_id, id, account, $1, $2, gen_random_uuid(), 'done', now()
           from messaging_channels, generate_series(1, $3::int) where company_id = $4`,
        [kind, w.id.X, n, w.A],
      );
    await fill("find-user", 99);
    await fill("ask-friend", 20);
    expect(await lookUp(w, "TL", OTHER), "101st lookup").toEqual({ why: "day-full" });
    expect(await invite(w, "TL", talk), "21st invitation").toEqual({ why: "day-full" });
  });
});

describe("ai doc quan he", () => {
  it("whoever it was given to, and the admin, read 0 rows and may not invite; the lead and the keeper read it", async () => {
    const { w, owner } = await make("doc");
    const talk = await found(w, owner);
    await bring(w, await message(w, "u1", "chào"));
    const F = await join(w, "F", "ListAgent");
    await assign(w, talk, F);
    const seen: Record<string, number | null> = {};
    for (const who of ["TL", "X", F, "LA", "CA", "BA"] as Person[])
      seen[who] = await relations(w, who);
    expect(seen, "relation table open to assignee or admin").toEqual({
      TL: 1,
      X: 1,
      [F]: 0,
      LA: 0,
      CA: 0,
      BA: 0,
    });
    expect(await relations(w, "Y", "B")).toBe(0);
    for (const who of [F, "LA", "CA", "BA"] as Person[])
      expect(
        await invite(w, who, talk),
        who === F ? "assignee can invite" : `${who} can invite`,
      ).toEqual({ why: "not-allowed" });

    // Whether they may send is said to all of them alike, and says nothing of what is known on Zalo.
    const told = async (who: Person) =>
      JSON.stringify(
        (await as(w, who, (c) => c.query("select app.conversation_lock($1) as said", [talk]))).rows,
      );
    // Word for word, at the three doors that could let it slip; for the lead one of them does change with it.
    const answers = async (who: Person) => {
      const said: Said[] = [];
      const { call } = openDoors(w, who, said, { tableAsks: true });
      await call("inbox.read", talk);
      await call("inbox.list");
      await call("people.relation", owner);
      return said;
    };
    const heard: Record<string, Set<string>> = {};
    for (const state of ["none", "asked", "friend"]) {
      await w.db.owner.query("update messaging_relations set relation = $1", [state]);
      for (const who of [F, "CA"] as Person[]) {
        const said = await told(who);
        expect(said, "relation detail in the send reason").toBe(await told("TL"));
        expect(said, "relation detail in the send reason").not.toMatch(/none|asked|friend/);
      }
      for (const who of ["TL", F, "CA"] as Person[])
        (heard[who] ??= new Set()).add(JSON.stringify(await answers(who)));
    }
    expect(heard["TL"]!.size, "nothing changed with the relation at all").toBe(3);
    for (const who of [F, "CA"] as Person[]) {
      expect(heard[who]!.size, `relation detail in an answer to ${who}`).toBe(1);
      const [[read, readStatus], [, listStatus], [, relationStatus]] = JSON.parse(
        [...heard[who]!][0]!,
      ) as [Said, Said, Said];
      expect([read, readStatus, listStatus, relationStatus]).toEqual(["inbox.read", 200, 200, 403]);
    }
  });

  it("a search of the inbox finds a lead everybody they may look up, by the code of a colleague's unit too", async () => {
    const { w, owner, listing } = await make("hop_thu");
    // A unit has a code once it stands at a unit of the catalog.
    const catalog = sampleCatalog();
    for (const s of catalogLoadStatements(catalog)) await w.db.owner.query(s.text, s.values);
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [listing, w.A, catalog.units[0]!.upi],
    );
    const nobodys = await contact(w, [OTHER]);
    const buyer = await contact(w, [BUYER]);
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set contact_types = '{Buyer}', updated_by = $2, version = version + 1 where id = $1",
        [buyer, w.id.TL],
      ),
    );
    type Owner = { contactId: string; units: string[]; buyer?: true };
    type Listed = { everyOwner?: boolean; owners: Owner[] };
    const list = async (who: Person, query = "", company: "A" | "B" = "A") => {
      const { call } = openDoors(w, who, [], { tableAsks: true, company });
      const { everyOwner, owners } = (await call(
        "inbox.list",
        undefined,
        undefined,
        query,
      )) as unknown as Listed;
      return { everyOwner, owners: owners.map((o) => o.contactId).sort(), units: owners };
    };
    const all = await list("TL", "?owners=all");
    // Since row ZL-8a a lead looks buyers up too; each is told apart, because a buyer is counted and spoken of as one.
    expect(all.owners, "somebody a lead may look up is missing").toEqual(
      [owner, nobodys, buyer].sort(),
    );
    expect(
      all.units.filter((o) => o.buyer).map((o) => o.contactId),
      "a buyer passes for an owner, or an owner for a buyer",
    ).toEqual([buyer]);
    expect(all.everyOwner).toBe(true);
    expect(all.units.find((o) => o.contactId === owner)!.units).toHaveLength(1);
    // Not asked for, they are not sent every time the list is read.
    expect(await list("TL")).toMatchObject({ everyOwner: false, owners: [] });
    // The question opens nothing to whoever may not look everybody up.
    for (const [who, own] of [
      ["X", [owner]],
      ["LA", []],
      ["CA", []],
    ] as [Person, string[]][]) {
      const asked = await list(who, "?owners=all");
      expect(asked.owners, `${who} is told of somebody else's owners`).toEqual(own);
      expect(asked.everyOwner).toBeUndefined();
    }
    await connect(w, HASH_2, "B");
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    expect((await list("Y", "?owners=all", "B")).owners, "another brokerage").toEqual([]);
  });

  it("everybody was asked for and could not be read: the list says so, and is there all the same", async () => {
    const { w, owner } = await make("khong_doc");
    // Only what became of an invitation is read through the function that is broken below.
    await invite(w, "TL", await found(w, owner));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await rewrite(w, "app.messaging_read_task", (body) =>
      body.replace(/\bbegin\b/i, "begin raise exception 'broken' using errcode = 'XX001';"),
    );
    const { call } = openDoors(w, "TL", [], { tableAsks: true });
    const list = (query?: string) => call("inbox.list", undefined, undefined, query);
    expect(
      await list("?owners=all"),
      "a failed read passes for one nobody asked for",
    ).toMatchObject({ everyOwner: "unread", owners: [], conversations: [] });
    expect((await list()).everyOwner).toBe(false);
    expect(log.mock.calls.every((line) => line.at(-1) === "XX001")).toBe(true);
    log.mockRestore();
  });

  it("the page and the door give a lead whoever they may look up, and nobody else", async () => {
    const { w, owner } = await make("cua");
    await found(w, owner);
    const nobodys = await contact(w, [OTHER]);
    const typed = async (types: string, phone: string) =>
      (
        await one<{ id: string }>(
          w,
          `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
           values ($1, '[Tên]', $2, $3, $3, $4, 'Referral') returning id`,
          [w.A, types, phone, w.id.TL],
        )
      ).id;
    const buyer = await typed("{Buyer}", BUYER);
    // A buyer who has a unit of their own is an owner too.
    const both = await typed("{Buyer}", "0900000004");
    await unit(w, "X", both);
    // One who no longer has any was an owner once; one removed from the book is nobody's to look up.
    const once = await typed("{Buyer}", "0900000005");
    await unit(w, "X", once);
    await disown(w, once);
    const gone = await contact(w, ["0900000006"]);
    await removeContact(w, gone);
    const page = (who: Person, company: "A" | "B" = "A") =>
      as(w, who, async (c) => (await readZaloPeople(c))?.relations ?? {}, company);

    const lead = await page("TL");
    // Row ZL-8a (AC-8): the buyers too, told apart from whoever owns a unit now.
    expect(Object.keys(lead).sort(), "the page of a lead").toEqual(
      [owner, nobodys, both, once, buyer].sort(),
    );
    expect(
      Object.keys(lead)
        .filter((id) => lead[id]!.buyer)
        .sort(),
      "who buys and owns nothing now",
    ).toEqual([once, buyer].sort());
    expect(lead[owner], "the lead reads less than the keeper").toEqual((await page("X"))[owner]);
    expect(lead[owner]).toMatchObject({ known: "person", relation: "none" });
    const F = await join(w, "F", "ListAgent");
    await bring(w, await message(w, "u1", "chào"));
    await assign(w, (await conversationOf(w, "u1")).id, F);
    for (const who of [F, "LA", "CA", "BA"] as Person[]) expect(await page(who), who).toEqual({});
    expect(await page("Y", "B"), "another brokerage").toEqual({});
    // A lead of two brokerages asks each of them about the owners of the other.
    await w.db.owner.query(
      `insert into company_members (company_id, user_id, name, roles, invited_at)
       values ($1, $2, '[Tên]', '{TeamLead}', now())`,
      [w.B, w.id.TL],
    );
    await connect(w, HASH_2, "B");
    const elsewhere = await contact(w, [OTHER], "B");
    expect(Object.keys(await page("TL", "B")), "owners of the other brokerage").toEqual([
      elsewhere,
    ]);
    expect(Object.keys(await page("TL")), "owners of the other brokerage").not.toContain(elsewhere);

    const door = async (who: Person, id: string) =>
      (await as(w, who, (c) => readRelation(c, id))) !== null;
    for (const [id, open] of [
      [owner, true],
      [nobodys, true],
      [both, true],
      [once, true],
      [gone, false],
      [buyer, true],
    ] as const) {
      expect(await door("TL", id), "the door of a lead").toBe(open);
      for (const who of [F, "CA", "BA"] as Person[]) expect(await door(who, id), who).toBe(false);
    }

    // Their role goes while the page is open: the next question is refused.
    expect(await setRoles(w, "TL", "ListAgent")).toBe("ok");
    expect(await door("TL", owner), "still read after the role went").toBe(false);
    expect(await page("TL")).toEqual({});
  });

  it("somebody who is a team lead and a list agent reads all of them", async () => {
    const { w, owner } = await make("hai_vai");
    await found(w, owner);
    expect(await setRoles(w, "TL", "TeamLead", "ListAgent")).toBe("ok");
    expect(await relations(w, "TL"), "two roles read less than one").toBe(1);
  });
});

describe("gop", () => {
  it("nobody invites the person of a merge that is not settled; the keeper's lookup that settles it opens it", async () => {
    const { w, owner } = await make("gop");
    const B = await contact(w, [OTHER]);
    await look(w, "TL", B, OTHER, saw("u2", "none"));
    await bring(w, await message(w, "u2", "chào"));
    const talk = (await conversationOf(w, "u2")).id;
    await mergeContacts(w, B, owner);
    for (const who of ["TL", "X"] as const)
      expect(await invite(w, who, talk), "invited a person in doubt").toEqual({ why: "locked" });
    await look(w, "TL", owner, PHONE, saw("u2", "none"));
    expect(await invite(w, "X", talk)).toHaveProperty("taskId");
  });

  // Most of whom the button is for never wrote a word, and the lock says that before it says anything of a merge.
  it("nor one who never wrote, asked at the press and when Zalo comes for it; a lookup of both sides opens it", async () => {
    const { w, owner } = await make("gop_chua_nhan");
    const B = await contact(w, [OTHER]);
    await unit(w, "LA", B);
    await ownSide(w);
    await look(w, "TL", B, OTHER, saw("u2", "none"));
    const talk = (await conversationOf(w, "u2")).id;
    const { taskId } = await invite(w, "LA", talk);
    expect(taskId, "the scene: nothing waited").toBeDefined();
    await doors(w).merge(B, owner);
    const { granted } = await poll(w, { ...ABLE, claims: [taskId!] });
    expect(granted ?? [], "an invitation reached a person in doubt").toEqual([]);
    expect(await readTask(w, "LA", taskId!)).toMatchObject({ state: "not-done", why: "locked" });
    for (const who of ["TL", "X", "LA"] as const)
      expect(await invite(w, who, talk), "invited a person in doubt").toEqual({ why: "locked" });
    await look(w, "TL", owner, PHONE, saw("u2", "none"));
    expect(await invite(w, "X", talk), "still refused once both numbers show them").toHaveProperty(
      "taskId",
    );
  });
});

describe("da bi gat ra", () => {
  /** As the block of a person looks: what is known of them on the chat app is written down too. */
  const find = async (w: World, contactId: string, phone: string, user: string) => {
    await poll(w, ABLE);
    await look(w, "TL", contactId, phone, saw(user, "none"));
  };
  const callOpens = async (w: World, talk: string) => {
    expect(await confirm(w, "TL", talk, (await card(w, "TL", talk)).number)).toEqual({
      confirmed: true,
    });
    // The helpers of a call speak for a service that cannot invite.
    await poll(w, ABLE);
  };
  /** The owner's number showed «cu» first and shows «x» now: two people stand at one owner, and nobody called yet. */
  const two = async (suffix: string, wrote: boolean) => {
    const w = await inbox(`gat_ra_${suffix}`);
    worlds.push(w);
    const { A, listing } = await ownerOf(w, PHONE);
    await find(w, A, PHONE, "cu");
    if (wrote) await bring(w, await message(w, "cu", "Chào sàn"));
    await age(w, DAY);
    const real = await stranger(w, "x");
    await find(w, A, PHONE, "x");
    return { w, A, listing, real, old: (await conversationOf(w, "cu")).id };
  };
  const setAside = async (suffix: string, wrote: boolean) => {
    const scene = await two(suffix, wrote);
    await callOpens(scene.w, scene.real);
    return scene;
  };
  const shown = async (w: World, who: Person, id: string) =>
    (await as(w, who, (c) => readRelation(c, id)))?.relation;
  const refused = async (w: World, talk: string) => {
    for (const who of ["TL", "LA"] as const)
      expect(await invite(w, who, talk), "somebody a call set aside was invited").toEqual({
        why: "locked",
      });
  };

  it.each([
    ["who wrote", "da_nhan", true],
    ["who never wrote", "chua_nhan", false],
  ])(
    "%s: nobody invites them, and the owner is the one shown and invited",
    async (_, name, wrote) => {
      const { w, A, old, real } = await setAside(name, wrote);
      await refused(w, old);
      for (const who of ["TL", "LA"] as const)
        expect(await shown(w, who, A), "the button is about somebody set aside").toMatchObject({
          conversationId: real,
        });
      expect(await invite(w, "LA", real), "the owner cannot be invited").toHaveProperty("taskId");
    },
  );

  it.each([
    ["who wrote", "tim_lai_nhan", true],
    ["who never wrote", "tim_lai", false],
  ])("%s, and the owner's number shows them again: still not", async (_, name, wrote) => {
    const { w, A, old, real } = await setAside(name, wrote);
    await find(w, A, PHONE, "cu");
    await refused(w, old);
    expect(await shown(w, "LA", A), "the button is about somebody set aside").toMatchObject({
      conversationId: real,
    });
  });

  it("the owner's number shows somebody of another contact now: still not", async () => {
    const { w, A, old, real } = await setAside("so_nguoi_khac", false);
    const D = await contact(w, [OTHER]);
    await find(w, D, OTHER, "z");
    await find(w, A, PHONE, "z");
    await refused(w, old);
    expect(await shown(w, "LA", A), "the button is about somebody set aside").toMatchObject({
      conversationId: real,
    });
  });

  it("an invitation that still waited is refused when Zalo comes for it, and the owner can be invited", async () => {
    const { w, A, old, real } = await two("dang_cho", false);
    const { taskId } = await invite(w, "LA", old);
    expect(taskId, "the scene: nothing waited").toBeDefined();
    expect(await confirm(w, "TL", real, (await card(w, "TL", real)).number)).toEqual({
      confirmed: true,
    });
    const { granted } = await poll(w, { ...ABLE, claims: [taskId!] });
    expect(granted ?? [], "an invitation reached somebody set aside").toEqual([]);
    expect(await readTask(w, "LA", taskId!)).toMatchObject({ state: "not-done", why: "locked" });
    expect(await shown(w, "LA", A)).toMatchObject({ conversationId: real });
    expect(await invite(w, "LA", real)).toHaveProperty("taskId");
  });

  it("the brokerage has another Zalo account now: only the number that was called still tells who the owner is", async () => {
    const { w, A } = await setAside("doi_so", false);
    await phones(w, A, [PHONE, OTHER]);
    await disconnect(w);
    await connect(w, HASH_2);
    const now = (user: string) =>
      one<{ id: string }>(w, "select id from conversations where zalo_user = $1 and account = $2", [
        user,
        HASH_2,
      ]);
    await find(w, A, PHONE, "x");
    await find(w, A, OTHER, "cu");
    const real = (await now("x")).id;
    await refused(w, (await now("cu")).id);
    // Found first and all the same the one spoken of: whoever was found last may not be invited.
    expect(await shown(w, "LA", A), "the button is about somebody set aside").toMatchObject({
      conversationId: real,
    });
    expect(await invite(w, "LA", real), "the owner cannot be invited").toHaveProperty("taskId");
  });

  it("one that had gone before the call counts for the owner, as the door counts it", async () => {
    const { w, A, old, real } = await two("da_di", false);
    const { taskId } = await invite(w, "LA", old);
    await settle(w, taskId!, { outcome: "done", kind: "ask-friend", now: "asked" });
    await callOpens(w, real);
    expect(await invite(w, "LA", real)).toEqual({ why: "asked" });
    // The block says so, instead of a button the door refuses.
    expect(await shown(w, "LA", A)).toMatchObject({ invitation: { state: "asked", held: true } });
  });

  it("two people at the owner and nobody called: the one found last is shown, and invited", async () => {
    const w = await inbox("gat_ra_chua_goi");
    worlds.push(w);
    // One owner, two numbers, two people of the chat app: both stand there, and neither was told apart from the other.
    const { A } = await ownerOf(w, PHONE, OTHER);
    for (const [phone, user] of [
      [PHONE, "cu"],
      [OTHER, "x"],
      [PHONE, "cu"],
    ] as const) {
      await find(w, A, phone, user);
      const { id, contact_id } = await conversationOf(w, user);
      expect(contact_id, `the scene: ${user} does not stand at the owner`).toBe(A);
      expect(await shown(w, "LA", A)).toMatchObject({ conversationId: id });
    }
    const { id } = await conversationOf(w, "cu");
    expect(await invite(w, "LA", id), "locked though nobody called").toHaveProperty("taskId");
  });

  it("the lock says they were set aside beside its reason, whatever that is, and nothing of the owner", async () => {
    const { w, old, real } = await setAside("noi_ra", false);
    expect(await lock(w, "LA", old)).toMatchObject({ aside: true });
    expect((await lock(w, "LA", real)) ?? {}).not.toHaveProperty("aside");
  });
});

describe("luu sau khi tim", () => {
  it("a lead ties what a typed number showed to the contact saved after it", async () => {
    const { w, listing } = await make("gan");
    const task = await look(w, "TL", undefined, OTHER, saw("u2", "none"));
    const saved = await contact(w, [OTHER]);
    await own(w, saved, listing);
    expect(await linkFound(w, "TL", task, saved)).toBe("linked");
    expect(await readTask(w, "TL", task)).toMatchObject({ state: "done" });
  });
});
