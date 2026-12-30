// The world of the tests of a buyer on Zalo (row ZL-8a): the brokerage of ket-ban-san.ts, with two buyer's agents K and K2 and
// the buyers they look after. The words are written by hand from the table the owner of the product approved. Test data only.
import { expect, type Page } from "@playwright/test";

import { LOOK, NOT_FRIEND, openContact, panel, peopleWorld, result, SOON } from "./ket-ban-san";
import { door } from "./hop-thu-san";
import { until } from "./zalo-san";

export const NOT_FROM_INBOX = "Không nhắn được cho liên hệ này từ Hộp thư. Nhờ Trưởng nhóm.";
export const FROM = "Gửi từ Zalo của sàn, khách không thấy tên bạn.";

export function buyersWorld() {
  const at = peopleWorld();
  return {
    /** Whom the tests of ZL-4 already know how to make: the brokerage, its owners and the calls of the fake Zalo. */
    at,
    get K() {
      return at.w.people.BuyerAgent;
    },
    get lead() {
      return at.w.people.TeamLead;
    },
    secondAgent: () => at.w.person("BuyerAgent", "K2"),
    /** A buyer on Zalo whom nobody has looked up; `keeper`: they own a unit of this person's as well. */
    async buyer(
      n: number,
      agent: { id: string },
      keeper?: { id: string; name: string },
      relation: "none" | "friend" = "none",
    ): Promise<{ user: string; phone: string; contact: string; name: string; zalo: string }> {
      const phone = `09000000${n}`;
      const user = `khach-${n}`;
      at.w.zalo.addPerson({ user, phone, name: `[Tên] Zalo ${n}`, relation });
      const contact = await at.w.contact(`Khách ${n}`, [phone]);
      await this.asLead(
        `update contacts set contact_types = $2, owner_member = $3, updated_by = $4, version = version + 1 where id = $1`,
        (lead) => [contact, keeper ? ["Buyer", "Seller"] : ["Buyer"], agent.id, lead],
      );
      if (keeper) await at.w.unit(keeper, `MAU-08${n}`, [contact]);
      return { user, phone, contact, name: `[Tên] Khách ${n}`, zalo: `[Tên] Zalo ${n}` };
    },
    tasks: (kind: "find-user" | "ask-friend" | "send-text") => at.w.tasks(kind),
    /** They write to the brokerage's Zalo, and the brokerage has it: under their contact, or of nobody known yet. */
    async wrote(who: { user: string }, text: string): Promise<string> {
      at.w.zalo.message({ from: who.user, text });
      let talk: string | undefined;
      await until(
        async () => {
          const [line] = await at.w.rows<{ id: string }>(
            `select v.id from conversations v join conversation_entries e on e.conversation_id = v.id
              where v.company_id = $1 and v.zalo_user = $2 and e.text = $3`,
            [at.w.companyId, who.user, text],
          );
          talk = line?.id;
          return Boolean(talk);
        },
        "message lost",
        SEEN.timeout,
      );
      return talk!;
    },
    /** A change of the contacts in the team lead's own session, so that every guard of the database sees who made it. */
    async asLead(sql: string, values: (lead: string) => unknown[]): Promise<void> {
      const { id } = at.w.people.TeamLead;
      await at.owner.query("begin");
      try {
        await at.owner.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [id, at.w.companyId],
        );
        await at.owner.query(sql, values(id));
        await at.owner.query("commit");
      } catch (error) {
        await at.owner.query("rollback");
        throw error;
      }
    },
  };
}

/** How long until what changed elsewhere is on a screen nobody touches. */
export const SEEN = { timeout: 30_000 };

/**
 * Looks the buyer up at the door the button presses, in the session of this page: for a test that only needs them found.
 * The button itself is pressed in khach-moi.spec.ts and khach-tim.spec.ts.
 */
export async function known(page: Page, who: { contact: string }): Promise<string> {
  const placed = await door(page, "POST", "/lookups/contact", {
    contactId: who.contact,
    requestId: crypto.randomUUID(),
  });
  expect(placed.status, placed.text).toBeLessThan(300);
  const task = placed.body["taskId"] as string;
  await expect
    .poll(async () => (await door(page, "GET", `/lookups/${task}`)).body["state"], SEEN)
    .toBe("found");
  return task;
}

/** Looks the buyer up from their record; Zalo says that they are not a friend. */
export async function found(page: Page, who: { name: string; zalo: string }): Promise<void> {
  await openContact(page, who.name);
  await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(result(page)).toContainText(who.zalo, SOON);
  await expect(result(page)).toContainText(NOT_FRIEND);
}

/** The buyer goes to another agent, is taken out of the book, or is made one with another contact, by the team lead. */
export const TO_AGENT =
  "update contacts set owner_member = $2, updated_by = $3, version = version + 1 where id = $1";
export const REMOVED =
  "update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1 where id = $1";
export const MERGED =
  "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1";

/** What a person reads of somebody on Zalo in the record that is open, without their name. */
export async function saysOf(page: Page, name: string): Promise<string> {
  const said = page.locator('[data-slot="zalo-result"]').first();
  await expect(said).toBeVisible();
  return (await said.innerText()).replaceAll(name, "[ai]").trim();
}
