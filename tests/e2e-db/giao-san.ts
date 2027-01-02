// What the browser tests of row ZL-3 share: owners and people nobody knows who wrote, a conversation given through the door as a
// team lead gives it, and what a refused call must leave as it was. The world itself is hop-thu-san.ts.
import { randomUUID } from "node:crypto";

import { expect, type Browser, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { test } from "../../tools/e2e_templates/fixture";
import { another, door, enter, inboxReady, makeInbox, type Inbox } from "./hop-thu-san";
import { until } from "./zalo-san";

export const SEEN_MS = 30_000;
export const UNKNOWN = "Người chưa nhận ra";

/** The people of ZL-3 beside D and E: F is a list agent who keeps nothing, G the team lead, Q the admin, K a buyer's agent. */
export type Crew = Inbox & { F: { id: string; email: string; name: string } } & Record<
    "G" | "Q" | "K",
    { id: string; email: string; name: string }
  >;

export type Scene = { ms: number; run: (page: Page, w: Crew, browser: Browser) => Promise<void> };
export type Scenes = Record<string, Scene>;
/** Adds a scene to those of its file. */
export const into =
  (all: Scenes) =>
  (name: string, ms: number, run: Scene["run"]): void => {
    if (name in all) throw new Error(`two scenes are named «${name}»`);
    all[name] = { ms, run };
  };

/** Plays one scene in a brokerage of its own; `end` clears it away. */
export async function play(
  { run }: Scene,
  owner: pg.Client,
  baseURL: string,
  page: Page,
  browser: Browser,
): Promise<{ end: () => Promise<void>; failed: unknown }> {
  const w = await makeInbox(owner, baseURL);
  const { TeamLead: G, CompanyAdmin: Q, BuyerAgent: K } = w.people;
  const F = await w.person("ListAgent", "F");
  const before = new Set(browser.contexts());
  const failed = await run(page, { ...w, F, G, Q, K }, browser).then(
    () => null,
    (error: unknown) => error ?? new Error("it failed without a word"),
  );
  // The browser lives on through every file of a run: people left at their machines add up to gigabytes, more than a CI
  // machine has. After a red scene they stay, for the pictures of the failure; the run then takes a new browser by itself.
  const opened = failed === null ? browser.contexts().filter((c) => !before.has(c)) : [];
  // A window that does not close is this scene's fault, said only after `end` has cleared its brokerage away.
  const stuck = (await Promise.allSettled(opened.map((c) => c.close()))).find(
    (r) => r.status === "rejected",
  );
  return { end: () => w.stop(), failed: failed ?? stuck?.reason ?? null };
}

/** Every scene of a file, once, at 1440. */
export function runAll(scenes: Scenes): void {
  let owner: pg.Client;
  test.beforeAll(async () => {
    owner = new pg.Client({ connectionString: DB_URL });
    await owner.connect();
  });
  test.afterAll(async () => {
    await owner.end();
  });
  for (const [name, scene] of Object.entries(scenes))
    test(name, async ({ page, browser, baseURL }, info) => {
      test.skip(
        info.project.name !== "1440",
        "the way through the service is measured once, at 1440",
      );
      test.setTimeout(scene.ms);
      const { failed, end } = await play(scene, owner, baseURL!, page, browser);
      const [cleared] = await Promise.allSettled([end()]);
      // Clearing up after a red scene often fails as well, and must not take the place of what went wrong.
      if (failed) {
        if (cleared.status === "rejected")
          await info.attach("clearing up failed too", { body: String(cleared.reason) });
        throw failed;
      }
      if (cleared.status === "rejected") throw cleared.reason;
    });
}

/** `page` for the first of these people, and a page of their own for each of the others. */
export async function pagesOf<Who extends string>(
  browser: Browser,
  page: Page,
  people: Record<Who, { email: string }>,
): Promise<Record<Who, Page>> {
  const [first, ...rest] = Object.keys(people) as [Who, ...Who[]];
  await enter(page, people[first].email);
  const pages = { [first]: page } as Record<Who, Page>;
  for (const who of rest) {
    pages[who] = await another(browser, page, people[who].email);
    await pages[who].goto("/inbox");
  }
  return pages;
}

// Conversations

export const letGo = (w: Inbox, listing: string) =>
  w.owner.query(
    "update listings set list_agent_user_id = null, list_agent_full_name = null where id = $1",
    [listing],
  );
export const talkOf = async (w: Inbox, user: string): Promise<string> =>
  (
    await w.rows<{ id: string }>(
      "select id from conversations where company_id = $1 and zalo_user = $2 order by started_at desc limit 1",
      [w.companyId, user],
    )
  )[0]!.id;
const linesOf = async (w: Inbox, user: string) =>
  (
    await w.rows<{ text: string }>(
      `select e.text from conversation_entries e join conversations v on v.id = e.conversation_id
        where v.company_id = $1 and v.zalo_user = $2 and e.kind = 'in' order by e.seq`,
      [w.companyId, user],
    )
  ).map((line) => line.text);

/** They write, and the brokerage has it; gives the conversation. */
export async function writes(w: Inbox, user: string, text: string): Promise<string> {
  w.zalo.message({ from: user, text });
  await until(async () => (await linesOf(w, user)).includes(text), "message lost", SEEN_MS);
  // The machine reads the profile of whoever is new by itself, a moment later. Until then nobody has the conversation.
  const reading = `select 1 from messaging_tasks where company_id = $1 and kind = 'read-profile' and state in ('waiting', 'granted')`;
  await until(
    async () => (await w.rows(reading, [w.companyId])).length === 0,
    "a profile nobody read",
    SEEN_MS,
  );
  return talkOf(w, user);
}
/** Somebody who only buys, written as such from the start: the kinds of a contact do not change without the person who changes them. */
export async function buyer(w: Inbox, name: string, phone: string): Promise<string> {
  const [row] = await w.rows<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
     values ($1, $2, '{Buyer}', $3, $3, $4, 'Referral') returning id`,
    [w.companyId, `[Tên] ${name}`, phone, w.people.TeamLead.id],
  );
  return row!.id;
}
/** Somebody whose profile shows no number. Zalo tells their name, and the picture they have, to whoever looks them up. */
export function hidden(w: Inbox, user: string, phone: string, avatarUrl?: string) {
  w.zalo.addPerson({ user, phone, name: `[Tên] chuoi-ten-zalo-${user}`, avatarUrl });
  return { user, phone };
}

export const assignmentOf = async (w: Inbox, id: string) =>
  (
    await w.rows<{ assignment: string | null }>(
      "select assignment from conversations where id = $1",
      [id],
    )
  )[0]!.assignment;
/** Gives the conversation as `page`, or takes it back with `to` empty. */
export async function give(page: Page, w: Inbox, id: string, to: string | null): Promise<void> {
  const body = { requestId: randomUUID(), to, seen: await assignmentOf(w, id) };
  const said = await door(page, "POST", `/conversations/${id}/assignment`, body);
  expect(said.status, `not given: ${said.text}`).toBe(200);
}

/**
 * Whatever was asked of Zalo by now has come to its end, so that what is counted next is all there is. The service is offered a task,
 * asks for it, and only then calls: it may have asked twice before the call is made, and a count made then misses the call.
 */
export async function allOver(w: Inbox): Promise<void> {
  await w.asked(2);
  await until(
    async () =>
      (
        await w.rows("select 1 from messaging_tasks where company_id = $1 and ended_at is null", [
          w.companyId,
        ])
      ).length === 0,
    "a task that never ended",
    90_000,
  );
}

/** What a refused call must leave as it was: a digest of each table the inbox writes. */
export const written = (w: Inbox) =>
  Promise.all(
    [
      "conversations",
      "conversation_entries",
      "messaging_tasks",
      "conversation_viewers",
      "conversation_cards",
      "conversation_photos",
      "listing_photos",
      "contacts",
      "messaging_relations",
      "contact_numbers",
      "number_lookups",
    ].map(
      async (table) =>
        (
          await w.rows<{ sum: string }>(
            `select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) as sum from ${table} t where company_id = $1`,
            [w.companyId],
          )
        )[0]!.sum,
    ),
  );

/** The conversations this person's own list has, by the door. */
export async function listOf(page: Page): Promise<string[]> {
  const { status, body, text } = await door(page, "GET", "/inbox");
  expect(status, text).toBe(200);
  return (body["conversations"] as { id: string }[]).map(({ id }) => id).sort();
}

/** What was said without the spaces and dots a number may be written with: a number cut in groups is a number all the same. */
export const bare = (text: string) => text.replace(/[\s.\u00a0-]/g, "");

// The screen

export const charge = (page: Page) => page.getByRole("combobox", { name: "Người phụ trách" });
export const rowOfTalk = (page: Page, id: string) => page.locator(`[data-conversation="${id}"]`);
export async function openTalk(page: Page, id: string): Promise<void> {
  await page.goto(`/inbox?conversation=${id}&place=all`);
  await inboxReady(page);
}
/** Gives the open conversation with the box over it. */
export async function giveOnScreen(page: Page, to: string): Promise<void> {
  await charge(page).click();
  await page.getByRole("option", { name: to }).click();
}
