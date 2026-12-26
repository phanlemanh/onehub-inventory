// Row ZL-6 (tra-loi-thanh-ket-qua-goi): to read a reply, to claim it, to write how it ended and to set it aside each work out
// whose owners they are a set number of times, however many owners a person has (migration 085_xong_dung_san_tinh_mot_lan.sql).
import Anthropic from "@anthropic-ai/sdk";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";
import { dismiss, openReply } from "@/modules/messaging/reply/store";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type World } from "./bang-quyen-world";
import { answers, LATER_MS, OPEN, owner, replyWorld } from "./goi-y-tra-loi-world";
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
/** How many times the plan went through «whose owners», wherever it stands in it. */
function timesAsked(plan: Plan): number {
  const own = plan["Node Type"] === "ProjectSet" || plan["Function Name"] === "my_owner_contacts";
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

/** Reads a new reply and sets it aside with the very statements of the product; the most each kind of them asked. */
async function reading(talk: string): Promise<Record<string, number>> {
  const asked: Record<string, number> = {};
  const within = <T>(run: (client: DbClient) => Promise<T>) =>
    as(w, "LA", (client) =>
      run({
        ...client,
        query: async (sql: string, values?: unknown[]) => {
          if (/owner_reply_(suggestions|dismissals)/.test(sql)) {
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
