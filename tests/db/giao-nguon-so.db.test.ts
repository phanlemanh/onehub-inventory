// Row ZL-3 (hop-thu-giao-va-quyen, eval E6), migration 074 on this lane's Postgres: for whom each number of a contact was typed and
// when, whose unit is whose after a merge, and what the rows of before 074 can still tell. Whoever cannot be told apart has no side:
// that locks sending, and never opens it.
//   «nguon cua so» — the source of a number through every change of a contact, at the real doors.
//   «ben cua can» — the side of a unit: typed by a person, opened by a merge, owned by both.
//   «kenh doi so» — when the brokerage's number was first connected and first changed.
//   «du lieu cu» — a database stopped at 073, filled, then migrated.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { ask, doors } from "./giao-world";
import { migrate } from "./helpers";
import {
  as,
  channel,
  connect,
  contact,
  conversationOf,
  disconnect,
  HASH,
  HASH_2,
  inbox,
  one,
  own,
  phones,
  PHONE,
  recognise,
  rows,
  talk,
  unit,
  send,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const [P1, P2, P3] = [PHONE, "0900000002", "0900000003"];

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`giao_${suffix}`);
  worlds.push(w);
  return w;
}
/** The database as ZL-4 leaves it, connected and still without 074. */
async function before(suffix: string): Promise<World> {
  const w = await world(`giao_cu_${suffix}_${process.pid}`, undefined, 73);
  worlds.push(w);
  await connect(w);
  return w;
}

type Source = { phone: string | null; side: string | null; entered: string; id: string };
const sources = (w: World, id: string) =>
  rows<Source>(
    w,
    `select id, phone, side, entered_at::text as entered from contact_numbers where contact_id = $1
      order by phone nulls last, side nulls last, entered_at`,
    [id],
  );
/** «number side», with the names given; «gone» for a number taken off, «?» for a side nobody can tell. */
const told = async (w: World, id: string, names: Record<string, string>) =>
  (await sources(w, id))
    .map((s) => `${s.phone ?? "gone"} ${s.side === null ? "?" : (names[s.side] ?? s.side)}`)
    .sort();
const sideOf = async (w: World, owner: string, listing: string, names: Record<string, string>) => {
  const { side } = await one<{ side: string | null }>(
    w,
    "select side from listing_owners where contact_id = $1 and listing_id = $2 and removed_at is null",
    [owner, listing],
  );
  return side === null ? "?" : (names[side] ?? side);
};
const mergedAt = async (w: World, id: string) =>
  (await one<{ at: string }>(w, "select removed_at::text as at from contacts where id = $1", [id]))
    .at;

describe("nguon cua so", () => {
  it("added, one replaced, one taken off and typed again: a number that stays keeps its hour", async () => {
    const w = await make("so_doi");
    const a = await contact(w, [P1, P2]);
    const names = { [a]: "a" };
    const first = await sources(w, a);
    expect(await told(w, a, names), "untouched number lost its origin").toEqual([
      `${P1} a`,
      `${P2} a`,
    ]);

    await phones(w, a, [P1, P3]);
    expect(await told(w, a, names), "untouched number lost its origin").toEqual([
      `${P1} a`,
      `${P3} a`,
      "gone a",
    ]);
    // The list was written again; the number that stayed is the same row, to the microsecond.
    expect((await sources(w, a))[0], "untouched number lost its origin").toEqual(first[0]);

    await phones(w, a, [P2, P1, P3]);
    expect(await told(w, a, names)).toEqual([`${P1} a`, `${P2} a`, `${P3} a`, "gone a"]);
    const again = (await sources(w, a)).find((s) => s.phone === P2)!;
    expect(again.id).not.toBe(first[1]!.id);
    expect(again.entered > first[1]!.entered, "edited number kept its origin").toBe(true);
    // No digit of a number that was taken off is kept.
    expect(
      await rows(
        w,
        "select 1 from contact_numbers where gone_at is not null and phone is not null",
      ),
    ).toEqual([]);
  });

  it("a change of the name or the note writes nothing here", async () => {
    const w = await make("so_ten");
    const a = await contact(w, [P1]);
    const first = await sources(w, a);
    await as(w, "TL", (c) =>
      c.query("update contacts set notes = 'x', version = version + 1 where id = $1", [a]),
    );
    expect(await sources(w, a)).toEqual(first);
  });

  it.each([
    ["the older one is kept", false],
    ["the younger one is kept", true],
  ])("merged, %s: each number stays with the side it was typed for", async (_, younger) => {
    const w = await make(`gop_${younger ? "b" : "a"}`);
    const a = await contact(w, [P1]);
    const b = await contact(w, [P2]);
    const names = { [a]: "a", [b]: "b" };
    const [from, into] = younger ? [a, b] : [b, a];
    const hours = [...(await sources(w, a)), ...(await sources(w, b))].map((s) => s.entered).sort();
    await doors(w).merge(from, into);
    expect(await told(w, into, names)).toEqual([`${P1} a`, `${P2} b`]);
    expect((await sources(w, into)).map((s) => s.entered).sort()).toEqual(hours);
    expect(await sources(w, from)).toEqual([]);
  });

  it("merged twice in a row, then a number typed on the one that is kept", async () => {
    const w = await make("gop_hai");
    const a = await contact(w, [P1]);
    const b = await contact(w, [P2]);
    const c = await contact(w, [P3]);
    const names = { [a]: "a", [b]: "b", [c]: "c" };
    await doors(w).merge(c, b);
    await doors(w).merge(b, a);
    expect(await told(w, a, names)).toEqual([`${P1} a`, `${P2} b`, `${P3} c`]);
    await phones(w, a, [P1, P2, P3, "0900000004"]);
    expect(await told(w, a, names)).toEqual([`${P1} a`, `${P2} b`, `${P3} c`, "0900000004 a"]);
  });

  it("the same number on both sides is there once for each side, and goes from both", async () => {
    const w = await make("cung_so");
    const a = await contact(w, [P1, P2]);
    const b = await contact(w, [P3]);
    const names = { [a]: "a", [b]: "b" };
    // Two contacts may not share a key; the second number of one may be the only number of the other.
    await phones(w, b, [P3, P2]);
    await doors(w).merge(b, a);
    expect(await told(w, a, names)).toEqual([`${P1} a`, `${P2} a`, `${P2} b`, `${P3} b`].sort());
    await phones(w, a, [P1, P3]);
    expect((await told(w, a, names)).sort()).toEqual(
      [`${P1} a`, `${P3} b`, "gone a", "gone b"].sort(),
    );
  });

  it("erased: nothing of the contact is left, nor of whoever was merged into it", async () => {
    const w = await make("xoa");
    const a = await contact(w, [P1]);
    const b = await contact(w, [P2]);
    await doors(w).merge(b, a);
    const { version } = await one<{ version: number }>(
      w,
      "select version from contacts where id = $1",
      [a],
    );
    expect(
      await ask(w, "TL", "select code from app.erase_contact($1, $2, current_date - 1)", [
        a,
        version,
      ]),
    ).toEqual({ code: "ok" });
    expect(await rows(w, "select 1 from contact_numbers")).toEqual([]);
  });
});

describe("ben cua can", () => {
  it("typed with a number: the side that number was typed for", async () => {
    const w = await make("can_go");
    const { addOwner, merge } = doors(w);
    const a = await contact(w, [P1]);
    const b = await contact(w, [P2]);
    const names = { [a]: "a", [b]: "b" };
    const free = () =>
      one<{ id: string }>(
        w,
        `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
         values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên]') returning id`,
        [w.A, w.id.LA],
      ).then((r) => r.id);
    const [u1, u2, u3, u4] = [await free(), await free(), await free(), await free()];
    await addOwner(u1, P1);
    expect(await sideOf(w, a, u1, names)).toBe("a");
    await merge(b, a);
    await addOwner(u2, P1);
    await addOwner(u3, P2);
    expect(await sideOf(w, a, u2, names)).toBe("a");
    expect(await sideOf(w, a, u3, names)).toBe("b");
    // A number typed after the merge says nothing of which of the two it is.
    await phones(w, a, [P1, P2, P3]);
    await addOwner(u4, P3);
    expect(await sideOf(w, a, u4, names), "late number chose the side of a unit").toBe("?");
    const without = (id: string) =>
      ask<{ s: string | null }>(w, "TL", "select app.contact_number_side($1, null) as s", [id]);
    expect((await without(a)).s).toBeNull();
    const alone = await contact(w, ["0900000005"]);
    expect((await without(alone)).s).toBe(alone);
    // Whoever may not record an owner is not told, not even that the number is there.
    await expect(
      ask(w, "BA", "select app.contact_number_side($1, $2) as s", [a, P1]),
    ).rejects.toMatchObject({ code: "42501" });
  });

  it.each([
    ["a", "b"],
    ["b", "a"],
  ])(
    "a merge keeping %s: units take the side they come from, one both owned loses it",
    async (keep) => {
      const w = await make(`can_gop_${keep}`);
      const { addOwner, merge } = doors(w);
      const a = await contact(w, [P1]);
      const b = await contact(w, [P2]);
      const names = { [a]: "a", [b]: "b" };
      const ua = await unit(w, "LA", a);
      const ub = await unit(w, "X", b);
      await w.db.owner.query("update listing_owners set side = null");
      await w.db.owner.query("delete from listing_owners");
      await addOwner(ua, P1);
      await addOwner(ub, P2);
      const both = (
        await one<{ id: string }>(
          w,
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
         values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên]') returning id`,
          [w.A, w.id.LA],
        )
      ).id;
      await addOwner(both, P1);
      await addOwner(both, P2);
      const [from, into] = keep === "a" ? [b, a] : [a, b];
      await merge(from, into);
      expect({
        ua: await sideOf(w, into, ua, names),
        ub: await sideOf(w, into, ub, names),
        both: await sideOf(w, into, both, names),
      }).toEqual({ ua: "a", ub: "b", both: "?" });
      // The side only ever goes: nobody writes another one.
      await expect(
        w.db.owner.query(
          "update listing_owners set side = $1 where listing_id = $2 and removed_at is null",
          [a, ub],
        ),
      ).rejects.toMatchObject({ code: "42501" });
    },
  );
});

describe("kenh doi so", () => {
  it("the first connection and the first change of number stay; the same number again is no change", async () => {
    const w = await make("kenh");
    const hours = async () => {
      const c = await one<{ first: string; changed: string }>(
        w,
        "select first_connected_at::text as first, account_changed_at::text as changed from messaging_channels where company_id = $1",
        [w.A],
      );
      return c;
    };
    const again = async (account: string) => {
      await disconnect(w);
      await connect(w, account);
      return hours();
    };
    const first = await hours();
    expect(first.first).not.toBeNull();
    expect(first.changed).toBe("infinity");
    expect(await again(HASH)).toEqual(first);
    const changed = await again(HASH_2);
    expect(changed.first).toBe(first.first);
    expect(changed.changed).not.toBe("infinity");
    expect(await again(HASH), "back to the first number").toEqual(changed);
  });
});

describe("du lieu cu", () => {
  const lookups = (w: World, user: string) =>
    rows<{ phone: string; at: string }>(
      w,
      `select n.phone, l.first_at::text as at from number_lookups l join contact_numbers n on n.id = l.number_id
        join conversations v on v.id = l.conversation_id where v.zalo_user = $1 order by n.phone`,
      [user],
    );
  const hourOf = async (w: World, id: string) =>
    one<{ created: string; updated: string | null }>(
      w,
      "select created_at::text as created, updated_at::text as updated from contacts where id = $1",
      [id],
    );

  it("never merged: the last change is the hour, every number found, nobody locked out", async () => {
    const w = await before("mot_minh");
    const { owner, listing } = await talk(w);
    const other = await talk(w, "u2", P2);
    await phones(w, other.owner, [P2, P3]);
    migrate(w.db.name);
    const names = { [owner]: "a", [other.owner]: "b" };
    expect(await told(w, owner, names)).toEqual([`${P1} a`]);
    expect((await sources(w, owner))[0]!.entered, "existing owner locked out").toBe(
      (await hourOf(w, owner)).created,
    );
    // Whoever was ever edited may have lost a number: one line says so, without a digit.
    expect(await told(w, other.owner, names)).toEqual([`${P2} b`, `${P3} b`, "gone b"]);
    const { updated } = await hourOf(w, other.owner);
    for (const s of (await sources(w, other.owner)).filter((x) => x.phone))
      expect(s.entered).toBe(updated);
    expect(await lookups(w, "u1")).toEqual([{ phone: P1, at: "-infinity" }]);
    expect(await lookups(w, "u2")).toEqual([
      { phone: P2, at: "-infinity" },
      { phone: P3, at: "-infinity" },
    ]);
    expect((await conversationOf(w, "u1"))["stood_before"]).toBe(owner);
    expect(await sideOf(w, owner, listing, names)).toBe("a");
  });

  it("a number changed before 074 is still closed as in ZL-2", async () => {
    const w = await before("doi_so");
    const { owner } = await talk(w);
    await phones(w, owner, [P2]);
    const locked = (await conversationOf(w, "u1"))["phone_changed_at"];
    expect(locked).not.toBeNull();
    migrate(w.db.name);
    expect((await conversationOf(w, "u1"))["phone_changed_at"]).toEqual(locked);
  });

  it("merged once and untouched since: both sides are told, and it is looked up again", async () => {
    const w = await before("gop_sach");
    const a = await talk(w);
    const b = await talk(w, "u2", P2);
    const names = { [a.owner]: "a", [b.owner]: "b" };
    const both = await unit(w, "LA", a.owner);
    await own(w, b.owner, both);
    await doors(w).merge(b.owner, a.owner);
    const later = await unit(w, "LA", a.owner);
    migrate(w.db.name);
    expect(await told(w, a.owner, names)).toEqual([`${P1} a`, `${P2} b`]);
    // Its own number stood there before the merge; how long before, nobody knows.
    expect((await sources(w, a.owner))[0]!.entered < (await mergedAt(w, b.owner))).toBe(true);
    expect({
      a: await sideOf(w, a.owner, a.listing, names),
      b: await sideOf(w, a.owner, b.listing, names),
      both: await sideOf(w, a.owner, both, names),
      later: await sideOf(w, a.owner, later, names),
    }).toEqual({ a: "a", b: "b", both: "?", later: "?" });
    for (const user of ["u1", "u2"]) {
      expect(await lookups(w, user)).toEqual([]);
      expect(
        (await conversationOf(w, user))["stood_before"],
        "existing person not seen at a merged owner",
      ).toBe(a.owner);
      // What it is for: who stood there before the row came is not taken for proven, and nothing goes to them until a lookup.
      const { id } = (await conversationOf(w, user)) as { id: string };
      const { r } = await ask<{ r: { why?: string } }>(
        w,
        "TL",
        "select app.conversation_lock($1) as r",
        [id],
      );
      expect(r.why, "open since before the row, after a merge").toBe("merged");
      expect(await send(w, "LA", id, "chào"), "sent after a merge without a lookup").toEqual({
        why: "locked",
      });
    }
  });

  it("merged and edited, merged twice, merged through another: what cannot be told has no side", async () => {
    const w = await before("gop_ban");
    const { merge } = doors(w);
    const a = await contact(w, [P1]);
    const b = await contact(w, [P2]);
    await merge(b, a);
    await phones(w, a, [P1, P2, P3]);
    const [c, d, e] = [
      await contact(w, ["0900000011"]),
      await contact(w, ["0900000012"]),
      await contact(w, ["0900000013"]),
    ];
    await merge(d, c);
    await merge(e, c);
    const [f, g, h] = [
      await contact(w, ["0900000021"]),
      await contact(w, ["0900000022"]),
      await contact(w, ["0900000023"]),
    ];
    await merge(h, g);
    await merge(g, f);
    migrate(w.db.name);
    const names = {
      [a]: "a",
      [b]: "b",
      [c]: "c",
      [d]: "d",
      [e]: "e",
      [f]: "f",
      [g]: "g",
      [h]: "h",
    };
    expect(await told(w, a, names)).toEqual([`${P1} ?`, `${P2} b`, `${P3} ?`, "gone ?"]);
    expect(await told(w, c, names)).toEqual([
      "0900000011 ?",
      "0900000012 d",
      "0900000013 e",
      "gone ?",
    ]);
    expect(await told(w, f, names)).toEqual(["0900000021 f", "0900000022 ?", "0900000023 h"]);
  });

  it("channels: never connected, connected once, connected again", async () => {
    const w = await before("kenh");
    await connect(w, "tai-khoan-b", "B");
    const { id: C } = await one<{ id: string }>(
      w,
      "insert into companies (name) values ('[Sàn C]') returning id",
    );
    await w.db.owner.query("insert into messaging_channels (company_id) values ($1)", [C]);
    await disconnect(w);
    await connect(w);
    expect([(await channel(w)).generation, (await channel(w, "B")).generation]).toEqual([2, 1]);
    migrate(w.db.name);
    const got = await rows<Record<string, unknown>>(
      w,
      `select company_id, first_connected_at is not null as first, account_changed_at = 'infinity' as never,
              account_changed_at = first_connected_at as at_once from messaging_channels`,
    );
    const of = (company: string) => {
      const { first, never, at_once } = got.find((r) => r["company_id"] === company)!;
      return { first, never, at_once };
    };
    expect(of(w.A), "unknown history read as never changed").toEqual({
      first: true,
      never: false,
      at_once: true,
    });
    expect(of(w.B)).toEqual({ first: true, never: true, at_once: false });
    expect(of(C)).toEqual({ first: false, never: null, at_once: null });
  });

  it("the first connection is not later than the oldest conversation or task still there", async () => {
    const w = await before("kenh_cu");
    await connect(w);
    await talk(w);
    await disconnect(w);
    await connect(w);
    // What is left is older than anything the channel itself remembers.
    await w.db.owner.query("alter table conversation_entries disable trigger user");
    await w.db.owner.query("alter table conversations disable trigger user");
    await w.db.owner.query("alter table messaging_tasks disable trigger user");
    for (const [table, columns] of [
      ["conversations", ["started_at", "last_entry_at"]],
      ["messaging_tasks", ["placed_at", "granted_at", "ended_at"]],
    ] as const)
      await w.db.owner.query(
        `update ${table} set ${columns.map((c) => `${c} = ${c} - interval '40 days'`).join(", ")}`,
      );
    for (const table of ["conversation_entries", "conversations", "messaging_tasks"])
      await w.db.owner.query(`alter table ${table} enable trigger user`);
    migrate(w.db.name);
    const { isEarly } = await one<{ isEarly: boolean }>(
      w,
      `select c.first_connected_at <= least((select min(started_at) from conversations), (select min(placed_at) from messaging_tasks)) as "isEarly"
         from messaging_channels c where c.company_id = $1`,
      [w.A],
    );
    expect(isEarly, "connected for the first time after somebody wrote").toBe(true);
    // One that connects only now is like a new brokerage: nothing to doubt, and the hour is this one.
    await connect(w, "tai-khoan-b", "B");
    const { isNew, never } = await one<{ isNew: boolean; never: boolean }>(
      w,
      `select first_connected_at > now() - interval '5 minutes' as "isNew", account_changed_at = 'infinity' as never
         from messaging_channels where company_id = $1`,
      [w.B],
    );
    expect({ isNew, never }, "a brokerage that never connected is read as changed").toEqual({
      isNew: true,
      never: true,
    });
  });

  it("an owner of before 074 is recognised again as before", async () => {
    const w = await before("nhan_lai");
    const { owner, conversation } = await talk(w);
    migrate(w.db.name);
    expect(await recognise(w, "LA", owner, P1, "u1")).toBe(conversation);
  });
});
