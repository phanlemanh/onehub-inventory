// Row ZL-3 (hop-thu-giao-va-quyen, E13): which number is surely the owner's. The hours that settle it come from three places a story of
// today does not have: a database from before 074, another Zalo account of the brokerage, and a conversation that was swept.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { card, claim, confirm, find, lock, owner, ownSide, sent } from "./giao-goi-world";
import { age, DAY, doors, stranger } from "./giao-world";
import { migrate } from "./helpers";
import {
  as,
  bring,
  connect,
  contact,
  disconnect,
  HASH,
  HASH_2,
  inbox,
  message,
  one,
  phones,
  poll,
  rows,
  send,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const [Q, P, K1, K2] = ["0900000001", "0900000002", "0900000003", "0900000004"];
const NONE = { why: "no-sure-number" };

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const keep = (w: World) => {
  worlds.push(w);
  return w;
};
const make = async (suffix: string) => keep(await inbox(`so_chac_${suffix}`));
/** The database as ZL-4 leaves it: no 074 yet, and nobody has connected. */
const before = async (suffix: string) =>
  keep(await world(`so_chac_${suffix}_${process.pid}`, undefined, 73));

const reconnect = async (w: World, account: string) => {
  await disconnect(w);
  await connect(w, account);
};
/** X writes to the account the brokerage has now. */
const writesTo = async (w: World, account: string, user = "x", text = "Chào sàn") => {
  await bring(w, await message(w, user, text, { account }));
  const { id } = await one<{ id: string }>(
    w,
    "select id from conversations where zalo_user = $1 and account = $2",
    [user, account],
  );
  return id;
};
/** The number is looked up and shows nobody; the three digits of the one the dialog would give then, or why it gives none. */
const offered = async (w: World, talk: string, contactId: string, phone: string) => {
  await find(w, contactId, phone, null);
  const { tail, why } = await card(w, "TL", talk);
  return tail ? { tail } : { why };
};

describe("gio cua tin", () => {
  it("the last message is the brokerage's own: the dialog asks about the last one they wrote", async () => {
    const w = await make("tin_cuoi");
    const { A } = await owner(w, Q!);
    const talk = await stranger(w, "x");
    await age(w, 7200);
    await poll(w);
    const { taskId } = await send(w, "TL", talk, "Anh chị là chủ căn nào ạ?");
    await poll(w, { claims: [taskId] });
    await poll(w, {
      results: [{ taskId, outcome: "done", kind: "send-text", messageRef: "ra-1" }],
    });
    await claim(w, "TL", talk, Q!);
    await find(w, A, Q!, null);
    const wrote = await rows<{ kind: string; at: Date }>(
      w,
      "select kind, wrote_at as at from conversation_entries where conversation_id = $1 order by seq",
      [talk],
    );
    expect(wrote.map((e) => e.kind)).toEqual(["in", "out"]);
    const { wroteAt } = await card(w, "TL", talk);
    expect(Date.parse(wroteAt!), "dialog does not ask about this Zalo account").toBe(
      wrote[0]!.at.getTime(),
    );
  });
});

describe("san doi so Zalo", () => {
  it.each([
    ["the conversation of the former account is still there", false, HASH_2],
    ["it is there, and the brokerage goes back to the former account", false, HASH],
    ["it was swept", true, HASH_2],
    ["it was swept, and the brokerage goes back to the former account", true, HASH],
  ])("a number given on the former account is not sure: %s", async (_, isSwept, last) => {
    const w = await make(`doi_${isSwept}_${last === HASH}`);
    await age(w, DAY);
    await stranger(w, "x");
    await age(w, DAY);
    const A = await contact(w, [P!]);
    await unit(w, "LA", A);
    await ownSide(w);
    await age(w, (isSwept ? 32 : 2) * DAY);
    await poll(w);
    const left = await rows(w, "select 1 from conversations where zalo_user = 'x'");
    expect(left).toHaveLength(isSwept ? 0 : 1);
    await reconnect(w, HASH_2);
    if (last === HASH) {
      await age(w, DAY);
      await reconnect(w, HASH);
    }
    await age(w, DAY);
    const talk = await writesTo(w, last);
    await claim(w, "TL", talk, P!);
    expect(
      await offered(w, talk, A, P!),
      "number given before the account change passed as old",
    ).toEqual(NONE);
  });
});

describe("cuoc bat dau truoc lan doi", () => {
  it("keeps its own mark: a number written before they first wrote is sure, though the brokerage changed and came back", async () => {
    const w = await make("giu_moc");
    await age(w, DAY);
    const A = await contact(w, [Q!]);
    await unit(w, "LA", A);
    await ownSide(w);
    await age(w, DAY);
    const talk = await writesTo(w, HASH);
    await age(w, DAY);
    await reconnect(w, HASH_2);
    await age(w, DAY);
    await reconnect(w, HASH);
    await claim(w, "TL", talk, Q!);
    expect(await offered(w, talk, A, Q!), "the change took back an older number").toEqual({
      tail: "001",
    });
  });
});

describe("san da noi tu truoc 074", () => {
  /** Connected, then an owner is put in the book, then 074 runs, and only then does X write. */
  const release = async (suffix: string, again?: string) => {
    const w = await before(suffix);
    await connect(w);
    if (again) await reconnect(w, again);
    const A = await contact(w, [Q!]);
    await unit(w, "LA", A);
    migrate(w.db.name);
    await ownSide(w);
    await age(w, DAY);
    const talk = await writesTo(w, again ?? HASH);
    await claim(w, "TL", talk, Q!);
    return { w, A, talk };
  };

  it("connected once: a number typed after that and before they wrote is sure", async () => {
    const { w, A, talk } = await release("mot_lan");
    expect(await offered(w, talk, A, Q!)).toEqual({ tail: "001" });
  });

  it.each([
    ["another account", HASH_2],
    ["the same account", HASH],
  ])(
    "connected twice, %s: the same number is not sure, and the right person still opens",
    async (_, account) => {
      const { w, A, talk } = await release(`hai_lan_${account === HASH}`, account);
      expect(await offered(w, talk, A, Q!), "unknown history read as never changed").toEqual(NONE);
      await find(w, A, Q!, "x");
      expect(await lock(w, "TL", talk)).toEqual({ reminder: "late-number" });
      expect(await sent(w, "LA", talk)).toBe("sent");
    },
  );

  it("the columns are empty at a channel that is connected: read as changed", async () => {
    const { w, A, talk } = await release("de_trong");
    await w.db.owner.query("alter table messaging_channels disable trigger user");
    await w.db.owner.query("update messaging_channels set account_changed_at = null");
    await w.db.owner.query("alter table messaging_channels enable trigger user");
    expect(await offered(w, talk, A, Q!), "unknown history read as never changed").toEqual(NONE);
  });

  it("a contact last changed before they wrote has a sure number, one changed after has not", async () => {
    for (const isLate of [false, true]) {
      const w = await before(`sua_cuoi_${isLate}`);
      await connect(w);
      const A = await contact(w, [Q!]);
      await unit(w, "LA", A);
      const talk = await writesTo(w, HASH);
      if (isLate)
        await as(w, "TL", (c) =>
          c.query(
            "update contacts set notes = 'x', updated_at = clock_timestamp(), updated_by = $2, version = version + 1 where id = $1",
            [A, w.id.TL],
          ),
        );
      migrate(w.db.name);
      await ownSide(w);
      await claim(w, "TL", talk, Q!);
      expect(await offered(w, talk, A, Q!)).toEqual(isLate ? NONE : { tail: "001" });
    }
  });
});

describe("cung mot so o hai ben gop", () => {
  it.each([
    ["the owner's side had it first", true],
    ["the other side had it first", false],
  ])("%s: sure only by the hour of the side that owns the unit", async (_, isOwnFirst) => {
    for (const isOwnerKept of [true, false]) {
      const w = await make(`gop_${isOwnFirst}_${isOwnerKept}`);
      const own = await contact(w, isOwnFirst ? [K1!, P!] : [K1!]);
      const other = await contact(w, isOwnFirst ? [K2!] : [K2!, P!]);
      await unit(w, "LA", own);
      await ownSide(w);
      await age(w, 10 * DAY);
      const talk = await stranger(w, "x");
      await age(w, DAY);
      // The later side has it now, and the owner is left with that number alone.
      await phones(w, isOwnFirst ? other : own, isOwnFirst ? [K2!, P!] : [K1!, P!]);
      await phones(w, own, [P!]);
      if (isOwnerKept) await doors(w).merge(other, own);
      else await doors(w).merge(own, other);
      await claim(w, "TL", talk, P!);
      const kept = isOwnerKept ? own : other;
      expect(await offered(w, talk, kept, P!), "merged contact lent its number time").toEqual(
        isOwnFirst ? { tail: "002" } : NONE,
      );
    }
  });
});

describe("gioi han ghi tren the", () => {
  it("day 31: nothing of them is left anywhere; day 40: the number they gave passes as the owner's", async () => {
    const w = await make("ngay_40");
    await age(w, DAY);
    await bring(w, await message(w, "ma-nguoi-la-40", "chuoi-tin-la-40"));
    await age(w, DAY);
    const A = await contact(w, [P!]);
    await unit(w, "LA", A);
    await ownSide(w);
    const traces = async () => {
      const tables = await rows<{ name: string }>(
        w,
        "select quote_ident(relname) as name from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace",
      );
      const found = [];
      for (const { name } of tables) {
        const { n } = await one<{ n: number }>(
          w,
          `select count(*)::int as n from ${name} t where t::text ~ 'ma-nguoi-la-40|chuoi-tin-la-40'`,
        );
        if (n > 0) found.push(name);
      }
      return found.sort();
    };
    expect(await traces(), "nothing there to forget").toEqual([
      "conversation_entries",
      "conversations",
      "messaging_tasks",
    ]);
    // The service speaks up every second; here on day 3, when it gives up asking Zalo who they are, and on day 31.
    await age(w, 2 * DAY);
    await poll(w);
    await age(w, 29 * DAY);
    await poll(w);
    expect(await traces(), "a trace of the stranger outlived 30 days").toEqual([]);

    await age(w, 9 * DAY);
    await bring(w, await message(w, "ma-nguoi-la-40", "chào lại"));
    const { id: talk } = await one<{ id: string }>(w, "select id from conversations");
    await claim(w, "TL", talk, P!);
    expect(await offered(w, talk, A, P!), "the limit on the card is another one").toEqual({
      tail: "002",
    });
    await confirm(w, "TL", talk, (await card(w, "TL", talk)).number);
    expect(await lock(w, "TL", talk)).toBeNull();
    expect(await sent(w, "LA", talk)).toBe("sent");
  });
});
