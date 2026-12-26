// Row ZL-4 (so-co-zalo-va-ket-ban, AC-7, eval E7): the table of tests/support/ket-ban-ai-lam-gi.ts, held against the doors
// with the permission table and against the database under the API role. A cell is «no» only when it was refused by right.
import { randomUUID } from "node:crypto";

import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { ContactList } from "@/modules/contacts";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import type { ActionName } from "@/modules/identity";
import { withCompany } from "@/modules/identity/with-company";
import { createPeopleHandlers } from "@/modules/messaging/people-http";
import type { LookupView, RelationView, ZaloPeople } from "@/modules/messaging/relation";
import { readRelations, readZaloPeople } from "@/modules/messaging/relation-store";

import { THINGS, WHO_MAY, type Layer, type Thing } from "../support/ket-ban-ai-lam-gi";
import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ABLE,
  as,
  connect,
  contact,
  conversationOf,
  GREETING,
  inbox,
  invite,
  look,
  lookUp,
  one,
  PHONE,
  poll,
  readTask,
  saw,
  unit,
  type Company,
} from "./hop-thu-world";

let w: World;
afterEach(() => dropWorld(w));

type Who = { person: Person; company?: Company; become?: (owner: string) => Promise<unknown> };
const roles = (who: Person, some: string, company: Company = "A") =>
  w.db.owner.query(
    "update company_members set roles = $3::text[] where company_id = $1 and user_id = $2",
    [w[company], w.id[who], some],
  );
/** Each of the eight, in an order where what one becomes is of no use to those after them. */
const PEOPLE: Record<string, Who> = {
  "the list agent who keeps the unit": { person: "LA" },
  "another list agent": { person: "X" },
  "the team lead": { person: "TL" },
  "a buyer's agent": { person: "BA" },
  "the company admin": { person: "CA" },
  "a list agent of another company": {
    person: "Y",
    company: "B",
    become: () => roles("Y", "{ListAgent}", "B"),
  },
  "a team lead who is a list agent and keeps a unit of theirs": {
    person: "TL",
    become: async (owner) => {
      await roles("TL", "{TeamLead,ListAgent}");
      await unit(w, "TL", owner);
    },
  },
  "no list agent any more, still named on the unit": {
    person: "LA",
    become: () => roles("LA", "{BuyerAgent}"),
  },
};

const doorOf =
  ({ person, company = "A" }: Who) =>
  async (_req: Request, action: ActionName) => {
    const { scope } = await one<{ scope: string | null }>(
      w,
      `select max(p.scope) as scope from app.permissions p join company_members m on p.role = any (m.roles)
        where m.company_id = $1 and m.user_id = $2 and p.action = $3`,
      [w[company], w.id[person], action],
    );
    if (!scope) return "forbidden" as const;
    return {
      pool: w.pool,
      ctx: { userId: w.id[person], companyId: w[company] },
      scope,
    } as never;
  };
const post = (body: object) =>
  new Request("http://x/x", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ requestId: randomUUID(), ...body }),
  });
const get = () => new Request("http://x/x");

type Owner = { id: string; conversation: string; task: string };
type Ask = (who: Who, owner: Owner) => Promise<unknown>;
/** «yes», «no» by right, or what else came back, which is neither. */
const said = (status: number, body: unknown) =>
  status === 200 ? "y" : status === 403 ? "-" : JSON.stringify([status, body]);

/** The one who pressed is somebody: `task` was placed by them, or by a colleague of theirs. */
const pressedBy = (task: string, person: Person) =>
  w.db.owner.query("update messaging_tasks set requested_by = $2 where id = $1", [
    task,
    w.id[person],
  ]);
const found = (view: { state?: string } | null) =>
  view?.state === "found" ? "y" : JSON.stringify(view).includes("[Tên] Z") ? "name" : "-";
const result: Ask = async (who, { task }) => {
  const res = await createPeopleHandlers({ door: doorOf(who), withCompany }).result(get(), task);
  return found((await res.json()) as LookupView);
};
const mark = (view: RelationView | null | undefined) => (view?.known === "person" ? "y" : "-");

const DOOR: Record<Thing, Ask> = {
  look: async (who, { id }) => {
    const people = createPeopleHandlers({ door: doorOf(who), withCompany });
    const res = await people.lookContact(post({ contactId: id }));
    return said(res.status, await res.json());
  },
  "own result": result,
  "a colleague's result": result,
  invite: async (who, { conversation }) => {
    const people = createPeopleHandlers({ door: doorOf(who), withCompany });
    const res = await people.invite(post({ conversationId: conversation, greeting: GREETING }));
    return said(res.status, await res.json());
  },
  mark: async (who, { id }) => {
    const people = createPeopleHandlers({ door: doorOf(who), withCompany });
    const res = await people.relation(get(), id);
    const body = (await res.json()) as { relation?: RelationView };
    return res.status === 200 ? mark(body.relation) : said(res.status, body);
  },
  column: async (who, { id }) => {
    const res = await createContactsHandlers({ door: doorOf(who), withCompany }).list(
      get(),
      readZaloPeople,
    );
    if (res.status !== 200) return said(res.status, await res.json());
    const { beside } = (await res.json()) as ContactList & { beside: ZaloPeople | null };
    return mark(beside?.relations?.[id]);
  },
};
const placed = ({ why }: { why?: string }) => (why ? (why === "not-allowed" ? "-" : why) : "y");
const raw: Ask = async ({ person, company }, { task }) => {
  const view = await readTask(w, person, task, company);
  return view && "result" in view ? "y" : "-";
};
const TABLE: Record<Thing, Ask> = {
  look: async ({ person, company }, { id }) =>
    placed(await lookUp(w, person, PHONE, { contactId: id, card: true }, company)),
  "own result": raw,
  "a colleague's result": raw,
  invite: async ({ person, company }, { conversation }) =>
    placed(await invite(w, person, conversation, {}, company)),
  mark: ({ person, company }, { conversation }) =>
    as(
      w,
      person,
      async (c) =>
        (
          await c.query("select 1 from messaging_relations where conversation_id = $1", [
            conversation,
          ])
        ).rows.length
          ? "y"
          : "-",
      company,
    ),
  column: ({ person, company }, { id }) =>
    as(w, person, async (c) => mark((await readRelations(c))[id]), company),
};

it("eight people, six things, at the doors and in the database: 96 cells as written, and what the page is given", async () => {
  w = await inbox("ket_ban_ai_lam_gi");
  await connect(w, "tai-khoan-b", "B");
  await poll(w, ABLE);
  const id = await contact(w, [PHONE]);
  await unit(w, "LA", id);
  const task = await look(w, "LA", id, PHONE, saw("u1", "none"));
  const owner = { id, conversation: (await conversationOf(w, "u1")).id, task };
  /** Nothing one of them did stands in the way of the next. */
  const undo = async () => {
    await w.db.owner.query(
      "update messaging_relations set invited_at = null, invited_by = null, invite_task = null",
    );
    await w.db.owner.query("delete from messaging_tasks where id <> $1", [task]);
  };

  const got: Record<string, Record<string, string>> = {};
  const want: Record<string, Record<string, string>> = {};
  for (const [name, who] of Object.entries(PEOPLE)) {
    await who.become?.(id);
    got[name] = {};
    want[name] = {};
    for (const [layer, asks] of [
      ["door", DOOR],
      ["table", TABLE],
    ] as [Layer, Record<Thing, Ask>][])
      for (const [at, thing] of THINGS.entries()) {
        await pressedBy(
          task,
          thing === "a colleague's result" ? (who.person === "BA" ? "CA" : "BA") : who.person,
        );
        got[name][`${layer}: ${thing}`] = String(await asks[thing](who, owner));
        want[name][`${layer}: ${thing}`] = WHO_MAY[name]![layer]![at]!;
        await undo();
      }
    const page = await as(w, who.person, (c) => readZaloPeople(c), who.company);
    got[name].page = !page ? "nothing" : page.relations?.[id] ? "theirs" : "not theirs";
    want[name].page = WHO_MAY[name]!.page;
  }
  expect(Object.keys(got).sort()).toEqual(Object.keys(WHO_MAY).sort());
  expect(Object.values(got).flatMap((cells) => Object.keys(cells))).toHaveLength(8 * (2 * 6 + 1));
  expect(got).toEqual(want);
}, 120_000);
