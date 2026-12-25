// Row ZL-4 (so-co-zalo-va-ket-ban, AC-8), migration 073, through the contacts door: a person asked to be erased at a
// contact that was removed, and is on Zalo behind another contact, in use, with another number. The team lead is told that
// contact's name and nothing of Zalo; the agent in charge of it is told nothing.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { ActionName } from "@/modules/identity";
import type { ContactList, ContactListItem } from "@/modules/contacts";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  contact,
  disown,
  inbox,
  look,
  mergeContacts,
  one,
  readTask,
  recognise,
  removeContact,
  rows,
  saw,
  unit,
} from "./hop-thu-world";

const ONE = "0900000001";
const TWO = "0900000002";

let w: World | undefined;
afterEach(async () => {
  if (w) await dropWorld(w);
  w = undefined;
});

const contactsAs = (world: World, who: Person) =>
  createContactsHandlers({
    withCompany,
    door: async (_req: Request, action: ActionName) => {
      const { scope } = await one<{ scope: string | null }>(
        world,
        `select max(p.scope) as scope from app.permissions p join company_members m on p.role = any (m.roles)
          where m.company_id = $1 and m.user_id = $2 and p.action = $3`,
        [world.A, world.id[who], action],
      );
      if (!scope) return "forbidden" as const;
      return {
        pool: world.pool,
        ctx: { userId: world.id[who], companyId: world.A },
        scope,
      } as never;
    },
  });
const listAs = async (world: World, who: Person) =>
  (await (
    await contactsAs(world, who).list(new Request("http://x/api/v1/contacts"))
  ).json()) as ContactList;
const eraseAs = async (world: World, id: string, daysAgo = 1) => {
  const { version, on } = await one<{ version: number; on: string }>(
    world,
    "select version, to_char(current_date - $2::int, 'YYYY-MM-DD') as on from contacts where id = $1",
    [id, daysAgo],
  );
  const res = await contactsAs(world, "TL").erase(
    new Request(`http://x/api/v1/contacts/${id}/erase`, {
      method: "POST",
      body: JSON.stringify({ version, requestedOn: on }),
    }),
    id,
  );
  expect(res.status).toBe(200);
  return (await res.json()) as { left?: ContactListItem[]; others?: string[] };
};

describe("nhac xoa lien he dang dung", () => {
  it("the erase answer and the list name it to the team lead, until it is erased too", async () => {
    w = await inbox("ket_ban_nhac_xoa");
    const d = await contact(w, [ONE]);
    await unit(w, "LA", d);
    await recognise(w, "LA", d, ONE, "u1");
    await disown(w, d);
    await removeContact(w, d);
    const e = await contact(w, [TWO]);
    await unit(w, "X", e);
    const found = await readTask(w, "X", await look(w, "X", e, TWO, saw("u1", "none")));
    expect(found!["why"]).toBeUndefined();

    const answer = await eraseAs(w, d);
    expect(answer.left).toEqual([expect.objectContaining({ id: e, inUse: true })]);
    const lead = await listAs(w, "TL");
    expect(lead.due?.rows).toEqual([expect.objectContaining({ id: e, inUse: true })]);
    // It is in use: it stays in the list too, and nothing in the answer comes from Zalo.
    expect(lead.contacts.map((c) => c.id)).toContain(e);
    expect(JSON.stringify([answer, lead])).not.toMatch(/zalo|conversation|earlier|u1/i);

    // X keeps its unit and reads it, without the mark.
    const agent = await listAs(w, "X");
    expect(agent.due).toBeUndefined();
    const row = agent.contacts.find((c) => c.id === e);
    expect(row).toBeDefined();
    expect(row).not.toHaveProperty("eraseDueOn");

    expect((await eraseAs(w, e)).left).toBeUndefined();
    expect((await listAs(w, "TL")).due).toBeUndefined();
    expect(await rows(w, "select 1 from conversations")).toEqual([]);
  });

  /** D was removed, asked to be erased, and is on Zalo behind E, in use. */
  const marked = async (suffix: string) => {
    w = await inbox(`ket_ban_nhac_${suffix}`);
    const d = await contact(w, [ONE]);
    await unit(w, "LA", d);
    await recognise(w, "LA", d, ONE, "u1");
    await disown(w, d);
    await removeContact(w, d);
    const e = await contact(w, [TWO]);
    await unit(w, "X", e);
    await readTask(w, "X", await look(w, "X", e, TWO, saw("u1", "none")));
    const answer = await eraseAs(w, d, 7);
    expect(answer.left?.map((r) => r.id)).toEqual([e]);
    expect(answer).not.toHaveProperty("others");
    return { w, e, day: answer.left![0]!.eraseDueOn };
  };

  it("somebody else is erased a week later: the answer says E is not of this request, and E keeps its own day", async () => {
    const { w, e, day } = await marked("nguoi_khac");
    const z = await contact(w, ["0900000004"]);
    const answer = await eraseAs(w, z);
    expect(answer.left).toEqual([expect.objectContaining({ id: e, inUse: true, eraseDueOn: day })]);
    expect(answer.others).toEqual([e]);
  });

  it("E is merged into K: K is the one named, in use, never the merged row; K erased, nobody waits", async () => {
    const { w, e, day } = await marked("da_gop");
    const k = await contact(w, ["0900000003"]);
    await mergeContacts(w, e, k);
    const due = (await listAs(w, "TL")).due;
    expect(due?.rows).toEqual([expect.objectContaining({ id: k, inUse: true, eraseDueOn: day })]);
    expect(due).toMatchObject({ more: false, since: day });
    expect((await eraseAs(w, k)).left).toBeUndefined();
    expect((await listAs(w, "TL")).due).toBeUndefined();
    expect(await rows(w, "select 1 from contacts where erase_due_on is not null")).toEqual([]);
  });
});
