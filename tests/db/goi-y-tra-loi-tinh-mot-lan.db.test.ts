// Row ZL-6 (tra-loi-thanh-ket-qua-goi): to read a reply, to claim it, to write how it ended and to set it aside each work out
// whose owners they are a set number of times, however many owners a person has (migration 085_xong_dung_san_tinh_mot_lan.sql).
// So does reading what was recorded, for the units beside the conversations a person has.
import Anthropic from "@anthropic-ai/sdk";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";
import { dismiss, openReply, readRecorded, recordedFrom } from "@/modules/messaging/reply/store";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { answers, give, LATER_MS, OPEN, owner, replyWorld } from "./goi-y-tra-loi-world";
import { as, contact, one, rows, unit } from "./hop-thu-world";

let fake: FakeClaude;
let w: World;
beforeAll(async () => {
  fake = await startFakeClaude();
  answers(fake, "PriceLowered", "3,9 tỷ");
});
afterAll(() => fake.stop());
beforeEach(async () => {
  w = await replyWorld("tinh_mot_lan");
});
afterEach(() => dropWorld(w));

type Plan = { "Actual Loops": number; Plans?: Plan[]; [key: string]: unknown };
/** How many times the plan went through «whose owners», or the units beside one's conversations, wherever they stand in it. */
function timesAsked(plan: Plan): number {
  const own =
    plan["Node Type"] === "ProjectSet" ||
    ["my_owner_contacts", "conversation_units"].includes(String(plan["Function Name"]));
  return (
    (own ? plan["Actual Loops"] : 0) + (plan.Plans ?? []).reduce((n, p) => n + timesAsked(p), 0)
  );
}

/** More owners of units LA keeps, each with a conversation. */
async function owners(from: number, to: number) {
  const channel = await one<{ id: string; account: string }>(
    w,
    "select id, account from messaging_channels where company_id = $1",
    [w.A],
  );
  for (let n = from; n <= to; n++) {
    const id = await contact(w, [`09000001${String(n).padStart(2, "0")}`]);
    await unit(w, "LA", id);
    await rows(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       values ($1, $2, $3, $4, $5)`,
      [w.A, channel.id, channel.account, `them-${n}`, id],
    );
  }
}

const READ = "read";
const STATEMENTS = [
  "insert into owner_reply_dismissals",
  "insert into owner_reply_suggestions",
  READ,
  "update owner_reply_suggestions",
];

/** Runs as this person with the very statements of the product, and keeps the most each kind of them asked. */
const counting =
  (who: Person, asked: Record<string, number>) =>
  <T>(run: (client: DbClient) => Promise<T>) =>
    as(w, who, (client) =>
      run({
        ...client,
        query: async (sql: string, values?: unknown[]) => {
          if (/owner_reply_(suggestions|dismissals|records)/.test(sql)) {
            // The plan is counted while it runs, so what it wrote is taken back before the statement runs for good.
            await client.query("savepoint counting");
            const { rows: plan } = await client.query(
              `explain (analyze, format json) ${sql}`,
              values as never,
            );
            await client.query("rollback to savepoint counting");
            const kind = /(?:insert into|update) owner_reply_\w+/.exec(sql)?.[0] ?? READ;
            const times = timesAsked(
              (plan[0] as { "QUERY PLAN": { Plan: Plan }[] })["QUERY PLAN"][0]!.Plan,
            );
            asked[kind] = Math.max(asked[kind] ?? 0, times);
          }
          return client.query(sql, values as never);
        },
      } as unknown as DbClient),
    );

/** Reads a new reply and sets it aside; how often each kind of statement asked. */
async function reading(talk: string): Promise<Record<string, number>> {
  const asked: Record<string, number> = {};
  const within = counting("LA", asked);
  const { suggestion } = (await openReply(within, talk, null, {
    limits: OPEN,
    ask: {
      client: () => new Anthropic({ baseURL: fake.url, apiKey: "made-up" }),
      log: () => undefined,
      timeoutMs: 5000,
    },
    now: () => new Date(Date.now() + LATER_MS),
  })) as { suggestion: { id: string } | null };
  expect(suggestion, "the reply was not read").not.toBeNull();
  const aside = await within((client) =>
    dismiss(client, { userId: w.id.LA }, talk, suggestion!.id),
  );
  expect(aside).toEqual({ dismissed: true });
  return asked;
}

describe("the reply of one of many owners", () => {
  for (const [title, counted] of [
    ["the database has counted its tables since", true],
    ["the database last counted them when they were nearly empty", false],
  ] as const)
    it(`asks whose owners they are as often for thirty as for two; ${title}`, async () => {
      const a = await owner(w);
      await owners(2, 2);
      await w.db.owner.query("analyze");
      await a.says("Thôi anh bớt còn 3,9 tỷ nhé");
      const two = await reading(a.talk);
      await owners(3, 30);
      if (counted) await w.db.owner.query("analyze");
      await a.says("Anh chốt lại là 3,9 tỷ nhé");
      const thirty = await reading(a.talk);

      expect(Object.keys(two).sort()).toEqual(STATEMENTS);
      expect(Object.keys(thirty).sort()).toEqual(STATEMENTS);
      for (const kind of STATEMENTS) {
        expect(two[kind], `${kind}: the plan was not read`).toBeGreaterThan(0);
        expect(thirty[kind], `${kind}: once more for each owner`).toBeLessThanOrEqual(
          two[kind]! + 2,
        );
      }
    });
});

/** One more record of each conversation there is, and `more` of this one, all of units LA keeps and recorded by LA. */
async function recorded(talk: string, more: number) {
  await rows(
    w,
    `with every as (
       select c.id, c.company_id, c.contact_id, 1000 + n as seq
         from conversations c cross join generate_series(1, $2::int) n
        where c.company_id = $3 and (n = 1 or c.id = $1)
     ), said as (
       insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, state, outcome)
       select company_id, id, seq, seq, 'suggested', 'PriceKept' from every
       on conflict (conversation_id, to_seq) do nothing returning id, company_id, conversation_id, to_seq
     )
     insert into owner_reply_records (company_id, conversation_id, suggestion_id, listing_id, to_seq, request_id, outcome, edited,
                                      recorded_by, recorded_name)
     select s.company_id, s.conversation_id, s.id, o.listing_id, s.to_seq, gen_random_uuid(), 'PriceKept', false, $4, '[Tên]'
       from said s join conversations c on c.id = s.conversation_id join listing_owners o on o.contact_id = c.contact_id`,
    [talk, more, w.A, w.id.LA],
  );
}

describe("what was recorded, for who is only given the conversation", () => {
  for (const [title, counted] of [
    ["the database has counted its tables since", true],
    ["the database last counted them when they were nearly empty", false],
  ] as const)
    it(`asks for the units beside one's conversations as often for thirty records as for two; ${title}`, async () => {
      const a = await owner(w);
      await owners(2, 2);
      // X keeps no unit and recorded nothing: only being given the conversation lets X read, so every line has to ask.
      const given = async () => {
        const left = await rows<{ id: string }>(
          w,
          "select id from conversations where company_id = $1 and assigned_to is null",
          [w.A],
        );
        for (const { id } of left) await give(w, id, "X");
      };
      const lines = async (many: number) => {
        await recorded(a.talk, many);
        await given();
        const asked: Record<string, number> = {};
        const within = counting("X", asked);
        const got = await within((client) => readRecorded(client, a.talk));
        expect(got, "not every record was read").toHaveLength(many);
        const [last] = await rows<{ suggestion_id: string }>(
          w,
          "select suggestion_id from owner_reply_records where conversation_id = $1 order by to_seq desc limit 1",
          [a.talk],
        );
        const single: Record<string, number> = {};
        const found = await counting(
          "X",
          single,
        )((client) =>
          recordedFrom(client, {
            talkId: a.talk,
            suggestionId: last!.suggestion_id,
            listingId: a.unit.id,
          }),
        );
        expect(found, "the record was not found").not.toBeNull();
        return { all: asked[READ]!, single: single[READ]! };
      };
      const two = await lines(2);
      await w.db.owner.query("analyze");
      await owners(3, 30);
      await recorded(a.talk, 30);
      if (counted) await w.db.owner.query("analyze");
      const thirty = await lines(30);
      for (const kind of ["all", "single"] as const) {
        expect(two[kind], `${kind}: the plan was not read`).toBeGreaterThan(0);
        expect(thirty[kind], `${kind}: once more for each record`).toBeLessThanOrEqual(
          two[kind] + 2,
        );
      }
    });
});
