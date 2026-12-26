// The world of the inbox tests (row ZL-2): the brokerage, the fake Zalo and the real service of zalo-san.ts, with two list
// agents D and E, owners and the units they keep. Used by the scenes of hop-thu-canh.ts. Every word a person writes carries a
// mark of its own, so that it can be looked for where it must not be.
import { randomUUID } from "node:crypto";

import { expect, type Browser, type Page } from "@playwright/test";
import type pg from "pg";

import { pageReady } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { makeWorld, until } from "./zalo-san";

export const API = "/api/v1/messaging";
/** Numbers nobody has, in the form the product keeps. */
export const PHONE = (n: number) => `090000${String(n).padStart(4, "0")}`;

export type Entry = {
  id: string;
  /** Numbered over the whole database: a bigint, so it comes as text. */
  seq: string;
  kind: "in" | "out" | "note";
  body: string;
  text: string | null;
  author_name: string | null;
  delivery: string | null;
  why: string | null;
};
export type Inbox = Awaited<ReturnType<typeof makeInbox>>;

export async function makeInbox(owner: pg.Client, product: string) {
  const w = await makeWorld(owner, product);
  const [D, E, admin] = [
    await w.person("ListAgent", "D"),
    await w.person("ListAgent", "E"),
    w.people.CompanyAdmin,
  ];
  const rows = async <T extends object>(sql: string, values: unknown[] = []) =>
    (await owner.query<T>(sql, values)).rows;
  const id = async (sql: string, values: unknown[]) =>
    (await rows<{ id: string }>(sql, values))[0]!.id;

  const others: string[] = [];
  const channelOf = async (companyId: string) =>
    (
      await rows<{ id: string; state: string; ready: boolean }>(
        `select id, state, account_generation = generation as ready from messaging_channels where company_id = $1`,
        [companyId],
      )
    )[0];

  /** An owner's contact, with these numbers. */
  const contact = (name: string, phones: string[], companyId = w.companyId) =>
    id(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
       values ($1, $2, '{Seller}', $3, $4, $5, 'Referral') returning id`,
      [companyId, `[Tên] ${name}`, phones.join(", "), phones[0] ?? null, admin.id],
    );
  const own = (listing: string, contactId: string, companyId = w.companyId) =>
    owner.query(
      // With the side, as the door writes it for a contact nothing was merged into (migration 074).
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by, side)
       values ($1, $2, $3, 'Seller', $4, $2)`,
      [companyId, contactId, listing, admin.id],
    );
  /** A unit of `keeper`, known by `code`, owned by these contacts; with a price it may go to a customer. */
  async function unit(
    keeper: { id: string; name: string },
    code: string,
    owners: string[],
    more: { price?: number | null; confirmedDaysAgo?: number; companyId?: string } = {},
  ): Promise<string> {
    const { price = 3_250_000_000, confirmedDaysAgo, companyId = w.companyId } = more;
    const listing = await id(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                             last_confirmed_at, legal_status, occupant_type)
       values (gen_random_uuid(), $1, 'Active', $2, $3, $4, now() - make_interval(days => $5), 'Sổ hồng', 'Vacant')
       returning id`,
      [companyId, price, keeper.id, keeper.name, confirmedDaysAgo ?? null],
    );
    const pending = await id(
      "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
      [companyId, code],
    );
    await owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [listing, companyId, pending],
    );
    for (const contactId of owners) await own(listing, contactId, companyId);
    return listing;
  }

  /** The admin of a company scans the code with the phone of `account`; how that looks is row ZL-1's to measure. */
  async function connect(account = "own-1", by = { companyId: w.companyId, id: admin.id }) {
    await owner.query(
      "insert into messaging_channels (company_id) values ($1) on conflict (company_id) do nothing",
      [by.companyId],
    );
    const attempt = await id(
      `insert into messaging_channel_codes (company_id, channel_id, requested_by)
       select company_id, id, $2 from messaging_channels where company_id = $1
       on conflict (channel_id) do update set id = gen_random_uuid(), step = 'asking', image = null, name = null,
         expires_at = null, requested_by = excluded.requested_by, requested_at = now(), watched_at = now()
       returning id`,
      [by.companyId, by.id],
    );
    await until(async () => {
      const [code] = await rows<{ step: string }>(
        "update messaging_channel_codes set watched_at = now() where id = $1 returning step",
        [attempt],
      );
      return code?.step === "waiting" && w.zalo.codeOpen();
    }, "the code never came");
    w.zalo.scan("[Tên] Số của sàn");
    w.zalo.confirm(account);
    await ready(by.companyId);
  }
  /** Connected, and the account of this connection is known. */
  const ready = (companyId = w.companyId, ms = 30_000) =>
    until(
      async () => {
        const channel = await channelOf(companyId);
        return channel?.state === "connected" && channel.ready;
      },
      "the channel never became ready",
      ms,
    );

  /** Another brokerage, with its own admin, list agent, owner and unit. */
  async function neighbour() {
    const companyId = await id("insert into companies (name) values ($1) returning id", [
      `[Sàn bên cạnh ${randomUUID().slice(0, 8)}]`,
    ]);
    others.push(companyId);
    const boss = await w.person("CompanyAdmin", "QuanTriBenCanh", companyId);
    const agent = await w.person("ListAgent", "DauChuBenCanh", companyId);
    return { companyId, admin: { companyId, id: boss.id }, agent };
  }

  const world = {
    ...w,
    D,
    E,
    rows,
    contact,
    own,
    unit,
    connect,
    ready,
    neighbour,
    /** The unit has another keeper from now on. */
    handOver: (listing: string, to: { id: string; name: string }) =>
      owner.query(
        "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
        [listing, to.id, to.name],
      ),
    /** The contact has this number from now on, and no other. */
    renumber: async (contactId: string, phone: string) => {
      const lead = w.people.TeamLead;
      // In the team lead's session: the one role that changes any contact of the company.
      await owner.query("begin");
      try {
        await owner.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [lead.id, w.companyId],
        );
        await owner.query(
          "update contacts set phones = $2, phone_key = $2, updated_by = $3, version = version + 1 where id = $1",
          [contactId, phone, lead.id],
        );
        await owner.query("commit");
      } catch (error) {
        await owner.query("rollback");
        throw error;
      }
    },
    /** The person is a team lead beside being a list agent from now on, or no longer. */
    leads: (who: { id: string }, also: boolean) =>
      owner.query("update company_members set roles = $3 where company_id = $1 and user_id = $2", [
        w.companyId,
        who.id,
        also ? ["ListAgent", "TeamLead"] : ["ListAgent"],
      ]),
    disown: (listing: string, contactId: string) =>
      owner.query(
        `update listing_owners set removed_at = now(), removed_by = $3
          where listing_id = $1 and contact_id = $2 and removed_at is null`,
        [listing, contactId, admin.id],
      ),
    /** What the inbox holds for a contact, in the order of the screen. */
    entries: (contactId: string) =>
      rows<Entry>(
        `select e.* from conversation_entries e join conversations v on v.id = e.conversation_id
          where v.contact_id = $1 order by e.seq`,
        [contactId],
      ),
    tasks: (kind = "%") =>
      rows<{ id: string; state: string; why: string | null; phone: string | null }>(
        "select id, state, why, phone from messaging_tasks where company_id = $1 and kind like $2 order by placed_at",
        [w.companyId, kind],
      ),
    /** The calls the fake Zalo got, of one kind. */
    calls: (kind: "send-text" | "find-user" | "read-profile") =>
      w.zalo.calls.filter((call) => call.kind === kind),
    /** Everything the inbox knows of time becomes this much older: minutes pass without waiting for them. */
    async pass(seconds: number) {
      const ages: Record<string, string> = {
        messaging_channels:
          "state_at connected_at disconnected_at last_message_at service_seen_at lease_until account_since out_since gap_from gap_to held_until asked_at erased_at",
        conversations: "started_at last_entry_at",
        conversation_entries: "wrote_at arrived_at",
        messaging_tasks: "placed_at granted_at ended_at",
      };
      for (const [table, columns] of Object.entries(ages))
        await owner.query(
          `update ${table} set ${columns
            .split(" ")
            .map((c) => `${c} = ${c} - make_interval(secs => $2)`)
            .join(", ")} where company_id = $1`,
          [w.companyId, seconds],
        );
    },
    /** The service has asked the product this many times more. */
    async asked(times: number) {
      const from = w.line.bodies.length;
      await until(
        () => w.line.bodies.length >= from + times,
        "the service stopped asking",
        15_000 + times * 6_000,
      );
    },
    async stop() {
      await w.stop();
      for (const companyId of others)
        for (const table of [
          "messaging_tasks",
          "conversations",
          "messaging_channel_codes",
          "messaging_channels",
        ])
          await owner.query(`delete from ${table} where company_id = $1`, [companyId]);
    },
  };
  return {
    ...world,
    /** An owner whose number Zalo tells, with one unit of D: the message is recognised by itself. */
    async known(name: string, n: number, code: string, keeper = D) {
      const user = `zalo-${name.toLowerCase()}`;
      const phone = PHONE(n);
      const contactId = await contact(name, [phone]);
      const listing = await unit(keeper, code, [contactId]);
      w.zalo.addPerson({ user, phone, shows: phone, name: `[Tên] Zalo ${name}` });
      return { user, phone, contactId, listing, name: `[Tên] ${name}`, code };
    },
  };
}
export type Owner = Awaited<ReturnType<Inbox["known"]>>;

// The screen, by the words the owner approved

export const box = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn", exact: true });
export const noteBox = (page: Page) =>
  page.getByRole("textbox", { name: "Ghi chú nội bộ", exact: true });
export const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true });
export const talk = (page: Page) => page.getByRole("log");
export const search = (page: Page) => page.getByRole("searchbox");
export const rowOf = (page: Page, { contactId }: { contactId: string }) =>
  page.locator(`[data-contact="${contactId}"]`);
/** The entry of the conversation that carries these words. */
export const entryOf = (page: Page, text: string) =>
  talk(page).locator("[data-kind]").filter({ hasText: text });
export const unitsOf = (page: Page) =>
  page.getByRole("complementary", { name: "Căn của chủ nhà này" });

/** The screen has read its first answers. */
export async function inboxReady(page: Page): Promise<void> {
  await pageReady(page);
  await expect(page.locator('[data-slot="fill-frame"]')).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
}
export async function openInbox(page: Page, of?: { contactId: string }): Promise<void> {
  await page.goto(of ? `/inbox/${of.contactId}` : "/inbox");
  await inboxReady(page);
}
export async function enter(page: Page, email: string, of?: { contactId: string }): Promise<void> {
  await signInWithCode(page, email);
  await openInbox(page, of);
}

/** Another person at a machine of their own; closed with the browser context of the test's `browser`. */
export async function another(
  browser: Browser,
  page: Page,
  email: string,
  more: Parameters<Browser["newContext"]>[0] = {},
): Promise<Page> {
  const context = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    viewport: { width: 1440, height: 900 },
    ...more,
  });
  const theirs = await context.newPage();
  await signInWithCode(theirs, email);
  return theirs;
}

export async function send(page: Page, text: string): Promise<void> {
  await box(page).fill(text);
  await page.getByRole("button", { name: "Gửi", exact: true }).click();
  await expect(entryOf(page, text)).toBeVisible();
}

/** A conversation where the owner wrote first, open in front of D. */
export async function talking(
  page: Page,
  w: Inbox,
  a: Owner,
  text = "Căn này còn không em",
): Promise<void> {
  w.startService();
  await w.connect();
  w.zalo.message({ from: a.user, text });
  await until(async () => (await w.entries(a.contactId)).length === 1, "the message never came in");
  await enter(page, w.D.email, a);
  await expect(entryOf(page, text)).toBeVisible();
}

/** Calls a door of the inbox as the person of `page`. */
export async function door(
  page: Page,
  method: "GET" | "POST" | "PATCH" | "PUT",
  path: string,
  data?: object,
): Promise<{ status: number; body: Record<string, unknown>; text: string }> {
  const answer = await page.request.fetch(`${API}${path}`, { method, ...(data && { data }) });
  const text = await answer.text();
  return { status: answer.status(), body: JSON.parse(text) as Record<string, unknown>, text };
}

/** Nothing D was told goes against what the fake Zalo did: one call for a press at most, and «not sent» only when it was not. */
export async function honest(w: Inbox, contactId: string): Promise<void> {
  const sent = w.zalo.calls.map((call, n) => ({
    kind: call.kind,
    text: call["text"],
    how: w.zalo.answered[n]!.how,
  }));
  for (const entry of (await w.entries(contactId)).filter((e) => e.kind === "out")) {
    const calls = sent.filter((c) => c.kind === "send-text" && c.text === entry.text);
    expect(calls.length, "sent twice").toBeLessThanOrEqual(1);
    const got = calls[0] && typeof calls[0].how !== "object";
    if (entry.delivery === "not-sent") expect(got ?? false, "said not sent but sent").toBe(false);
    if (entry.delivery === "delivered")
      expect(calls[0]?.how, "said delivered but not sent").toBe("accept");
  }
}
