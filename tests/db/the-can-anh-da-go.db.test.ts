// Row ZL-7 (the-can-va-anh-chu-gui, E8): the one narrow question about a contact that was removed from the book, asked before their
// data is erased: which photos did they send. Nobody reads the conversation of a removed contact (migration 074), so the function
// has to say no by itself to everybody else and about everybody else, and to give keys and nothing beside them.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import {
  as,
  code,
  connect,
  contact,
  eraseContact,
  HASH_2,
  inbox,
  mergeContacts,
  one,
  removeContact,
  rows,
  talk,
  type Company,
} from "./hop-thu-world";
import { kept, photo } from "./the-can-anh-cua-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** Two owners who sent photos: the first has two, the second one. */
async function start(suffix: string) {
  const w = await inbox(`da_go_${suffix}`);
  worlds.push(w);
  const first = await talk(w);
  const second = await talk(w, "u2", "0900000002");
  const lines = [await photo(w), await photo(w)];
  const other = await photo(w, "u2");
  const keyOf = async (line: string) =>
    (
      await one<{ key: string }>(
        w,
        "select photo_key::text as key from conversation_entries where id = $1",
        [line],
      )
    ).key;
  return {
    w,
    owner: first.owner,
    keys: (await Promise.all(lines.map(keyOf))).sort(),
    second: second.owner,
    others: [await keyOf(other)],
  };
}
const ask = async (w: World, who: Person, id: string, company: Company = "A") =>
  (
    await as(
      w,
      who,
      (c) => c.query("select key::text from app.photo_keys_of_removed_contact($1) as key", [id]),
      company,
    )
  ).rows
    .map((row) => (row as { key: string }).key)
    .sort();

describe("the photos of a removed contact", () => {
  it("whoever may erase them reads the keys, and nothing beside them; nothing is written", async () => {
    const { w, owner, keys } = await start("doc");
    await removeContact(w, owner);
    const all = () =>
      rows(
        w,
        `select (select md5(string_agg(e::text, ',' order by e.id)) from conversation_entries e) as lines,
                (select md5(string_agg(v::text, ',' order by v.id)) from conversations v) as talks,
                (select md5(string_agg(c::text, ',' order by c.id)) from contacts c) as contacts`,
      );
    const before = await all();
    expect(keys).toHaveLength(2);
    expect(await ask(w, "TL", owner)).toEqual(keys);
    expect(await all()).toEqual(before);
    const { returns } = await one<{ returns: string }>(
      w,
      "select pg_get_function_result('app.photo_keys_of_removed_contact(uuid)'::regprocedure) as returns",
    );
    expect(returns, "more than a key").toBe("SETOF uuid");
  });

  it("nobody else reads them: who may not erase, who leads a team at another company, nobody signed in", async () => {
    const { w, owner, keys } = await start("ai");
    await removeContact(w, owner);
    expect(await ask(w, "TL", owner), "the control: who may erase").toEqual(keys);
    for (const who of ["LA", "BA", "CA"] as const)
      expect(await ask(w, who, owner), "photos of a removed contact, by who may not erase").toEqual(
        [],
      );
    await joinB(w, "TL");
    expect(await ask(w, "TL", owner, "B"), "photos of a contact of another company").toEqual([]);
    const client = await w.pool.connect();
    const loose = await client
      .query("select * from app.photo_keys_of_removed_contact($1)", [owner])
      .then(({ rows: said }) => said, code)
      .finally(() => client.release());
    expect(loose, "nobody signed in").toBe("42501");
  });

  it("one who leads a team at both reads each company's own there, and none of the other's", async () => {
    const { w, owner, keys } = await start("hai_san");
    await connect(w, HASH_2, "B");
    await joinB(w, "TL");
    await removeContact(w, owner);
    const there = await contact(w, ["0900000007"], "B");
    const { key } = await one<{ key: string }>(
      w,
      `with talk as (
         insert into conversations (company_id, channel_id, account, zalo_user, contact_id, last_in_seq)
         select company_id, id, account, 'u1-b', $2, 1 from messaging_channels where company_id = $1 returning id, company_id
       )
       insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
       select company_id, id, 'in', 'photo', 'tin-cua-b', $3, $4, gen_random_uuid() from talk returning photo_key::text as key`,
      [w.B, there, kept("small-b"), kept("large-b")],
    );
    await as(
      w,
      "TL",
      (c) =>
        c.query(
          "update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1 where id = $1",
          [there, w.id.TL],
        ),
      "B",
    );
    // The same person with the same rights: only the company that is open tells the two answers apart.
    expect(await ask(w, "TL", owner, "A"), "the control: at the company of the contact").toEqual(
      keys,
    );
    expect(await ask(w, "TL", there, "B"), "the control: at the company of the contact").toEqual([
      key,
    ]);
    expect(await ask(w, "TL", owner, "B"), "photos of a contact of another company").toEqual([]);
    expect(await ask(w, "TL", there, "A"), "photos of a contact of another company").toEqual([]);
  });

  it("only of a contact that is removed: in the book their conversation is read as ever, and erased there is none", async () => {
    const { w, owner, keys, second, others } = await start("da_go");
    expect(await ask(w, "TL", owner), "photos of a contact still in the book").toEqual([]);
    await removeContact(w, owner);
    expect(await ask(w, "TL", owner)).toEqual(keys);
    expect(await ask(w, "TL", second), "photos of a contact still in the book").toEqual([]);
    await removeContact(w, second);
    expect(await ask(w, "TL", second)).toEqual(others);
    await eraseContact(w, owner);
    expect(await ask(w, "TL", owner)).toEqual([]);
  });

  it("of everybody merged into them, at any depth; the one merged away has none of their own", async () => {
    const { w, owner, keys, second, others } = await start("gop");
    const last = await contact(w, ["0900000009"]);
    await mergeContacts(w, owner, second);
    await mergeContacts(w, second, last);
    await removeContact(w, last);
    expect(await ask(w, "TL", last)).toEqual([...keys, ...others].sort());
    for (const gone of [owner, second]) expect(await ask(w, "TL", gone)).toEqual([]);
  });

  it("of a stranger saved as this contact", async () => {
    const { w, owner, keys } = await start("nguoi_la");
    await w.db.owner.query(
      "update conversations set saved_contact = contact_id, contact_id = null where contact_id = $1",
      [owner],
    );
    await removeContact(w, owner);
    expect(await ask(w, "TL", owner)).toEqual(keys);
  });
});
