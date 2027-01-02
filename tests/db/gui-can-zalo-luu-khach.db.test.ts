// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E5): a buyer saved from the drawer goes through the door of Contacts and nothing else. One
// contact, looked after by whoever saved it, and nothing is asked of Zalo; a number somebody has tells what the Contacts screen tells.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { withCompany } from "@/modules/identity/with-company";

import { sendDoors } from "./gui-can-zalo-doors";
import { dropSendWorld, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { ABLE, one, poll, rows } from "./hop-thu-world";
import { freshPhone, PERSON, PHONES } from "./khach-world";

vi.mock("server-only", () => ({}));

let w: SendWorld;
let h: ReturnType<typeof createContactsHandlers>;
beforeAll(async () => {
  w = await sendWorld("luu_khach");
  h = createContactsHandlers({
    withCompany,
    door: async (req: Request, action: string) => {
      const who = req.headers.get("x-who") as "K" | "K2" | "T";
      const ctx = { userId: w.id[PERSON[who]], companyId: w.A };
      const { rows: said } = await withCompany(w.pool, ctx, (c) =>
        c.query("select app.allowed($1) as scope", [action]),
      );
      const { scope } = said[0] as { scope: "own" | "company" | null };
      return scope ? { pool: w.pool, ctx, scope } : "forbidden";
    },
  });
});
afterAll(() => dropSendWorld(w));

type Typed = { fullName: string; contactTypes: string[]; phones: string[] };
const typed = (phone: string, more: Partial<Typed> = {}): Typed => ({
  ...{ fullName: "[Tên] mới", contactTypes: ["Buyer"], phones: [phone] },
  ...more,
});
type Said = { status: number; body: Record<string, unknown> & { id?: string; error?: string } };
async function save(who: "K" | "K2" | "T", body: object): Promise<Said> {
  const res = await h.create(
    new Request("http://127.0.0.1:3485/api/v1/contacts", {
      method: "POST",
      headers: { "content-type": "application/json", "x-who": who },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, body: (await res.json()) as Said["body"] };
}
/** Everything a saving could leave behind, counted. */
const count = () =>
  one<Record<string, number>>(
    w,
    `select (select count(*)::int from contacts) as contacts, (select count(*)::int from messaging_tasks) as tasks,
            (select count(*)::int from messaging_relations) as relations, (select count(*)::int from conversations) as conversations,
            (select count(*)::int from conversation_entries) as entries`,
  );

describe("a buyer nobody has yet", () => {
  it.each(["Buyer", "Tenant"])(
    "%s: one contact, looked after by K, offered at once",
    async (type) => {
      const before = await count();
      const { status, body } = await save("K", typed(freshPhone(), { contactTypes: [type] }));
      expect(status).toBe(201);
      expect(await count(), "saving a contact called Zalo").toEqual({
        ...before,
        contacts: before.contacts! + 1,
      });
      expect(
        await one(w, "select owner_member, contact_types from contacts where id = $1", [body.id]),
      ).toEqual({ owner_member: w.id[PERSON.K], contact_types: [type] });
      const { buyers } = (await sendDoors(w).buyers("K", { contactId: body.id })).body;
      expect(buyers.map(({ contactId }) => contactId)).toEqual([body.id]);
      // The service comes by and is given nothing to do for this person.
      expect((await poll(w, ABLE)).offers ?? [], "saving a contact called Zalo").toEqual([]);
    },
  );

  it("two equal presses at the same moment are one contact", async () => {
    const before = await count();
    const body = typed(freshPhone());
    const said = await Promise.all([save("K", body), save("K", body)]);
    expect(said.map(({ status }) => status).sort()).toEqual([201, 409]);
    expect(said.find(({ status }) => status === 409)!.body.error).toBe("number-taken");
    expect(await count()).toEqual({ ...before, contacts: before.contacts! + 1 });
  });
});

describe("nothing is saved", () => {
  it.each([
    ["no name", { fullName: "" }],
    ["no number", { phones: [""] }],
    ["no kind", { contactTypes: [] }],
    ["a number that is none", { phones: ["12"] }],
  ])("%s: the field is named, as on the Contacts screen", async (_, more) => {
    const before = await count();
    const { status, body } = await save("K", typed(freshPhone(), more));
    expect([status, body.error]).toEqual([400, "invalid"]);
    expect((body.problems as unknown[]).length).toBe(1);
    expect(await count()).toEqual(before);
  });

  it("the number of M: their contact is told, to be chosen", async () => {
    const before = await count();
    const { status, body } = await save("K", typed(PHONES.M));
    expect([status, body.error]).toEqual([409, "number-taken"]);
    expect(body.taken).toEqual({ id: w.contacts.M, fullName: "[Tên] M", index: 0 });
    expect(await count()).toEqual(before);
  });

  it("the number of a colleague's buyer and that of an owner tell the same, as the Contacts screen does", async () => {
    const before = await count();
    const [buyer, owner] = [await save("K", typed(PHONES.Q)), await save("K", typed(PHONES.A))];
    expect([buyer.status, owner.status]).toEqual([409, 409]);
    const shape = ({ body }: Said) => [
      Object.keys(body).sort(),
      Object.keys(body.taken as object).sort(),
    ];
    expect(shape(buyer), "one of the two answers tells more").toEqual(shape(owner));
    expect(shape(buyer)[1]).toEqual(["fullName", "id", "index"]);
    expect(await count()).toEqual(before);
    // And neither can be sent anything by K because of it.
    for (const { body } of [buyer, owner]) {
      const { id } = body.taken as { id: string };
      expect((await sendDoors(w).buyers("K", { contactId: id })).body).toEqual({ buyers: [] });
    }
  });

  it("no unit that was ticked is touched by any of this", async () => {
    const units = () =>
      rows(
        w,
        "select id, version, standard_status from listings where id = any ($1::uuid[]) order by id",
        [w.ready],
      );
    const before = await units();
    await save("K", typed(freshPhone()));
    await save("K", typed(PHONES.Q));
    expect(await units()).toEqual(before);
  });
});
