// Row ZL-7, eval E2 (AC-2): the unit of a card leaves the inventory after its card went. An import is undone: the unit stays, is
// named, and the others of the import go. The unit is removed: the message goes nowhere again,
// and a question about it says that it is gone.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { undoImport } from "@/modules/imports/store";

import { dropWorld, type World } from "./bang-quyen-world";
import { assign } from "./giao-world";
import { as, carryOut, contact, one, rows, unit } from "./hop-thu-world";
import { doors, looked } from "./the-can-anh-cua-world";
import { cardTalk } from "./the-can-anh-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function sent(suffix: string) {
  const made = await cardTalk(`roi_${suffix}`);
  worlds.push(made.w);
  const d = doors(made.w, "LA");
  const card = await looked(d, made.conversation, made.listing);
  const { status, body } = await d.send(made.conversation, { text: "Chào anh", card });
  expect(status).toBe(200);
  return { ...made, d, first: body };
}

/** These units came from one import of `LA`, which taught nothing. */
async function fromOneImport(w: World, listings: readonly string[]): Promise<string> {
  const run = randomUUID();
  await rows(
    w,
    `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count, learned, status)
     values ($1, $2, $3, $3, 'bang.xlsx', '{ma can}', $4,
             '{"labelIds":[],"fieldCodes":[],"aliasIds":[],"pendingUnits":[],"unitCodeIds":[]}', 'done')`,
    [run, w.A, w.id.LA, listings.length],
  );
  await rows(w, "update listings set import_run_id = $1 where id = any($2::uuid[])", [
    run,
    listings,
  ]);
  return run;
}

async function remove(w: World, listing: string) {
  const [said] = await as(
    w,
    "LA",
    async (c) =>
      (
        await c.query(
          "select r.code from listings l, app.remove_listing(l.id, l.version) r where l.id = $1",
          [listing],
        )
      ).rows,
  );
  expect(said).toEqual({ code: "ok" });
}

describe("the unit of a card that went", () => {
  it("its import is undone: it stays and is named, with its card, and the others of the import go", async () => {
    const { w, listing, first } = await sent("hoan_tac");
    const untouched = await unit(w, "LA", await contact(w, ["0900000007"]));
    const run = await fromOneImport(w, [listing, untouched]);
    const { version } = await one<{ version: number }>(
      w,
      "select version from listings where id = $1",
      [listing],
    );
    expect(version, "kept for another reason: somebody changed it").toBe(1);

    const undone = await as(w, "LA", (c) => undoImport(c, run, w.id.LA));

    expect(undone, "the other units of the import stayed").toMatchObject({
      ok: true,
      removed: [untouched],
      kept: [listing],
    });
    expect(undone.ok && undone.keptCodes, "the unit that stays has no name").toEqual([
      expect.stringMatching(/\S/),
    ]);
    expect(
      await rows(w, "select listing_id::text as id from conversation_cards where entry_id = $1", [
        first.id,
      ]),
    ).toEqual([{ id: listing }]);
  });

  it("it is removed: «Gửi lại» goes nowhere, and says that the unit is not what it was", async () => {
    const { w, conversation, listing, d, first } = await sent("go");
    // Assigned as well: with their last unit of this owner gone they would read no conversation, and never come to this rule.
    await assign(w, conversation, "LA");
    const { id: task } = await one<{ id: string }>(
      w,
      "select id from messaging_tasks where entry_id = $1",
      [first.id],
    );
    await carryOut(w, task, { outcome: "not-done", why: "refused" });
    await remove(w, listing);

    const again = await d.send(conversation, { text: "x", again: first.id });

    expect(again).toMatchObject({ status: 409, body: { error: "conflict", why: "card-moved" } });
    // The look-up is of the scene: it is how the owner was recognised.
    expect(
      await rows(
        w,
        "select kind, count(*)::int as n from messaging_tasks group by kind order by kind",
      ),
      "something was sent again",
    ).toEqual([
      { kind: "find-user", n: 1 },
      { kind: "send-text", n: 1 },
    ]);
  });

  // The two ways a message is about a unit are read in one place: a card (row ZL-7), and a question from Today (row ZL-5).
  it("it is removed: a question about it says so, beside the message that carried its card", async () => {
    const { w, conversation, owner, listing, d, first } = await sent("hoi");
    await assign(w, conversation, "LA");
    const question = (await d.send(conversation, { text: "Căn này còn không ạ" })).body;
    await rows(w, "update conversation_entries set listing_id = $2 where id = $1", [
      question.id,
      listing,
    ]);
    for (const { id } of await rows<{ id: string }>(
      w,
      "select id from messaging_tasks where kind = 'send-text'",
    ))
      await carryOut(w, id, { outcome: "not-done", why: "refused" });
    await remove(w, listing);

    const { entries } = (await d.open(owner)).body;

    const read = (id: string) => entries.find((entry) => entry.id === id);
    expect(
      read(question.id),
      "a question about a removed unit reads as a plain message",
    ).toMatchObject({
      delivery: "not-sent",
      ask: { gone: true },
    });
    expect(read(first.id)).toMatchObject({ delivery: "not-sent", card: {} });
    expect(read(first.id)).not.toHaveProperty("ask");
  });
});
