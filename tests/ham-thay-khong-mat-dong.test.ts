// Row ZL-3 replaces functions of the rows before it, and those rows change them too: a body copied from the wrong one loses, in
// silence, a rule somebody else added. Here every line of the latest earlier body stands in the new one, in the same order. A line
// changed on purpose is written down below; one that is written down and still stands is an error too, or the list would rot.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "vitest";

const DIR = join(import.meta.dirname, "../db/migrations");
/** The migrations of row ZL-3. */
const FIRST = 74;
const LAST = 77;

const RIGHT_ASKED_ELSEWHERE = [
  "select exists (select from public.company_members m",
  "join app.permissions p on p.role = any (m.roles) and p.action = p_action",
  "where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null)",
  "and (p_contact is null",
  "or exists (select from public.listing_owners o",
  "join public.listings l on l.id = o.listing_id and l.company_id = o.company_id",
  "where o.contact_id = p_contact and o.company_id = p_company and o.removed_at is null",
  "and l.removed_at is null and l.list_agent_user_id = p_user));",
];
/** The lines 074 to 077 change on purpose, by the function that loses them. */
const CHANGED: Record<string, readonly string[]> = {
  // The side of a unit may change, and nothing else about its owner.
  "074 app.listing_owner_removal_only": [
    "(old.id, old.company_id, old.contact_id, old.listing_id, old.contact_type, old.created_by, old.created_at) then",
  ],
  // The whole rule moved into app.messaging_right_holds, where a role that reads the company has its own line.
  "074 app.messaging_still_allowed": RIGHT_ASKED_ELSEWHERE,
  // Somebody saved as a contact is no stranger any more: nothing of theirs goes after 30 days.
  "074 app.messaging_tidy": [
    "where v.id = e.conversation_id and v.contact_id is null and e.arrived_at <= now() - interval '30 days'",
    "where v.contact_id is null and (p_company is null or v.company_id = p_company)",
  ],
  "074 app.messaging_store_message": [
    "select v.id, v.contact_id into v_id, v_contact from public.conversations v",
    // Somebody found before they wrote: the conversation begins with their first message, not with the hour of the lookup.
    "set status = 'open', last_in_seq = v_seq, last_entry_at = now(), started_at = least(v.started_at, v_wrote)",
  ],
  // The line on somebody unknown counts only those nobody looks after.
  "074 app.messaging_state": [
    "'held', coalesce(v_state = 'connected' and v_channel.held_until > now(), false),",
  ],
  // At the press the question is about the person, and only in their own session; at the grant it is about the task.
  "076 app.messaging_still_allowed": [
    "or identity.session_user_id() is distinct from p_user",
    "or not app.messaging_only_buys(p_company, p_contact));",
  ],
  // The conversation is held before its lines are taken, and never waited for.
  "076 app.messaging_tidy": [
    "delete from public.conversation_entries e using public.conversations v",
    "where v.id = e.conversation_id and v.contact_id is null and v.saved_contact is null and e.arrived_at <= now() - interval '30 days'",
    "and (p_company is null or v.company_id = p_company);",
    "where v.contact_id is null and v.saved_contact is null and (p_company is null or v.company_id = p_company)",
    "and not exists (select from public.conversation_entries e where e.conversation_id = v.id);",
  ],
  // The second number of an owner shows somebody unknown: the reason says to call, not to merge two contacts.
  "076 app.messaging_take_result": [
    "update public.messaging_tasks t set why = 'attached' where t.id = v_task.id;",
  ],
  "076 app.messaging_link_found": [
    "update public.messaging_tasks t set contact_id = p_contact, why = 'attached' where t.id = v_task.id;",
  ],
  // Whoever has the messages may have them by a saving alone.
  "076 app.mark_same_number_for_erase": [
    "join public.contacts c on c.id = v.contact_id and c.company_id = v.company_id",
  ],
  "076 app.messaging_refusal": [
    "if v_talk.contact_id is null",
    "or not app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind)) then",
    "elsif not app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind)) then",
  ],
};

type Migration = { name: string; sql: string };
const migrations = (): Migration[] =>
  readdirSync(DIR)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(DIR, name), "utf8") }));

const FUNCTION =
  /create (?:or replace )?function\s+([\w.]+)\s*\([^$]*?\breturns\b[^$]*?\bas\s+(\$\w*\$)(.*?)\2/gis;
const linesOf = (body: string) =>
  body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("--"));

/** The lines of `before` that `after` does not have, reading both from top to bottom. */
function lost(before: readonly string[], after: readonly string[]): string[] {
  let from = 0;
  return before.filter((line) => {
    const at = after.indexOf(line, from);
    if (at >= 0) from = at + 1;
    return at < 0;
  });
}

function faults(all: readonly Migration[], changed = CHANGED): string[] {
  const latest = new Map<string, string[]>();
  const found: string[] = [];
  const met = new Set<string>();
  for (const { name, sql } of all) {
    const number = Number(name.slice(0, 3));
    for (const [, fn = "", , body = ""] of sql.matchAll(FUNCTION)) {
      const lines = linesOf(body);
      const before = latest.get(fn);
      latest.set(fn, lines);
      if (!before || number < FIRST || number > LAST) continue;
      const key = `${name.slice(0, 3)} ${fn}`;
      met.add(key);
      const gone = lost(before, lines);
      const meant = changed[key] ?? [];
      for (const line of gone.filter((l) => !meant.includes(l)))
        found.push(`${key}: a replaced function lost lines of the one before it: ${line}`);
      for (const line of meant.filter((l) => !gone.includes(l)))
        found.push(`${key}: written down as changed, and still there: ${line}`);
    }
  }
  for (const key of Object.keys(changed))
    if (!met.has(key)) found.push(`${key}: written down, and replaces nothing`);
  return found;
}

it("a function that is replaced keeps every line of the one before it", () => {
  const all = migrations();
  expect(faults(all)).toEqual([]);
  // It really compares something: five of the functions 074 replaces are written down, a sixth keeps every line.
  expect(faults(all, {}).length).toBeGreaterThan(10);
});

it.each(["app.messaging_service_report", "app.messaging_tidy"])(
  "a line of the earlier %s left out is seen",
  (fn) => {
    const all = migrations();
    const own = all.find(({ name }) => name.startsWith("074_"))!;
    const body = [...own.sql.matchAll(FUNCTION)].find(([, name]) => name === fn)!;
    const line = linesOf(body[3]!).find((l) => l.length > 40 && !own.sql.split(l)[2])!;
    const copy = { ...own, sql: own.sql.replace(line, "") };
    expect(faults(all.map((m) => (m === own ? copy : m)))).toContainEqual(
      expect.stringContaining("a replaced function lost lines of the one before it"),
    );
  },
);

it("a line written down as changed that still stands is seen", () => {
  const [line] = CHANGED["074 app.messaging_state"]!;
  const more = { ...CHANGED, "074 app.messaging_state": [line!, "begin"] };
  expect(faults(migrations(), more)).toContainEqual(expect.stringContaining("still there: begin"));
});
