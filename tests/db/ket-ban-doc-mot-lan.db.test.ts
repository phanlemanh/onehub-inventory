// Row ZL-4 (so-co-zalo-va-ket-ban, eval E12): reading what is known of the owners works out whose owners they are a set number
// of times, however many owners a person has. Worked out once an owner, 500 of them took close to a minute to open the contacts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readRelations } from "@/modules/messaging/relation-store";
import type { DbClient } from "@/modules/identity/server";

import { dropWorld, type World } from "./bang-quyen-world";
import { as, contact, inbox, rows, unit } from "./hop-thu-world";

let w: World;
beforeEach(async () => {
  w = await inbox("ket_ban_doc_mot_lan");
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

/** Owners of units LA keeps, each with a conversation and what Zalo said of them. */
async function owners(from: number, to: number) {
  const [channel] = await rows<{ id: string; account: string }>(
    w,
    "select id, account from messaging_channels where company_id = $1",
    [w.A],
  );
  for (let n = from; n <= to; n++) {
    const owner = await contact(w, [`09000001${String(n).padStart(2, "0")}`]);
    await unit(w, "LA", owner);
    const [talk] = await rows<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
       values ($1, $2, $3, $4, $5) returning id`,
      [w.A, channel!.id, channel!.account, `u-${n}`, owner],
    );
    await rows(
      w,
      `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
       values ($1, $2, 'none', now(), now(), $3)`,
      [w.A, talk!.id, w.id.LA],
    );
  }
}

/** Reads as the pages do, with the very statement of the product, and counts. */
const reading = () =>
  as(w, "LA", async (client) => {
    let asked = 0;
    const known = await readRelations({
      ...client,
      query: async (sql: string, values?: unknown[]) => {
        if (sql.includes("my_owner_contacts")) {
          const { rows: plan } = await client.query(
            `explain (analyze, format json) ${sql}`,
            values as never,
          );
          asked += timesAsked(
            (plan[0] as { "QUERY PLAN": { Plan: Plan }[] })["QUERY PLAN"][0]!.Plan,
          );
        }
        return client.query(sql, values as never);
      },
    } as unknown as DbClient);
    return { asked, known: Object.values(known).filter((one) => one.known === "person").length };
  });

describe("what is known of many owners", () => {
  for (const [title, counted] of [
    ["the database has counted its tables since", true],
    ["the database last counted them when they were nearly empty", false],
  ] as const)
    it(`asks whose owners they are as often for thirty as for two; ${title}`, async () => {
      await owners(1, 2);
      await w.db.owner.query("analyze");
      const two = await reading();
      await owners(3, 30);
      if (counted) await w.db.owner.query("analyze");
      const thirty = await reading();

      expect([two.known, thirty.known]).toEqual([2, 30]);
      expect(two.asked, "the plan was not read").toBeGreaterThan(0);
      expect(thirty.asked, "once more for each owner").toBeLessThanOrEqual(two.asked + 2);
    });
});
