// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1 and E3), migrations 083 and 084 on this lane's Postgres: a brokerage of two
// thousand buyers, all of them invited once. What a person opens the inbox with stays under a second, for a buyer's agent who
// looks after four hundred of them, a list agent who reads none, and the team lead who reads all.
import { appendFileSync } from "node:fs";

import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createPool, type DbClient } from "@/modules/identity/with-company";
import { readInbox } from "@/modules/messaging/conversation-store";
import { readRelations } from "@/modules/messaging/relation-store";

import { dropWorld, type World } from "./bang-quyen-world";
import { ABLE, as, poll, rows } from "./hop-thu-world";
import { buyerWorld, PERSON } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const MANY = 2000;
const HIS = 400;
const SOON_MS = 1000;
/** What Postgres takes one question to cost; from 100,000 on it compiles it first, and that alone is most of a second. */
const DEAR = 50_000;
/**
 * How often one read may call a function of ours. The clock of a busy machine lies; a rule asked once a line too often shows here.
 * Each bound lies between what the read needs (28,265, 1,018, 602 and 477 calls for the dearest role) and what it needed
 * when my_buyer_contacts asked who the session is for every contact and every rule planned itself at each call.
 * The marks have two bounds. Postgres looks each conversation's mark up through an index and asks for the company of the session at
 * every lookup, 6,187 times, instead of comparing two thousand conversations with every mark; that function reads one setting and
 * nothing else. All the others together need 15,174 calls, and none of them may hide behind it.
 */
const COMPANY = "app.current_company_id";
const CALLS: Record<string, number | { company: number; others: number }> = {
  "the inbox": 30_000,
  "the lines": 1_500,
  "the marks and who invited": { company: 7_194, others: 16_267 },
  given: 900,
  unclear: 800,
};

type Plan = { Plan: { "Total Cost": number } };

/** How often this transaction has asked for the company of the session, and called the other functions of ours. */
async function calls(c: DbClient): Promise<{ company: number; others: number }> {
  const { rows: found } = await c.query(
    `select coalesce(sum(calls) filter (where name = $1), 0)::int as company,
            coalesce(sum(calls) filter (where name <> $1), 0)::int as others
       from (select schemaname || '.' || funcname as name, calls from pg_stat_xact_user_functions) f`,
    [COMPANY],
  );
  return found[0] as { company: number; others: number };
}

const READS: Record<string, (c: DbClient) => Promise<unknown>> = {
  "the inbox": (c) => readInbox(c),
  "the lines": (c) => c.query("select id from conversation_entries order by seq desc limit 50"),
  "the marks and who invited": (c) => readRelations(c),
  given: (c) => c.query("select * from app.conversation_given()"),
  unclear: (c) => c.query("select * from app.messaging_unclear()"),
};

it("two thousand buyers: everything the inbox opens with is there in under a second, for each role", async () => {
  const w = await buyerWorld("nhieu");
  worlds.push(w);
  await rows(
    w,
    `with n as (select i, gen_random_uuid() as contact, gen_random_uuid() as talk, '092' || lpad(i::text, 7, '0') as phone
                  from generate_series(1, ${MANY}) i),
          c as (insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
                  select contact, $1, '[Tên]', '{Buyer}', phone, phone, $2, case when i <= ${HIS} then $3::uuid else $4::uuid end, 'Referral' from n),
          v as (insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id)
                  select talk, $1, (select id from messaging_channels where company_id = $1), 'tai-khoan-1', 'u' || i, contact from n)
     insert into messaging_relations (company_id, conversation_id, invited_at, invited_by)
       select $1, talk, now(), case when i % 2 = 0 then $3::uuid else $2::uuid end from n`,
    [w.A, w.id.TL, w.id[PERSON.K], w.id[PERSON.K2]],
  );
  await rows(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
     select company_id, id, 'in', '[lời]', 'nhieu-' || zalo_user from conversations where company_id = $1 and zalo_user like 'u%'`,
    [w.A],
  );
  await poll(w, ABLE);
  await w.db.owner.query("analyze");
  const { rows: here } = await w.db.owner.query("select quote_ident(current_database()) as name");
  await w.db.owner.query(`alter database ${here[0].name} set track_functions = 'all'`);
  // Only a connection opened from here on counts.
  const counted = createPool(w.db.appUrl) as World["pool"];
  const slow: string[] = [];
  for (const who of ["K", "D", "T"] as const)
    await as({ ...w, pool: counted }, PERSON[who], async (c) => {
      for (const [what, read] of Object.entries(READS)) {
        const steps: [ms: number, sql: string][] = [];
        const timed = {
          query: async (sql: string, values?: unknown[]) => {
            const from = performance.now();
            const got = await c.query(sql, values);
            steps.push([
              Math.round(performance.now() - from),
              sql.replace(/\s+/g, " ").slice(0, 90),
            ]);
            // A part of the page may fail by itself without closing it (row ZL-4): here it has to answer as well.
            if (/^rollback /.test(sql)) slow.push(`${who}, ${what}: a part of it failed`);
            if (/^(savepoint|release|rollback) /.test(sql)) return got;
            const plan = await c.query(`explain (format json) ${sql}`, values);
            const said = (plan.rows as { "QUERY PLAN": Plan[] }[])[0]!["QUERY PLAN"];
            const cost = said[0]!.Plan["Total Cost"];
            if (cost > DEAR) slow.push(`${who}, ${what}: dear, ${cost}, ${steps.at(-1)![1]}`);
            return got;
          },
        } as DbClient;
        const before = await calls(c);
        await read(timed);
        const after = await calls(c);
        const company = after.company - before.company;
        const others = after.others - before.others;
        const asked = company + others;
        const bound = CALLS[what]!;
        const over =
          typeof bound === "number"
            ? asked > bound
            : company === 0 || others === 0 || company > bound.company || others > bound.others;
        // None at all: the counting itself is off, and the bound would hold whatever the functions do.
        if (asked === 0 || over)
          slow.push(`${who}, ${what}: ${asked} calls, ${company} of them for the company`);
        const took = steps.reduce((all, [ms]) => all + ms, 0);
        if (process.env.THU_RA)
          appendFileSync(
            process.env.THU_RA,
            `${who} ${what}: ${asked} calls, ${company} of them for the company, ${took} ms\n`,
          );
        const worst = steps.sort(([a], [b]) => b - a).slice(0, 3);
        if (took >= SOON_MS)
          slow.push(`${who}, ${what}: ${took} ms; ${worst.map((s) => s.join(" ms ")).join(" | ")}`);
      }
    });
  await counted.end?.();
  expect(slow).toEqual([]);
});
