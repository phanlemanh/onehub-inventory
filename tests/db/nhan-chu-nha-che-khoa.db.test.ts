// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E2, E6): a lock names one reason, and a change of the owner's number or of the brokerage's
// account goes before every reason that is about the person. Whoever was in doubt stays in doubt, whatever changes after: each
// reason × (a number corrected, the account changed, both). The states are the stories of row ZL-3, so a reason that its rule
// gains is asked here as well. The scenes, through the doors of the product: nhan-chu-nha-gat-ra.db.test.ts.
import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as told from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/ca.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";
import { LOCKS } from "@/modules/messaging/lock";

import { dropWorld, type World } from "./bang-quyen-world";
import { channel, inbox } from "./hop-thu-world";
import { luat, rowsOf, type Facts } from "./khoa-chung";

vi.mock("server-only", () => ({}));

type Event = [string, ...unknown[]];
const { step, story } = life as {
  step: (s: Facts, event: Event) => Facts | null;
  story: (s: Facts, ...events: Event[]) => Facts;
};
const STATES = (told.CASES as [string, Facts, Event[], unknown][]).map(
  ([name, from, events]) => [name, story(from, ...events)] as const,
);

/** The owner's numbers are corrected: every one that stands there, or only one of them. */
const corrected = (s: Facts, contact: string, only?: string) =>
  [...new Set(luat.standingAt(s, contact).map((n) => n.value!))]
    .filter((value) => only === undefined || value === only)
    .reduce<Facts | null>(
      (now, value) => now && step(now, ["edit", contact, value, `${value}*`]),
      s,
    );
const moved = (s: Facts | null) => s && step(s, ["changeAccount", 9]);
const CHANGES = ["a number", "the account", "both"] as const;
type Change = (typeof CHANGES)[number];
function changes(s: Facts, contact: string): [Change, Facts][] {
  const values = [...new Set(luat.standingAt(s, contact).map((n) => n.value!))];
  const numbers = [
    corrected(s, contact),
    ...(values.length > 1 ? values.map((v) => corrected(s, contact, v)) : []),
  ];
  return [
    ...numbers.map((n) => ["a number", n] as const),
    ["the account", moved(s)] as const,
    ...numbers.map((n) => ["both", moved(n)] as const),
  ].flatMap(([change, after]) =>
    after && after !== s ? [[change, after] as [Change, Facts]] : [],
  );
}

let w: World;
let channelId: string;
beforeAll(async () => {
  w = await inbox("che_khoa");
  channelId = (await channel(w)).id;
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

type Said = { why: string | null; unsure: string | null };
/** What the database says of every conversation of a state, by the name it has there. */
async function said(s: Facts): Promise<Map<string, Said>> {
  const { rows, account, nameOf } = rowsOf(w, channelId, s);
  const db = w.db.owner;
  const at = (hour: number | null) =>
    hour === null ? null : new Date(Date.now() - 2 * 86_400_000 + hour * 60_000).toISOString();
  await db.query("begin");
  try {
    await db.query("set local session_replication_role = replica");
    await db.query(
      `update messaging_channels set state = 'connected', account = $2, first_connected_at = $3, account_changed_at = $4 where id = $1`,
      [channelId, account, at(s.connectedAt), at(s.changedAt) ?? "infinity"],
    );
    for (const [name, some] of Object.entries(rows)) {
      if (some.length === 0) continue;
      const columns = Object.keys(some[0]!).join(", ");
      await db.query(
        `insert into ${name} (${columns}) select ${columns} from jsonb_populate_recordset(null::${name}, $1::jsonb)`,
        [JSON.stringify(some)],
      );
    }
    const { rows: got } = await db.query<Said & { id: string }>(
      "select id, app.messaging_lock(id) ->> 'why' as why, app.messaging_unsure(id) as unsure from conversations where company_id = $1",
      [w.A],
    );
    return new Map(got.map(({ id, ...answer }) => [nameOf("conv", id)!, answer]));
  } finally {
    await db.query("rollback");
  }
}

/** The reasons that name no person: they go before the others, and hid them. */
const MASKS = ["never-wrote", "number-changed", "old-account"];
/** Whose words still answer the question that was put to them, as REPLIES of ask-store.ts has it. */
const answersOwn = (s: Facts, conv: string, unsure: string | null) =>
  unsure === null ||
  unsure === "number-changed" ||
  unsure.startsWith("merged") ||
  (unsure === "claimed-other-person" && s.calls.some((k) => k.conv === conv));
/** What is wrong with the answer after a change, or nothing. */
function wrong(s: Facts, conv: Facts["convs"][number], was: string | null, now: string | null) {
  if (was === null) {
    // Certain only by the number that a call on another account named: with that number the call is gone too.
    const byCall =
      now === "once-set-aside" &&
      s.calls.some(
        (k) => k.over && s.convs.some((v) => v.id === k.conv && v.account !== conv.account),
      );
    return answersOwn(s, conv.id, now) || byCall ? undefined : "the owner is in doubt";
  }
  if (now === null) return "somebody in doubt told as the owner";
  if (was === "other-confirmed" && now !== was) return "set aside no more";
  if (!answersOwn(s, conv.id, was) && answersOwn(s, conv.id, now))
    return "an answer that was taken back is back";
  return undefined;
}
const cells = new Map<string, number>();
const faults: string[] = [];

it("every state is asked before and after each change", { timeout: 300_000 }, async () => {
  for (const [name, s] of STATES) {
    const before = await said(s);
    for (const v of s.convs) {
      const was = before.get(v.id)!;
      // Whoever stands at no contact has words that answer no question; whoever wrote nothing has none.
      if (v.contact === null || v.startedAt === null || MASKS.includes(was.why ?? "")) continue;
      const here = luat.root(s, v.contact);
      const doubt = was.why ?? "certain";
      if (was.unsure !== was.why)
        faults.push(`${name}: ${v.id}: unsure ${was.unsure}, locked ${was.why}`);
      for (const [change, after] of changes(s, here)) {
        const now = (await said(after)).get(v.id)!;
        const cell = `${doubt} × ${change}`;
        cells.set(cell, (cells.get(cell) ?? 0) + 1);
        const where = `${cell}: ${name}: ${v.id}: unsure ${now.unsure}, locked ${now.why}`;
        if (!MASKS.includes(now.why ?? "")) faults.push(`the change hides nothing: ${where}`);
        else {
          const fault = wrong(s, v, was.unsure, now.unsure);
          if (fault) faults.push(`${fault}: ${where}`);
        }
      }
    }
  }
  if (process.env.KE)
    process.stderr.write(
      [...cells].map(([c, n]) => `${n}\t${c}`).join("\n") +
        "\n" +
        faults.length +
        "\n" +
        faults.join("\n") +
        "\n",
    );
  expect(faults.slice(0, 20)).toEqual([]);
});

it("no reason and no change is left out", () => {
  const wanted = ["certain", ...LOCKS].flatMap((why) =>
    CHANGES.map((change) => `${why} × ${change}`),
  );
  expect(wanted.filter((cell) => !cells.has(cell))).toEqual([]);
});
