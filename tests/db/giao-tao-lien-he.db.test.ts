// Row ZL-3 (hop-thu-giao-va-quyen, stage 1): the inbox and the door of Contacts create a contact the same way. Saving a
// stranger and adding a contact must leave the same row, so the insert leaves that door and becomes `createContact`,
// called inside the caller's transaction. Until the door changes over (Task 6) both exist, and this file holds them to
// each other. Recording an owner on a unit (`owners-http.ts`) keeps its own shorter insert and is not asked here.
// Runs on this lane's Postgres; the action door is a stand-in, the rights of the rows are the database's own.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createContact } from "@/modules/contacts/create";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

let w: World;
let h: ReturnType<typeof createContactsHandlers>;

type Input = Parameters<typeof createContact>[2];
const stranger = (phones: string[], more: Partial<Input> = {}): Input => ({
  fullName: "[Tên] Người lạ",
  contactTypes: ["Seller"],
  phones,
  ...more,
});

/** Through `createContact`, in a transaction of `who` at `company` under the API role. */
const create = (who: Person, company: string, input: Input) => {
  const ctx = { userId: w.id[who], companyId: company };
  return withCompany(w.pool, ctx, (client) => createContact(client, ctx, input));
};

const request = (who: Person, company: string, method: string, path = "", body?: unknown) =>
  new Request(`http://127.0.0.1:3485/api/v1/contacts${path}`, {
    method,
    headers: { "content-type": "application/json", "x-who": who, "x-company": company },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** Through the door of Contacts as it is today. */
async function throughDoor(who: Person, company: string, input: Input): Promise<string> {
  const res = await h.create(request(who, company, "POST", "", input));
  expect(res.status).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

function idOf(made: Awaited<ReturnType<typeof createContact>>): string {
  if (!("id" in made)) throw new Error("the number was taken");
  return made.id;
}

let companies = 0;
/** A company of its own for each case, with the people of A in their roles, so that a count is only of its own rows. */
async function freshCompany(): Promise<string> {
  companies += 1;
  const made = await w.db.owner.query<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [`[Sàn riêng ${companies}]`],
  );
  const company = made.rows[0]!.id;
  await w.db.owner.query(
    `insert into company_members (company_id, user_id, name, roles)
     select $1, user_id, name, roles from company_members where company_id = $2`,
    [company, w.A],
  );
  return company;
}

const count = async (company: string) =>
  (
    await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from contacts where company_id = $1",
      [company],
    )
  ).rows[0]!.n;

/** Every column of one contact but the three that differ between any two rows. */
async function rowOf(id: string): Promise<Record<string, unknown>> {
  const row = (
    await w.db.owner.query<{ v: Record<string, unknown> }>(
      "select to_jsonb(c) - 'id' - 'company_id' - 'created_at' as v from contacts c where id = $1",
      [id],
    )
  ).rows[0];
  if (!row) throw new Error("no such contact");
  return row.v;
}

beforeAll(async () => {
  w = await world("giao_tao");
  h = createContactsHandlers({
    withCompany,
    door: async (req) => ({
      pool: w.pool,
      ctx: {
        userId: w.id[req.headers.get("x-who") as Person],
        companyId: req.headers.get("x-company")!,
      },
      scope: "company",
    }),
  });
}, 120_000);

afterAll(async () => {
  await dropWorld(w);
});

describe("creating a contact from the inbox and from Contacts", () => {
  it.each<[string, Input]>([
    ["a name, a number and a kind", stranger(["0900000041"])],
    [
      "numbers as people type them, spaces around the name, a kind named twice",
      stranger(["0900 000 041", "+84 900 000 042"], {
        fullName: "  [Tên] Người lạ  ",
        contactTypes: ["Seller", "Landlord", "Seller"],
      }),
    ],
    [
      "e-mail, source and note",
      stranger(["0900000041"], {
        email: " khach41@example.com ",
        leadSource: "SocialZalo",
        notes: " Gọi sau 18 giờ ",
      }),
    ],
    ["fields left blank", stranger(["0900000041"], { email: " ", leadSource: null, notes: "" })],
  ])("writes the row the door of Contacts writes: %s", async (_name, input) => {
    const [mine, theirs] = [await freshCompany(), await freshCompany()];
    const made = await rowOf(idOf(await create("TL", mine, input)));
    expect(made).toEqual(await rowOf(await throughDoor("TL", theirs, input)));
    expect(made).toMatchObject({ created_by: w.id.TL, owner_member: w.id.TL, version: 1 });
    expect(await count(mine)).toBe(1);
  });

  it("keeps e-mail, source and note, read back word for word, on both ways", async () => {
    const [mine, theirs] = [await freshCompany(), await freshCompany()];
    const input = stranger(["0900000054"], {
      email: "khach54@example.com",
      leadSource: "Referral",
      notes: "Gọi sau 18 giờ",
    });
    const written = {
      email: "khach54@example.com",
      lead_source: "Referral",
      notes: "Gọi sau 18 giờ",
    };
    expect(await rowOf(await throughDoor("TL", theirs, input))).toMatchObject(written);
    expect(await rowOf(idOf(await create("TL", mine, input)))).toMatchObject(written);
  });

  it.each<[string, string[]]>([
    ["its first number", ["0900000043"]],
    ["its second number", ["0900000044"]],
    ["one of several typed", ["0900000049", "0900 000 044"]],
  ])(
    "answers taken and writes nothing when a contact has it already: %s",
    async (_name, phones) => {
      const company = await freshCompany();
      await create("LA", company, stranger(["0900000043", "0900000044"]));
      expect(await create("TL", company, stranger(phones))).toEqual({ taken: true });
      expect(await count(company)).toBe(1);
    },
  );

  it("leaves the caller's transaction usable after answering taken", async () => {
    const company = await freshCompany();
    await create("LA", company, stranger(["0900000045"]));
    const ctx = { userId: w.id.TL, companyId: company };
    const after = await withCompany(w.pool, ctx, async (client: DbClient) => {
      expect(await createContact(client, ctx, stranger(["0900000045"]))).toEqual({ taken: true });
      return createContact(client, ctx, stranger(["0900000046"]));
    });
    expect(after).toHaveProperty("id");
    expect(await count(company)).toBe(2);
  });

  it("makes one contact when a second person saves the number before the first is done, and lets the second go on", async () => {
    const company = await freshCompany();
    const [first, second] = [w.id.LA, w.id.TL].map((userId) => ({ userId, companyId: company }));
    const input = stranger(["0900000047"]);
    // Asked in the same transaction, after the answer: one that a refused insert has broken would still commit without a
    // word, and only the next question would show it.
    const saveThenAsk = async (client: DbClient) => {
      const made = await createContact(client, second!, input);
      const holder = await client.query("select app.contact_for_phone($1) as id", ["0900000047"]);
      return { made, holder: (holder.rows as { id: string | null }[])[0]?.id };
    };
    let waiting: ReturnType<typeof saveThenAsk> | undefined;
    const kept = await withCompany(w.pool, first!, async (client) => {
      const id = idOf(await createContact(client, first!, input));
      waiting = withCompany(w.pool, second!, saveThenAsk);
      waiting.catch(() => undefined);
      // The second one waits for the first: seen in the database, not guessed from a delay.
      await vi.waitFor(async () => {
        const blocked = await w.db.owner.query(
          `select 1 from pg_stat_activity
            where datname = current_database() and wait_event_type = 'Lock' and query ilike '%into contacts%'`,
        );
        expect(blocked.rows).toHaveLength(1);
      }, 10_000);
      return id;
    });
    expect(await waiting).toEqual({ made: { taken: true }, holder: kept });
    expect(await count(company)).toBe(1);
  });

  it("goes with the caller's transaction when that one fails", async () => {
    const company = await freshCompany();
    const ctx = { userId: w.id.TL, companyId: company };
    const failing = withCompany(w.pool, ctx, async (client) => {
      idOf(await createContact(client, ctx, stranger(["0900000048"])));
      throw new Error("the next step failed");
    });
    await expect(failing).rejects.toThrow("the next step failed");
    expect(await count(company)).toBe(0);
  });

  it("takes the number of a contact that was removed", async () => {
    const company = await freshCompany();
    const old = idOf(await create("LA", company, stranger(["0900000050"])));
    const gone = await h.remove(request("LA", company, "DELETE", `/${old}`), old);
    expect(gone.status).toBe(204);
    expect(idOf(await create("TL", company, stranger(["0900000050"])))).not.toBe(old);
  });
});

describe("companies and rights stay the database's", () => {
  it("does not see another company's number, and writes only to its own", async () => {
    const [ours, theirs] = [await freshCompany(), await freshCompany()];
    await create("LA", theirs, stranger(["0900000051"]));
    expect(await create("LA", ours, stranger(["0900000051"]))).toHaveProperty("id");
    expect([await count(ours), await count(theirs)]).toEqual([1, 1]);
  });

  it("is refused when the company named is not the one of the transaction", async () => {
    const [ours, theirs] = [await freshCompany(), await freshCompany()];
    const wrong = withCompany(w.pool, { userId: w.id.TL, companyId: ours }, (client) =>
      createContact(client, { userId: w.id.TL, companyId: theirs }, stranger(["0900000052"])),
    );
    await expect(wrong).rejects.toMatchObject({ code: "42501" });
    expect([await count(ours), await count(theirs)]).toEqual([0, 0]);
  });

  it("is refused to a company admin, who may not add contacts", async () => {
    const company = await freshCompany();
    await expect(create("CA", company, stranger(["0900000053"]))).rejects.toMatchObject({
      code: "42501",
    });
    expect(await count(company)).toBe(0);
  });
});
