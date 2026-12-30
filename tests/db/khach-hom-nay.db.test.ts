// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E12), migrations 078 to 084 on this lane's Postgres: somebody who owns a unit and buys as
// well is asked about the unit from Today (row ZL-5), and a line is sent again.
//   «hom nay» — what they answer stands on no side yet, so whoever asked may not read it (AC-12); Today must not say all the same that
//   it waits for the owner. It says the sentence the inbox says, until a team lead has placed the line.
//   «gui lai» — a line this person does not read is, to the button that sends it again, a line that is not there.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/with-company";
import { withCompany } from "@/modules/identity/with-company";
import type { AsksView } from "@/modules/messaging/ask";
import { readAsks } from "@/modules/messaging/ask-store";
import { sendMessage } from "@/modules/messaging/conversation-store";

import { dropWorld, type World } from "./bang-quyen-world";
import { ABLE, bring, look, message, one, poll, rows, saw, send, settle } from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, PERSON, PHONES, zaloOf, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
/** The world of the contract, where these four were found by their number and have written through the service, so that they can be written to. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`hom_nay_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  for (const of of ["P", "A", "U", "R"] as const) {
    await look(w, "TL", w.contacts[of], PHONES[of], saw(zaloOf(of), "none"));
    await bring(w, await message(w, zaloOf(of), `[lời đầu của ${of}]`));
  }
  return w;
}
const inside = <T>(w: World, who: Reader, run: (client: DbClient) => Promise<T>) =>
  withCompany(w.pool, { userId: w.id[PERSON[who]], companyId: w.A }, run);
const asks = async (w: World, who: Reader) => (await inside(w, who, readAsks)) as AsksView;
/** The lines somebody wrote that nobody has placed yet. */
const unplaced = async (w: BuyerWorld, of: "P" | "R" = "P") =>
  (
    await rows(
      w,
      `select id from conversation_entries where conversation_id = $1 and kind = 'in' and transaction_side = 'unclear' order by seq`,
      [w.conversations[of]],
    )
  ).map((row) => (row as { id: string }).id);
const place = async (w: BuyerWorld, side: "list" | "buyer", of: "P" | "R" = "P") => {
  for (const id of await unplaced(w, of))
    expect((await doors(w).tag("T", w.conversations[of], id, side)).status).toBe(200);
};
/** Whoever keeps their unit asks P, or R, about it, and Zalo takes it. */
async function ask(w: BuyerWorld, of: "P" | "R" = "P"): Promise<void> {
  const by = of === "P" ? "D" : "H";
  const placed = await send(w, PERSON[by], w.conversations[of], `[câu hỏi của ${by}]`, {
    listingId: w.units[of],
  });
  expect(placed.why).toBeUndefined();
  await settle(w, placed.taskId, {
    ...{ outcome: "done", kind: "send-text", messageRef: randomUUID() },
  });
}
const answers = async (w: BuyerWorld, words: string, of: "P" | "R" = "P") =>
  bring(w, await message(w, zaloOf(of), words));

describe("hom nay", () => {
  it("an answer nobody has placed yet: D is told that something came, reads no word of it, and reads the answer once it is placed", async () => {
    const w = await make("tra_loi");
    await place(w, "list");
    await ask(w);
    const markOf = async () => (await asks(w, "D")).marks[w.units.P];
    expect(await markOf()).toMatchObject({ kind: "waiting" });

    await answers(w, "[lời chưa ai xếp]");
    const view = await asks(w, "D");
    expect(view.marks[w.units.P], "Today still waits for whoever has answered").toMatchObject({
      kind: "held",
    });
    expect(JSON.stringify(view), "words D may not read").not.toContain("[lời chưa ai xếp]");

    await place(w, "list");
    expect(await markOf()).toMatchObject({
      ...{ kind: "replied", reply: { text: "[lời chưa ai xếp]" } },
    });
  });

  it("the line was about buying: once it is placed there, D waits for the owner again and hears nothing of it", async () => {
    const w = await make("viec_mua");
    await place(w, "buyer");
    await ask(w);
    await answers(w, "[lời về việc mua]");
    expect((await asks(w, "D")).marks[w.units.P]).toMatchObject({ kind: "held" });
    await place(w, "buyer");
    const view = await asks(w, "D");
    expect(view.marks[w.units.P]).toMatchObject({ kind: "waiting" });
    expect(JSON.stringify(view)).not.toContain("[lời về việc mua]");
  });

  it("the team lead is done with the conversation and has placed nothing: D is still told that something came", async () => {
    const w = await make("xong");
    await place(w, "list");
    await ask(w);
    await answers(w, "[lời chưa ai xếp]");
    const { P } = w.conversations;
    const seen = (await doors(w).read("T", P)).body.entries.at(-1)!.seq;
    expect((await doors(w).mark("T", P, "done", seen)).body.status).toBe("done");
    expect((await asks(w, "D")).marks[w.units.P], "Done hid what the owner answered").toMatchObject(
      { kind: "held" },
    );
    await place(w, "list");
    expect((await asks(w, "D")).marks[w.units.P]).toMatchObject({ kind: "replied" });
  });

  it("H keeps the unit and looks after the buyer: words about buying are no answer about the unit", async () => {
    const w = await make("hai_vai");
    await place(w, "list", "R");
    await ask(w, "R");
    await answers(w, "[lời về việc mua của R]", "R");
    const markOf = async () => (await asks(w, "H")).marks[w.units.R];
    expect(await markOf()).toMatchObject({ kind: "held" });
    await place(w, "buyer", "R");
    expect(await markOf(), "words about buying passed for the owner's answer").toMatchObject({
      kind: "waiting",
    });
    await answers(w, "[lời về căn của R]", "R");
    await place(w, "list", "R");
    expect(await markOf()).toMatchObject({
      ...{ kind: "replied", reply: { text: "[lời về căn của R]" } },
    });
  });

  it("another owner of D is only waited for, and whoever keeps no unit of P hears nothing", async () => {
    const w = await make("nguoi_khac");
    const placed = await send(w, PERSON.D, w.conversations.A, "[câu hỏi của D]", {
      listingId: w.units.A,
    });
    await settle(w, placed.taskId, {
      ...{ outcome: "done", kind: "send-text", messageRef: randomUUID() },
    });
    // P has a line nobody has placed, and D has not asked P anything.
    expect(await unplaced(w)).not.toEqual([]);
    const { marks } = await asks(w, "D");
    expect(marks[w.units.A]).toMatchObject({ kind: "waiting" });
    expect(marks[w.units.P]).toBeUndefined();
    expect((await asks(w, "H")).marks).toEqual({});
  });
});

describe("gui lai", () => {
  const again = (w: BuyerWorld, who: Reader, entry: string) =>
    inside(w, who, (client) =>
      sendMessage(client, w.conversations.U, {
        ...{ requestId: randomUUID(), text: "[gửi lại]", again: entry },
      }),
    );
  const stored = async (w: World) =>
    (await one<{ n: number }>(w, "select count(*)::int as n from messaging_tasks")).n;

  it("K sends a line of their own again; one of the owner's side is answered as one that is nowhere, and leaves nothing", async () => {
    const w = await make("gui_lai");
    const { "[lời U-out-K]": mine, "[lời U-out-D-owner]": theirs } = w.lines;
    expect([mine, theirs]).not.toContain(undefined);
    expect(await again(w, "K", mine!)).toMatchObject({ kind: "out", text: "[gửi lại]" });
    const before = await stored(w);
    const nowhere = await again(w, "K", randomUUID());
    expect(nowhere).toBe("forbidden");
    expect(await again(w, "K", theirs!), "a line K does not read was sent again").toBe(nowhere);
    // Of another conversation K does read.
    expect(await again(w, "K", w.lines["[lời M-out-K]"]!)).toBe(nowhere);
    expect(await stored(w)).toBe(before);
    expect(await again(w, "T", theirs!), "the team lead reads both sides").toMatchObject({
      kind: "out",
    });
  });
});
