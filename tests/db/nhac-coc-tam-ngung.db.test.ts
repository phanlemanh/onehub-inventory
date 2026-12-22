// DT-3 (hom-nay-nhac-coc-va-tam-ngung): the reminder marks read on a real Postgres, under the application's role inside
// withCompany (AC-3, AC-7). Cells thieu-moc-3-o and ai-xem-3-o of the matrix at the head of the record's evals.yaml.
// Test data only: names «[Tên]», no numbers.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";
import { withCompany } from "@/modules/identity/with-company";
import { readToday } from "@/modules/listings/today-read";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const NOW = new Date();

let w: World;
/** Another list agent of company A. */
let la2: string;
/** A person of company A who is both team lead and list agent. */
let tlla: string;
/** A list agent of company B. */
let lb: string;
/** LA's three units the reminders are about: Pending with no event, Pending entered 3 days ago, Hold entered 40 days ago. */
let p1: string;
let p2: string;
let h1: string;

const ago = (days: number) => `now() - make_interval(days => ${days})`;

async function member(companyId: string, email: string, roles: string[]): Promise<string> {
  const o = w.db.owner;
  const id = (
    await o.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
      [email],
    )
  ).rows[0]!.id;
  await o.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
    [companyId, id, roles],
  );
  return id;
}

/** Moves one of LA's Active units to `status`, entered into the inventory `entryDays` ago. */
async function move(id: string, status: "Pending" | "Hold", entryDays: number): Promise<void> {
  await w.db.owner.query(
    `update listings set standard_status = $2, original_entry_timestamp = ${ago(entryDays)} where id = $1`,
    [id, status],
  );
}

async function statusEvent(id: string, to: string, days: number): Promise<void> {
  await w.db.owner.query(
    `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles, occurred_at)
     values ($1, $2, 'StatusChanged', jsonb_build_object('standardStatus', jsonb_build_object('from', 'Active', 'to', $4::text)),
             $3, '{ListAgent}', ${ago(days)})`,
    [w.A, id, w.id.LA, to],
  );
}

async function call(id: string, outcome: string, days: number): Promise<void> {
  await w.db.owner.query(
    `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, called_at)
     values ($1, $2, $3, $4, '{ListAgent}', ${ago(days)})`,
    [w.A, id, outcome, w.id.LA],
  );
}

const todayOf = (userId: string, companyId: string) => {
  let out: Awaited<ReturnType<typeof readToday>> | undefined;
  return withCompany(w.pool, { userId, companyId }, async (c) => {
    out = await readToday(c, userId, NOW);
  }).then(() => out!);
};

/** LA's own Pending and Hold units, read as the table owner. */
async function laWaiting(): Promise<Set<string>> {
  const { rows } = await w.db.owner.query<{ id: string }>(
    `select id from listings where company_id = $1 and list_agent_user_id = $2 and standard_status in ('Pending', 'Hold')`,
    [w.A, w.id.LA],
  );
  return new Set(rows.map((r) => r.id));
}

beforeAll(async () => {
  w = await world(`nhac_coc_${process.pid}`);
  la2 = await member(w.A, "la2@example.test", ["ListAgent"]);
  tlla = await member(w.A, "tlla@example.test", ["TeamLead", "ListAgent"]);
  lb = await member(w.B, "lb3@example.test", ["ListAgent"]);
  await seedSampleInventory(w.db.owner, w.A, { id: w.id.LA, name: "[Tên] LA" });
  await seedSampleInventory(w.db.owner, w.B, { id: lb, name: "[Tên] LB" });
  const { rows } = await w.db.owner.query<{ id: string }>(
    `select id from listings where company_id = $1 and list_agent_user_id = $2 and standard_status = 'Active'
      order by id limit 3`,
    [w.A, w.id.LA],
  );
  [p1, p2, h1] = rows.map((r) => r.id) as [string, string, string];
  // p1: loaded by SQL, no event at all: counts from its entry day, 9 days ago (Hỏi-2).
  await move(p1, "Pending", 9);
  // p2: entered Pending 3 days ago; its entry day long ago must not count.
  await move(p2, "Pending", 400);
  await statusEvent(p2, "Pending", 3);
  // h1: entered Hold 40 days ago; a newer no-answer call does not reset the clock (Hỏi-3).
  await move(h1, "Hold", 400);
  await statusEvent(h1, "Hold", 40);
  await call(h1, "NoAnswer", 1);
  // Units of the other people in the same states and ages, so a rule without the holder filter would show them.
  for (const [who, company] of [
    [la2, w.A],
    [tlla, w.A],
  ] as const) {
    await w.db.owner.query(
      `update listings set list_agent_user_id = $1, standard_status = 'Hold', original_entry_timestamp = ${ago(90)}
        where id in (select id from listings where company_id = $2 and standard_status = 'Active'
                      and list_agent_user_id <> $3 order by id limit 2)`,
      [who, company, w.id.LA],
    );
  }
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("reminder marks on Postgres (DT-3)", () => {
  it("thieu-moc-3-o", async () => {
    const mine = await asPerson(w, "LA", w.A, (c) => readToday(c, w.id.LA, NOW));
    const frame = mine.queue.reminders;
    expect(frame, "thieu-moc-3-o: no reminder frame").toBeDefined();
    const byId = new Map(frame!.items.map((i) => [i.listing.id, i]));

    // 1. A unit loaded by SQL with no event counts from its entry day.
    expect(byId.get(p1), "pending listing without a status event dropped from Today").toMatchObject(
      {
        status: "Pending",
        days: 9,
      },
    );
    // The event into the current status wins over the entry day; the no-answer call is not a mark.
    expect(byId.has(p2), "thieu-moc-3-o: an old entry day beat a newer status event").toBe(false);
    expect(byId.get(h1), "no-answer call reset the reminder clock").toMatchObject({
      status: "Hold",
      days: 40,
    });
    const waiting = await laWaiting();
    expect(frame!.kept, "thieu-moc-3-o: kept is not LA's Pending and Hold units").toBe(
      waiting.size,
    );
    expect(frame!.asked, "thieu-moc-3-o: p2 not counted as asked").toBeGreaterThanOrEqual(1);

    // 2. Another list agent of the same company sees their own frame, unchanged by LA's units.
    const other = await todayOf(la2, w.A);
    const theirs = other.queue.reminders?.items.map((i) => i.listing.listAgentKey) ?? [];
    expect(theirs.length, "thieu-moc-3-o: la2 has no reminder of their own").toBeGreaterThan(0);
    expect(new Set(theirs)).toEqual(new Set([la2]));

    // 3. The marks are read only for the viewer's own Pending and Hold units.
    const asked: string[][] = [];
    await asPerson(w, "LA", w.A, async (c) => {
      const spy: DbClient = {
        release: () => c.release(),
        query: (text, params) => {
          if (/from (listing_events|owner_calls)/.test(text)) asked.push(params?.[0] as string[]);
          return c.query(text, params);
        },
      };
      await readToday(spy, w.id.LA, NOW);
    });
    expect(asked, "thieu-moc-3-o: marks read twice per Today").toHaveLength(2);
    for (const ids of asked) expect(new Set(ids)).toEqual(waiting);
  });

  it("ai-xem-3-o", async () => {
    const leak = new Set([p1, p2, h1]);
    const cells: [string, () => Promise<Awaited<ReturnType<typeof readToday>>>][] = [
      ["ListAgent khác", () => todayOf(la2, w.A)],
      ["TeamLead và ListAgent", () => todayOf(tlla, w.A)],
      ["sàn khác", () => todayOf(lb, w.B)],
    ];
    expect(cells).toHaveLength(3);
    for (const [who, read] of cells) {
      const today = await read();
      for (const i of today.queue.reminders?.items ?? [])
        expect(leak.has(i.listing.id), `reminder of [Tên] LA shown to ${who}`).toBe(false);
    }
  });
});
