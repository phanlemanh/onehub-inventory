// Row ZL-3 (hop-thu-giao-va-quyen, E3, E7, E13), migration 076: who may press send, what is refused at the press, and what follows a
// saved stranger. Written before 076; every case but the last of «số gõ tay» is red until it is there.
//   «ai gui duoc»    — the one it was given to, a team lead and the admin send; a stranger is answered; a locked one is not.
//   «so go tay»      — a typed number that is only a buyer's is refused to whoever looks up by a company-wide role alone.
//   «lien he da luu» — the contact a stranger was saved as is merged, then removed or erased.
// The stories of ca.mjs through the real doors, and those of a call, wait for the bodies of 073 (plan, Task 5, Step 2).
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { ask, assign, invite, removeContact, saveAs, setRoles, stranger } from "./giao-world";
import {
  as,
  contact,
  inbox,
  mergeContacts,
  one,
  poll,
  rows,
  lookUp,
  send,
  talk,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`khoa_${suffix}`);
  worlds.push(w);
  return w;
}
const tasks = async (w: World, kind: string) =>
  (await rows(w, "select id from messaging_tasks where kind = $1", [kind])).length;

/** Whoever presses, in order: «sent», or the reason. A refusal must leave no task and no line. */
async function press(w: World, conversation: string, people: readonly Person[]) {
  const out: Record<string, string> = {};
  for (const who of people) {
    const before = await tasks(w, "send-text");
    const { taskId, why } = await send(w, who, conversation, `của ${who}`);
    const added = (await tasks(w, "send-text")) - before;
    expect(added, `${who}: tasks written`).toBe(taskId ? 1 : 0);
    out[who] = taskId ? "sent" : why!;
  }
  return out;
}

describe("ai gui duoc", () => {
  it("the one it was given to, the team lead and the admin send; nobody else does", async () => {
    const w = await make("gui");
    const { conversation } = await talk(w);
    const F = await invite(w, "F", "ListAgent");
    const people: Person[] = ["LA", F, "X", "BA", "TL", "CA"];
    expect((await press(w, conversation, [F]))[F], "not given to them yet").toBe("not-allowed");
    await assign(w, conversation, F);
    const said = await press(w, conversation, people);
    expect([said["TL"], said["CA"]], "lead refused by the still-allowed check").toEqual([
      "sent",
      "sent",
    ]);
    expect(said).toEqual({
      LA: "sent",
      [F]: "sent",
      X: "not-allowed",
      BA: "not-allowed",
      TL: "sent",
      CA: "sent",
    });
  });

  it("a message that waits stops when the conversation is taken back", async () => {
    const w = await make("dang_cho");
    const { conversation } = await talk(w);
    const F = await invite(w, "F", "ListAgent");
    await assign(w, conversation, F);
    const { taskId } = await send(w, F, conversation, "chờ gửi");
    expect(taskId, "assignee cannot send").toBeDefined();
    await assign(w, conversation, null);
    const { granted } = await poll(w, { claims: [taskId] });
    expect(granted ?? [], "message left after the right was gone").toEqual([]);
    const { state, why } = await one<{ state: string; why: string }>(
      w,
      "select state, why from messaging_tasks where id = $1",
      [taskId],
    );
    expect({ state, why }).toEqual({ state: "not-done", why: "not-allowed" });
  });

  it("a stranger is answered by whoever has them, and by nobody when their number is an owner's", async () => {
    const w = await make("nguoi_la");
    const conversation = await stranger(w);
    expect(await press(w, conversation, ["LA", "TL", "CA"])).toEqual({
      LA: "not-allowed",
      TL: "sent",
      CA: "sent",
    });
    const F = await invite(w, "F", "ListAgent");
    await assign(w, conversation, F);
    expect(await press(w, conversation, [F])).toEqual({ [F]: "sent" });
    // They say they are an owner of ours: a claim, which proves nothing.
    const phone = "0900000071";
    await unit(w, "X", await contact(w, [phone]));
    await w.db.owner.query("update conversations set claimed_phone = $2 where id = $1", [
      conversation,
      phone,
    ]);
    expect(
      await press(w, conversation, [F, "TL", "CA"]),
      "message sent to an unverified owner",
    ).toEqual({
      [F]: "locked",
      TL: "locked",
      CA: "locked",
    });
  });

  it("nobody writes first to a stranger", async () => {
    const w = await make("chua_nhan");
    const F = await invite(w, "F", "ListAgent");
    const { id } = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user)
       select company_id, id, account, 'u-chua-nhan' from messaging_channels where company_id = $1 returning id`,
      [w.A],
    );
    await assign(w, id, F);
    const said = await press(w, id, ["TL", "CA", F, "LA"]);
    expect(said, "first message to a stranger accepted").toEqual({
      TL: "never-wrote",
      CA: "never-wrote",
      [F]: "never-wrote",
      LA: "not-allowed",
    });
  });

  it("nobody sends to a removed contact, whoever it was given to included", async () => {
    const w = await make("da_go");
    const { owner, conversation } = await talk(w);
    const F = await invite(w, "F", "ListAgent");
    await assign(w, conversation, F);
    expect(await press(w, conversation, [F]), "assignee cannot send").toEqual({ [F]: "sent" });
    await removeContact(w, owner);
    expect(await press(w, conversation, ["LA", F, "TL", "CA"])).toEqual({
      LA: "not-allowed",
      [F]: "not-allowed",
      TL: "not-allowed",
      CA: "not-allowed",
    });
  });
});

describe("so go tay", () => {
  const BUYER = "0900000081";
  const OWNER = "0900000082";
  const NOBODY = "0900000083";
  async function book(w: World) {
    await w.db.owner.query(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
       values ($1, '[Tên]', '{Buyer}', $2, $2, $3, 'Referral')`,
      [w.A, BUYER, w.id.TL],
    );
    await unit(w, "LA", await contact(w, [OWNER]));
  }
  /** A typed number, without a contact: «placed», or the reason. */
  async function type(w: World, who: Person, phone: string) {
    const before = await tasks(w, "find-user");
    const { taskId, why } = await lookUp(w, who, phone);
    const added = (await tasks(w, "find-user")) - before;
    expect(added, `${who}: tasks written`).toBe(taskId ? 1 : 0);
    return taskId ? "placed" : why;
  }

  it("a team lead's typed number that is only a buyer's is refused at the press", async () => {
    const w = await make("so_khach_mua");
    await book(w);
    expect(await type(w, "TL", BUYER), "a buyer was looked up").toBe("not-allowed");
  });

  it("with both roles nobody has less than one role gives", async () => {
    const w = await make("hai_vai");
    await book(w);
    expect(await setRoles(w, "TL", "TeamLead", "ListAgent")).toBe("ok");
    expect(await type(w, "TL", BUYER)).toBe("placed");
  });

  it("a buyer's number that is an owner's too is an owner's", async () => {
    const w = await make("vua_mua_vua_ban");
    await book(w);
    await unit(
      w,
      "LA",
      await one<{ id: string }>(w, "select id from contacts where phones = $1", [BUYER]).then(
        (r) => r.id,
      ),
    );
    expect(await type(w, "TL", BUYER)).toBe("placed");
  });

  // Green before 076 as well: it holds what the refusal must not take along.
  it("a list agent's goes, and so does a number that is nobody's or an owner's", async () => {
    const w = await make("so_khac");
    await book(w);
    expect(await type(w, "LA", BUYER)).toBe("placed");
    expect(await type(w, "TL", NOBODY)).toBe("placed");
    expect(await type(w, "TL", OWNER)).toBe("placed");
  });
});

describe("lien he da luu", () => {
  const seen = async (w: World, who: Person, conversation: string) =>
    (await as(w, who, (c) => c.query("select id from conversations where id = $1", [conversation])))
      .rowCount;
  /** A stranger saved as M, and M merged into B. */
  async function saved(w: World) {
    const conversation = await stranger(w);
    const M = await contact(w, ["0900000091"]);
    const B = await contact(w, ["0900000092"]);
    await saveAs(w, conversation, M, "0900000091");
    await mergeContacts(w, M, B);
    return { conversation, M, B };
  }
  const savedAs = async (w: World, conversation: string) =>
    (
      await one<{ saved: string | null }>(
        w,
        "select saved_contact as saved from conversations where id = $1",
        [conversation],
      )
    ).saved;

  it("follows a merge, so that removing the contact that was kept closes the conversation", async () => {
    const w = await make("theo_gop");
    const { conversation, B } = await saved(w);
    expect(await savedAs(w, conversation), "the merge was not followed").toBe(B);
    expect(await seen(w, "TL", conversation)).toBe(1);
    await removeContact(w, B);
    for (const who of ["TL", "CA"] as const)
      expect(await seen(w, who, conversation), `${who} reads a removed contact`).toBe(0);
  });

  it("erased: the conversation goes, and with it the tasks that carry its Zalo person", async () => {
    const w = await make("xoa");
    const { conversation, B } = await saved(w);
    const { taskId } = await send(w, "TL", conversation, "chờ gửi");
    expect(taskId, "a stranger was not answered").toBeDefined();
    // A task of the same person that hangs on no line, as reading their profile does.
    await w.db.owner.query(
      `insert into messaging_tasks (company_id, channel_id, account, kind, zalo_user, state)
       select company_id, channel_id, account, 'read-profile', zalo_user, 'waiting' from conversations where id = $1`,
      [conversation],
    );
    const { code } = await ask<{ code: string }>(
      w,
      "TL",
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [B],
    );
    expect(code).toBe("ok");
    const left = await one(
      w,
      `select (select count(*)::int from conversations where id = $1) as talks,
              (select count(*)::int from conversation_entries where conversation_id = $1) as lines,
              (select count(*)::int from messaging_tasks where zalo_user = 'u-la') as tasks`,
      [conversation],
    );
    expect(left, "something of an erased person is left").toEqual({ talks: 0, lines: 0, tasks: 0 });
  });

  it("erased while somebody was given the conversation: neither it nor the line of giving is left", async () => {
    const w = await make("xoa_da_giao");
    const { owner, conversation } = await talk(w);
    const F = await invite(w, "F", "ListAgent");
    await assign(w, conversation, F);
    await as(w, F, (c) => c.query("select app.messaging_here($1)", [conversation]));
    const { code } = await ask<{ code: string }>(
      w,
      "TL",
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [owner],
    );
    expect(code).toBe("ok");
    expect(
      await one(
        w,
        `select (select count(*)::int from conversations where id = $1) as talks,
                (select count(*)::int from conversation_entries where conversation_id = $1) as lines,
                (select count(*)::int from conversation_viewers where conversation_id = $1) as viewers`,
        [conversation],
      ),
      "assignment row left",
    ).toEqual({ talks: 0, lines: 0, viewers: 0 });
  });

  it("erased: a conversation that stands at another contact by now stays, and only forgets the saving", async () => {
    const w = await make("xoa_da_chuyen");
    const { conversation, B } = await saved(w);
    const other = await contact(w, ["0900000093"]);
    await w.db.owner.query("update conversations set contact_id = $2 where id = $1", [
      conversation,
      other,
    ]);
    await ask(
      w,
      "TL",
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [B],
    );
    const now = await one(
      w,
      "select contact_id, saved_contact, claimed_phone from conversations where id = $1",
      [conversation],
    );
    expect(now).toEqual({ contact_id: other, saved_contact: null, claimed_phone: null });
  });
});
