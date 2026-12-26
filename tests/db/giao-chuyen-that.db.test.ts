// Row ZL-3 (hop-thu-giao-va-quyen, E7), migration 076: the second half of Step 4 of the plan, event → facts. Every story of the pure
// rule is lived through the functions of the product: a message is brought, a number is looked up, two contacts are merged, a stranger
// is saved, a call is made. After each event every conversation is asked, and has to say what the rule says at that very moment.
// The first half, giao-su-kien.db.test.ts, writes the facts straight into the tables; a trigger that writes a wrong one shows only here.
// Left out: the stories in which 074 arrives (giao-nguon-so.db.test.ts) and in which thirty days pass (giao-tin-cu.db.test.ts).
import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as told from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/ca.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";

import { dropWorld, type World } from "./bang-quyen-world";
import { age, ask, erase } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  channel,
  connect,
  contact,
  disconnect,
  inbox,
  linkFound,
  lookUp,
  message,
  nobody,
  poll,
  removeContact,
  rows,
  saw,
} from "./hop-thu-world";
import { apart, luat, type Answer, type Facts } from "./khoa-chung";

vi.mock("server-only", () => ({}));

type Event = [string, ...string[]];
type Told = Facts & {
  firstZalo: Record<string, string | null>;
  zalo: Record<string, string | null>;
  log: { at: number; kind: string; args: string[] }[];
};
const { start, step, connected, story } = life as {
  start: (zalo: Told["firstZalo"]) => Told;
  step: (s: Told, event: Event) => Told | null;
  connected: (s: Told) => Told;
  story: (s: Told, ...events: Event[]) => Told;
};
const STORIES = (told.CASES as [string, Told, Event[], unknown][]).map(
  ([name, from, events]) => [name, story(from, ...events)] as const,
);
const ELSEWHERE = new Set(["release", "forget"]);
/** A number whose side is not known is one that stood in the book when 074 came: giao-tin-cu writes those. */
const isOlder = ({ args }: Told["log"][number]) =>
  args.some((arg) => arg !== null && typeof arg === "object");
const LIVED = STORIES.filter(([, s]) => !s.log.some((e) => ELSEWHERE.has(e.kind) || isOlder(e)));

let w: World;
beforeAll(async () => {
  w = await inbox("chuyen_that");
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** Everything of the inbox and of the book becomes so many minutes older; no trigger takes it for an event. */
async function minutes(n: number): Promise<void> {
  if (n <= 0) return;
  await w.db.owner.query("begin");
  await w.db.owner.query("set local session_replication_role = replica");
  await age(w, n * 60);
  const by = `make_interval(mins => ${n})`;
  await w.db.owner.query(`update contacts set removed_at = removed_at - ${by}`);
  await w.db.owner.query(
    `update listing_owners set created_at = created_at - ${by}, removed_at = removed_at - ${by}`,
  );
  await w.db.owner.query("commit");
}
async function empty(): Promise<void> {
  await w.db.owner.query("begin");
  await w.db.owner.query("set local session_replication_role = replica");
  for (const table of [
    "messaging_relations",
    "number_lookups",
    "conversation_viewers",
    "conversation_entries",
    "conversations",
    "messaging_tasks",
    "messaging_channel_codes",
    "messaging_channels",
    "contact_numbers",
    "listing_owners",
    "listings",
    "contacts",
  ])
    await w.db.owner.query(`delete from ${table}`);
  await w.db.owner.query("commit");
}

const accountOf = (n: number) => `tai-khoan-${n}`;
const COLUMNS = "company_id, contact_id, listing_id, contact_type, created_by, side";

/** One story: the names of the rule and the rows of the database they became. */
class Life {
  private readonly ids = new Map<string, string>();
  private readonly digits = new Map<string, string>();
  private readonly found = new Map<string, string>();
  private readonly keys = new Map<string, string>();
  constructor(private now: Told) {}

  private phone(value: string) {
    if (!this.digits.has(value))
      this.digits.set(value, `09000002${String(this.digits.size).padStart(2, "0")}`);
    return this.digits.get(value)!;
  }
  private id(contactName: string) {
    return this.ids.get(contactName)!;
  }
  private values(s: Told, c: string) {
    return [...new Set(luat.standingAt(s, c).map((n) => n.value!))];
  }
  /** The book tells contacts apart by their first number: one that is nobody else's first. */
  private keyOf(s: Told, c: string) {
    const theirs = [...this.keys].filter(([other]) => other !== c && luat.root(s, other) === other);
    const taken = new Set(theirs.filter(([other]) => !s.removed.includes(other)).map(([, k]) => k));
    const mine = this.values(s, c);
    const same = this.keys.get(c);
    return same !== undefined && mine.includes(same) ? same : mine.find((v) => !taken.has(v));
  }

  /** What has to happen first, because the book wants a first number for each contact: it is an event of the rule too. */
  private first(event: Event, after: Told): Event | null {
    const [kind, ...args] = event;
    const touched = {
      type: args[0],
      link: args[0],
      takeOff: args[0],
      edit: args[0],
      merge: args[1],
    }[kind];
    if (touched === undefined || this.keyOf(after, touched) !== undefined) return null;
    return ["type", touched, `#${touched}`];
  }

  private async write(s: Told, c: string) {
    const key = this.keyOf(s, c)!;
    const all = [key, ...this.values(s, c).filter((v) => v !== key)].map((v) => this.phone(v));
    this.keys.set(c, key);
    if (!this.ids.has(c)) {
      this.ids.set(c, await contact(w, all));
      return;
    }
    await as(w, "TL", (db) =>
      db.query(
        "update contacts set phones = $2, phone_key = $3, updated_by = $4, version = version + 1 where id = $1",
        [this.id(c), all.join(", "), all[0], w.id.TL],
      ),
    );
  }
  private async talk(person: string) {
    const [row] = await rows<{ id: string }>(
      w,
      "select id from conversations where zalo_user = $1 and account = $2",
      [`u-${person}`, accountOf(this.now.account)],
    );
    return row!.id;
  }
  private async see(value: string, contactId?: string) {
    // The service speaks up first: after the hours that went by it would be taken for gone.
    await poll(w);
    const { taskId, why } = await lookUp(
      w,
      "TL",
      this.phone(value),
      contactId ? { contactId } : {},
    );
    if (!taskId) throw new Error(`the lookup of ${value} is refused: ${why}`);
    const person = this.now.zalo[value];
    await carryOut(w, taskId, person ? saw(`u-${person}`, "none") : nobody);
    return taskId;
  }
  private async say(person: string, at: number, now: number) {
    const from = `u-${person}`;
    const text = await message(w, from, "Chào sàn", {
      account: accountOf(this.now.account),
      agoMs: Math.round((now - at) * 60_000),
    });
    await bring(w, text);
  }
  private async owns(c: string, listing: string, side: string | null) {
    await w.db.owner.query(
      `insert into listing_owners (${COLUMNS}) values ($1, $2, $3, 'Seller', $4, $5)`,
      [w.A, this.id(c), listing, w.id.TL, side && this.id(side)],
    );
  }

  private readonly doors: Record<string, (after: Told, ...args: string[]) => Promise<void>> = {
    write: (after, person) => this.say(person!, after.t, after.t),
    oldMessage: (after, person) => {
      const { startedAt } = after.convs.find((v) => v.id === `${person}${after.account}`)!;
      return this.say(person!, startedAt!, after.t);
    },
    type: (after, c) => this.write(after, c!),
    takeOff: (after, c) => this.write(after, c!),
    edit: async (after, c, old, next) => {
      // Taken off and typed again: two saves of the book, for one that changes nothing leaves nothing behind.
      if (old === next) await this.write(step(this.now, ["takeOff", c!, old!])!, c!);
      await this.write(after, c!);
    },
    save: async (after, person, c, value) => {
      const talk = await this.talk(person!);
      const isNew = after.convs.some((v) => v.saved === c);
      if (isNew) await this.write(after, c!);
      const { r } = await ask<{ r: string }>(w, "TL", "select app.messaging_claim($1, $2, $3) r", [
        talk,
        this.phone(value!),
        isNew ? this.id(c!) : null,
      ]);
      expect(r).toBe("saved");
    },
    claim: async (_, person, value) => {
      const { r } = await ask<{ r: string }>(w, "TL", "select app.messaging_claim($1, $2) r", [
        await this.talk(person!),
        this.phone(value!),
      ]);
      expect(r).toBe("corrected");
    },
    unit: async (after, c, value) => {
      const { id } = (
        await rows<{ id: string }>(
          w,
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
           values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên]') returning id`,
          [w.A, w.id.LA],
        )
      )[0]!;
      const { listing, side } = after.units.at(-1)!;
      this.ids.set(`listing ${listing}`, id);
      if (value === undefined) return this.owns(c!, id, side);
      await as(w, "TL", (db) =>
        db.query(
          `insert into listing_owners (${COLUMNS}) values ($1, $2, $3, 'Seller', $4, app.contact_number_side($2, $5))`,
          [w.A, this.id(c!), id, w.id.TL, this.phone(value)],
        ),
      );
    },
    share: (after, c) => {
      const { listing, side } = after.units.at(-1)!;
      return this.owns(c!, this.id(`listing ${listing}`), side);
    },
    unitOff: async (_, side) => {
      await w.db.owner.query(
        `update listing_owners set removed_at = now(), removed_by = $2 where removed_at is null and side is not distinct from $1`,
        [side ? this.id(side) : null, w.id.TL],
      );
    },
    // The statements of the door of Contacts, in its order and in one transaction; the door itself: giao-nguon-so.db.test.ts.
    merge: async (after, from, to) => {
      const key = this.keyOf(after, to!)!;
      const all = [key, ...this.values(after, to!).filter((v) => v !== key)];
      this.keys.set(to!, key);
      const by = w.id.TL;
      await as(w, "TL", async (db) => {
        await db.query(
          "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1",
          [this.id(from!), this.id(to!), by],
        );
        await db.query(
          "update contacts set phones = $2, phone_key = $3, updated_by = $4, version = version + 1 where id = $1",
          [this.id(to!), all.map((v) => this.phone(v)).join(", "), this.phone(key), by],
        );
        const { rows: links } = await db.query(
          "select listing_id from listing_owners where contact_id = $1 and removed_at is null",
          [this.id(from!)],
        );
        await db.query(
          "update listing_owners set removed_at = now(), removed_by = $2 where contact_id = $1 and removed_at is null",
          [this.id(from!), by],
        );
        for (const { listing_id } of links as { listing_id: string }[])
          await db.query(
            `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
             select $1, $2, $3, 'Seller', $4
              where not exists (select from listing_owners where contact_id = $2 and listing_id = $3 and removed_at is null)`,
            [w.A, this.id(to!), listing_id, by],
          );
      });
    },
    look: async (_, c, value) => void (await this.see(value!, this.id(c!))),
    find: async (_, value) => void this.found.set(value!, await this.see(value!)),
    link: async (after, c, value) => {
      await this.write(after, c!);
      const said = await linkFound(w, "TL", this.found.get(value!)!, this.id(c!));
      expect(["linked", "attached", "missed"]).toContain(said);
    },
    call: async (_, person) => {
      const talk = await this.talk(person!);
      const { r } = await ask<{ r: { number?: string; why?: string } }>(
        w,
        "TL",
        "select app.messaging_call_card($1) r",
        [talk],
      );
      expect(r.why, "the card").toBeUndefined();
      const { a } = await ask<{ a: object }>(
        w,
        "TL",
        "select app.messaging_confirm($1, $2, gen_random_uuid()) a",
        [talk, r.number],
      );
      expect(a).toEqual({ confirmed: true });
    },
    changeAccount: async (after) => {
      await disconnect(w);
      await connect(w, accountOf(after.account));
    },
    remove: async (_, c) => void (await removeContact(w, this.id(c!))),
    erase: (_, c) => erase(w, this.id(c!)),
    zalo: async () => {},
  };

  /** An event, and before it the one the book needs. */
  async live(event: Event): Promise<void> {
    if (event[0] === "erase" || event[0] === "remove") this.keys.delete(event[1]!);
    const after = step(this.now, event);
    if (!after) throw new Error(`cannot happen: ${event.join(" ")}`);
    const before = this.first(event, after);
    if (before) {
      await this.live(before);
      return this.live(event);
    }
    await minutes(after.t - this.now.t);
    // The person of a lookup is the one Zalo shows before this event; `zalo` itself is no event of the brokerage.
    const run = this.doors[event[0]];
    if (!run) throw new Error(`no door for ${event[0]}`);
    await run(after, ...event.slice(1));
    this.now = after;
    if (event[0] === "merge") this.keys.delete(event[1]!);
  }
  async connect(): Promise<void> {
    const after = connected(this.now);
    await minutes(after.t - this.now.t);
    await connect(w, accountOf(after.account));
    this.now = after;
  }

  /** What the database says of every conversation against what the rule says now. */
  async faults(): Promise<string[]> {
    const s = this.now;
    const names = new Map([...this.ids].map(([name, id]) => [id, name]));
    const values = new Map([...this.digits].map(([value, digits]) => [digits, value]));
    const numbers = new Map(
      (
        await rows<{ id: string; phone: string | null; side: string | null }>(
          w,
          "select id, phone, side from contact_numbers",
        )
      ).map((n) => {
        const mine = s.numbers.find(
          (x) =>
            x.goneAt === null &&
            n.phone !== null &&
            x.value === values.get(n.phone) &&
            x.typedFor === names.get(n.side ?? ""),
        );
        return [n.id, mine?.id ?? `«${n.phone} of ${names.get(n.side ?? "")}»`];
      }),
    );
    const said = await rows<{
      zalo_user: string;
      account: string;
      contact_id: string | null;
      ground: string | null;
      lock: { why: string; number: string | null; call: boolean } | null;
      sure: string[];
      reminder: boolean;
    }>(
      w,
      `select v.zalo_user, v.account, v.contact_id, app.messaging_ground(v.id) as ground, app.messaging_lock(v.id) as lock,
              array(select n::text from app.messaging_sure_numbers(v.id) n) as sure,
              app.messaging_reminder(v.id) as reminder from conversations v`,
    );
    const keyOf = (v: (typeof said)[number]) =>
      `${v.zalo_user.slice(2)}${v.account.slice("tai-khoan-".length)}`;
    const got = new Map(said.map((v) => [keyOf(v), v]));
    const out = [...got.keys()]
      .filter((id) => !s.convs.some((v) => v.id === id))
      .map((id) => `${id}: a conversation that should be gone`);
    for (const v of s.convs) {
      const row = got.get(v.id);
      if (!row) {
        out.push(`${v.id}: no conversation`);
        continue;
      }
      const here = row.contact_id && (names.get(row.contact_id) ?? row.contact_id);
      const should = v.contact === null ? null : luat.root(s, v.contact);
      if (here !== should) out.push(`${v.id}: stands at ${here} instead of ${should}`);
      const answer: Answer = {
        ground: row.ground,
        why: row.lock?.why ?? null,
        number: row.lock?.number ? (numbers.get(row.lock.number) ?? "?") : null,
        call: row.lock?.call ?? false,
        sure: row.sure.map((n) => numbers.get(n) ?? "?"),
        reminder: row.reminder,
      };
      out.push(...apart(s, v, answer).map((d) => `${v.id}: ${d}`));
    }
    return out;
  }
}

async function live(s: Told): Promise<string[]> {
  await empty();
  const one = new Life(start(s.firstZalo));
  let isConnected = false;
  const past: string[] = [];
  for (const { at, kind, args } of s.log) {
    if (!isConnected && at > s.connectedAt) {
      await one.connect();
      isConnected = true;
    }
    past.push([kind, ...args].join(" "));
    try {
      await one.live([kind, ...args]);
    } catch (err) {
      return [`${past.join(" · ")}: ${(err as Error).message.slice(0, 300)}`];
    }
    if (!isConnected) continue;
    const faults = await one.faults();
    if (faults.length > 0) return faults.map((f) => `${past.join(" · ")}: ${f}`);
  }
  return [];
}

it("the stories lived here are all but the ten of the other files", () => {
  expect([STORIES.length, LIVED.length]).toEqual([199, 189]);
});

/** What a story would show going wrong, in the words of the record. Every other story says only that the two disagree. */
const SHOWS: Record<string, string> = {
  "saved, not proven, merged, found": "found after the merge without its mark",
  "never saved, their number in a contact typed by hand": "found after the merge without its mark",
  "they write only after the merge":
    "found after the merge without its mark, or merged contact lent its number time",
  "a unit is recorded with a number typed after the merge, A kept":
    "late number chose the side of a unit",
  "a unit is recorded with a number typed after the merge, B kept":
    "late number chose the side of a unit",
  "gave an owner's number, found at a contact without a unit": "being found took back the claim",
  "the same person behind a new number": "plain number change got the merge lock",
  "the other person stands on the former account only": "old account attachment locked the owner",
  "the contact is taken out, a new one finds them": "moved conversation stayed locked",
  "the same after a merge that did not lock them": "moved conversation stayed locked",
  "the same after a merge that locked them": "moving the conversation lifted the merge lock",
  "never merged, a number typed a year after the change":
    "account change hid the reminder, or account change locked the ordinary way",
  "merged, then a new account, carried number": "account change lifted the merge lock",
  "the same, their contact kept": "account change lifted the merge lock",
  "merged, then a new account, number added later": "account change lifted the merge lock",
  "a new account, then merged, carried number": "account change lifted the merge lock",
  "the same, found before they write there": "account change lifted the merge lock",
  "a new account, nobody is found, every number typed after the first connection":
    "number given before the account change passed as old",
  "a new account, then merged, number added later": "account change lifted the merge lock",
  "the same, found before they write": "account change lifted the merge lock",
  "proven at their own contact, then merged": "lookup lifted the merge lock",
  "and looked up once more after it: still locked": "late message left the unlock standing",
  "the number carried over shows them again": "carried number unlocked sending",
  "the same, and every number was looked up, B kept": "kept stranger can receive",
  "a number added after the merge shows them": "late number unlocked the stranger",
  "the own number is edited into theirs": "late number unlocked the stranger",
  "the own number is edited into another one of theirs": "late number unlocked the stranger",
  "the carried number is taken off and typed again": "late number unlocked the stranger",
  "the contact they were saved as goes into the owner": "merge verified a stranger",
  "the number given on the former account is not sure":
    "number given before the account change passed as old",
  "nor after the brokerage goes back to its first account":
    "number given before the account change passed as old",
  "the contact they were saved as is erased after the call: their conversation stays":
    "erasing another contact took the call with it",
  "and the one set aside stays set aside": "lost call reopened the impostor",
};
it("every story named here is lived", () => {
  const names = LIVED.map(([name]) => name);
  expect(Object.keys(SHOWS).filter((name) => !names.includes(name))).toEqual([]);
});

it.each(LIVED)("%s", { timeout: 60_000 }, async (name, s) => {
  expect(await live(s), SHOWS[name] ?? "the database and the rule disagree").toEqual([]);
  expect((await channel(w)).account).toBe(accountOf(s.account));
});
