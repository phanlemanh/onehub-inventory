// Row ZL-3 replaces functions of the rows before it, and those rows change them too: a body copied from the wrong one loses, in
// silence, a rule somebody else added. Here every line of the latest earlier body stands in the new one, in the same order. A line
// changed on purpose is written down below; one that is written down and still stands is an error too, or the list would rot.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "vitest";

const DIR = join(import.meta.dirname, "../db/migrations");
/** From the first migration of row ZL-3 on, whichever row writes it: a later one copies the bodies of these. */
const FIRST = 74;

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
/** The lines changed on purpose, by the file and the function: two files of one number may replace the same function. */
const CHANGED: Record<string, readonly string[]> = {
  // The side of a unit may change, and nothing else about its owner.
  "074_giao_va_quyen_hop_thu app.listing_owner_removal_only": [
    "(old.id, old.company_id, old.contact_id, old.listing_id, old.contact_type, old.created_by, old.created_at) then",
  ],
  // The whole rule moved into app.messaging_right_holds, where a role that reads the company has its own line.
  "074_giao_va_quyen_hop_thu app.messaging_still_allowed": RIGHT_ASKED_ELSEWHERE,
  // Somebody saved as a contact is no stranger any more: nothing of theirs goes after 30 days.
  "074_giao_va_quyen_hop_thu app.messaging_tidy": [
    "where v.id = e.conversation_id and v.contact_id is null and e.arrived_at <= now() - interval '30 days'",
    "where v.contact_id is null and (p_company is null or v.company_id = p_company)",
  ],
  "074_giao_va_quyen_hop_thu app.messaging_store_message": [
    "select v.id, v.contact_id into v_id, v_contact from public.conversations v",
    // Somebody found before they wrote: the conversation begins with their first message, not with the hour of the lookup.
    "set status = 'open', last_in_seq = v_seq, last_entry_at = now(), started_at = least(v.started_at, v_wrote)",
  ],
  // The line on somebody unknown counts only those nobody looks after.
  "074_giao_va_quyen_hop_thu app.messaging_state": [
    "'held', coalesce(v_state = 'connected' and v_channel.held_until > now(), false),",
  ],
  // At the press the question is about the person, and only in their own session; at the grant it is about the task.
  "076_khoa_va_xac_nhan app.messaging_still_allowed": [
    "or identity.session_user_id() is distinct from p_user",
    "or not app.messaging_only_buys(p_company, p_contact));",
  ],
  // The conversation is held before its lines are taken, and never waited for.
  "076_khoa_va_xac_nhan app.messaging_tidy": [
    "delete from public.conversation_entries e using public.conversations v",
    "where v.id = e.conversation_id and v.contact_id is null and v.saved_contact is null and e.arrived_at <= now() - interval '30 days'",
    "and (p_company is null or v.company_id = p_company);",
    "where v.contact_id is null and v.saved_contact is null and (p_company is null or v.company_id = p_company)",
    "and not exists (select from public.conversation_entries e where e.conversation_id = v.id);",
  ],
  // The second number of an owner shows somebody unknown: the reason says to call, not to merge two contacts.
  "076_khoa_va_xac_nhan app.messaging_take_result": [
    "update public.messaging_tasks t set why = 'attached' where t.id = v_task.id;",
  ],
  "076_khoa_va_xac_nhan app.messaging_link_found": [
    "update public.messaging_tasks t set contact_id = p_contact, why = 'attached' where t.id = v_task.id;",
  ],
  // Whoever has the messages may have them by a saving alone.
  "076_khoa_va_xac_nhan app.mark_same_number_for_erase": [
    "join public.contacts c on c.id = v.contact_id and c.company_id = v.company_id",
  ],
  "076_khoa_va_xac_nhan app.messaging_refusal": [
    "if v_talk.contact_id is null",
    "or not app.messaging_still_allowed(p_channel.company_id, p_user, v_talk.contact_id, app.messaging_task_action(p_kind)) then",
    "elsif not app.messaging_still_allowed(p_channel.company_id, p_user, p_contact, app.messaging_task_action(p_kind)) then",
  ],
  // The same condition, with a comma after it: one more column follows, holds_own.
  "077_goi_ai_khi_khong_ro_can_cua_ben_nao app.messaging_sides": [
    "exists (select from units u where coalesce(u.side, t.id) = t.id)",
  ],
  "077_goi_ben_con_lai app.messaging_sides": [
    // The same rows and the same `live`, with the contact, the unit and the hour beside them.
    "select o.side, o.removed_at is null and l.removed_at is null as live",
    // Both ways of owning a unit stand, the count read once; a third is added: two contacts merged that both stood at the unit.
    "exists (select from units u where u.live and (u.side = t.id or (select count(*) from tree) = 1))",
  ],
  // The book is read once a conversation. A side still has to hold a unit and to be covered by the number; whose units are not known
  // is called only as the one side left, where before any side the person had not been at would do.
  "077_goi_ben_con_lai app.messaging_sure_numbers": [
    "and exists (select from app.messaging_sides(v.company_id, j.about) s",
    "where s.holds_unit and s.side = any (n.covers)",
    "and (s.holds_own or (cardinality(came.sides) > 0 and s.side <> all (came.sides)))",
  ],
  // The hour and the id decide as before, after a first question: does whoever it was given to still read the conversation.
  "077_gop_giu_lan_giao_con_hieu_luc app.messaging_one_assignment": [
    "order by v.assigned_at desc, v.id limit 1;",
  ],
  // The three conditions are asked in v_beside, word for word; the names are then of those who still read the conversation.
  "077_ten_nguoi_dang_mo_cuoc app.messaging_here": [
    "from public.conversation_viewers w",
    "join app.messaging_people(v_company) p on p.user_id = w.user_id",
    "where w.conversation_id = p_conversation and w.user_id <> v_user and w.seen_at > now() - interval '45 seconds');",
  ],
  // The same four answers, each with the mark of somebody set aside when they are.
  "077_thoi_moi_nguoi_da_gat_ra app.conversation_lock": [
    `return '{"reminder": "late-number"}';`,
    "return case when v_find.number_id is not null",
    `and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb end;`,
    "when v_call.why = 'no-sure-number' then 'no-sure-number' end);",
  ],
  // The units are taken first and their owners looked up by them, so that no unit is asked about once for each owner. The same rows.
  "077_tinh_mot_lan_luat_doc app.my_owner_contacts": [
    "from public.listings l",
    "join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id and o.removed_at is null",
    "and l.list_agent_user_id::text = current_setting('app.user_id', true);",
  ],
  // Both questions moved into app.messaging_not_surely_owner, which asks them of somebody who never wrote as well.
  "077_xet_moi_nguoi_chua_chac app.messaging_refusal": [
    "if app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then",
    "if app.messaging_set_aside(v_talk, v_talk.contact_id) then",
    "return 'locked';",
    "end if;",
    "return app.messaging_invite_refusal(v_talk, p_task);",
  ],
  "077_xet_moi_nguoi_chua_chac app.conversation_lock": [
    `select case when app.messaging_set_aside(v, v.contact_id) then '{"aside": true}'::jsonb else '{}'::jsonb end into v_aside`,
  ],
  // Row ZL-5. A second variable beside it, and a column more: the unit a message asks about.
  "078_tin_hoi_ve_can app.messaging_refusal": ["v_talk public.conversations;"],
  "078_tin_hoi_ve_can app.messaging_place_task": [
    "request_id)",
    "case v_task.state when 'waiting' then 'sending' else 'not-sent' end, v_task.why, v_request)",
  ],
  // Somebody who is a friend may be written to first.
  "079_nhan_chu_nha_dau_tien app.messaging_refusal": [
    "elsif p_kind = 'send-text' and v_talk.last_in_seq is null then",
  ],
  // The mark "unsure" in the place of "aside", which 079_xet_nguoi_chua_chac puts back beside it.
  "079_xet_nguoi_bi_gat_ra_truoc app.conversation_lock": [
    "|| case when (select app.messaging_set_aside(v, v.contact_id) from public.conversations v where v.id = p_conversation)",
    `then '{"aside": true}'::jsonb else '{}'::jsonb end;`,
  ],
  // The same question with one more before it, on one line.
  "079_xet_nguoi_bi_gat_ra_truoc app.messaging_refusal": [
    "if app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then",
  ],
  // Both rows at last: the invitation as 077_xet_moi_nguoi_chua_chac asks it, and the four answers of the lock with its mark.
  "079_xet_nguoi_chua_chac app.messaging_refusal": [
    "if app.messaging_set_aside(v_talk, v_talk.contact_id) or app.messaging_lock(v_talk.id) ->> 'why' like 'merged%' then",
    "return 'locked';",
    "end if;",
    "return app.messaging_invite_refusal(v_talk, p_task);",
  ],
  "079_xet_nguoi_chua_chac app.conversation_lock": [
    `return '{"reminder": "late-number"}';`,
    "return case when v_find.number_id is not null",
    `and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb end;`,
  ],
  // Row ZL-7. The same line goes on: whoever is no list agent any more keeps the photo out of the units they are told of.
  "081_hop_thu_the_can_va_anh_chu_gui app.photos_by_source": [
    "case when l.list_agent_user_id::text = current_setting('app.user_id', true) then p.listing_id end",
  ],
  // The same two lines go on: six columns more, for what a photo of an owner carries.
  "081_hop_thu_the_can_va_anh_chu_gui app.messaging_store_message": [
    "insert into public.conversation_entries (company_id, conversation_id, kind, body, text, cut, message_ref, wrote_at)",
    "coalesce((p_message -> 'body' ->> 'cut')::boolean, false), v_ref, v_wrote)",
  ],
  // Asked by the conversation, no more by a contact the caller names: the same conditions stand in the one question of the new body.
  // «The owner is of the same brokerage», lost here by mistake, is asked again in 085_xong_dung_san_tinh_mot_lan.
  "085_xin_ten_theo_cuoc app.reply_names_to_hide": [
    "if v_company is null or app.allowed('readOwnerReply') is distinct from 'own'",
    "or not exists (select from public.listing_owners o",
    "join public.listings l on l.id = o.listing_id and l.company_id = o.company_id",
    "where o.contact_id = p_contact and o.company_id = v_company and o.removed_at is null",
    "and l.removed_at is null and l.list_agent_user_id::text = v_user) then",
    "return query select distinct m.name from public.company_members m where m.company_id = v_company;",
  ],
};

/**
 * The lines a file lost by mistake and a later one put back: rows ZL-3 and ZL-5 were written side by side, and the files of ZL-5
 * run last. A file that is committed is not edited, so the loss stays written here, and every one of these lines has to stand in
 * the last body of its function.
 */
const PUT_BACK: Record<string, readonly string[]> = {
  "078_tin_hoi_ve_can app.messaging_refusal": [
    "return coalesce(app.messaging_invite_refusal(v_talk, p_task),",
    "case when app.messaging_not_surely_owner(v_talk) then 'locked' end);",
  ],
  "079_nhan_chu_nha_gat_ra app.conversation_lock": [
    "v_aside   jsonb;",
    `select case when app.messaging_not_surely_owner(v) then '{"aside": true}'::jsonb else '{}'::jsonb end into v_aside`,
    "from public.conversations v where v.id = p_conversation;",
    `return '{"reminder": "late-number"}'::jsonb || v_aside;`,
    "return nullif(v_aside || case when v_find.number_id is not null",
    `and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb`,
    "else '{}'::jsonb end, '{}'::jsonb);",
    // On two lines now, for "unsure" to follow.
    "when v_call.why = 'no-sure-number' then 'no-sure-number' end) || v_aside;",
  ],
};
/** How a line put back reads now, where it is not word for word. */
const READS_NOW: Record<string, readonly string[]> = {
  "when v_call.why = 'no-sure-number' then 'no-sure-number' end) || v_aside;": [
    "when v_call.why = 'no-sure-number' then 'no-sure-number' end)",
    "|| v_aside",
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

/** The lines of `before` that `after` does not have in the same order: what is left of it beside the longest run they share. */
function lost(before: readonly string[], after: readonly string[]): string[] {
  // shared[i][j]: how many lines before[i..] and after[j..] share.
  const shared = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0),
  );
  for (let i = before.length - 1; i >= 0; i--)
    for (let j = after.length - 1; j >= 0; j--)
      shared[i]![j] =
        before[i] === after[j]
          ? shared[i + 1]![j + 1]! + 1
          : Math.max(shared[i + 1]![j]!, shared[i]![j + 1]!);
  const gone: string[] = [];
  for (let i = 0, j = 0; i < before.length;) {
    if (before[i] === after[j]) [i, j] = [i + 1, j + 1];
    else if (j < after.length && shared[i]![j + 1]! >= shared[i + 1]![j]!) j += 1;
    else gone.push(before[i++]!);
  }
  return gone;
}

function faults(all: readonly Migration[], changed = CHANGED, putBack = PUT_BACK): string[] {
  const latest = new Map<string, string[]>();
  const found: string[] = [];
  const met = new Set<string>();
  for (const { name, sql } of all) {
    const number = Number(name.slice(0, 3));
    for (const [, fn = "", , body = ""] of sql.matchAll(FUNCTION)) {
      const lines = linesOf(body);
      const before = latest.get(fn);
      latest.set(fn, lines);
      if (!before || number < FIRST) continue;
      const key = `${name.replace(".sql", "")} ${fn}`;
      met.add(key);
      const gone = lost(before, lines);
      const meant = [...(changed[key] ?? []), ...(putBack[key] ?? [])];
      for (const line of gone.filter((l) => !meant.includes(l)))
        found.push(`${key}: a replaced function lost lines of the one before it: ${line}`);
      for (const line of meant.filter((l) => !gone.includes(l)))
        found.push(`${key}: written down as changed, and still there: ${line}`);
    }
  }
  for (const key of new Set([...Object.keys(changed), ...Object.keys(putBack)]))
    if (!met.has(key)) found.push(`${key}: written down, and replaces nothing`);
  for (const [key, lines] of Object.entries(putBack)) {
    const now = latest.get(key.split(" ")[1]!) ?? [];
    for (const line of lines.flatMap((l) => READS_NOW[l] ?? [l]).filter((l) => !now.includes(l)))
      found.push(`${key}: written down as put back, and not there: ${line}`);
  }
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

it("a line left out by a migration of a later row is seen", () => {
  const all = migrations();
  const fn = "app.messaging_refusal";
  const [whole = "", , , body = ""] = all
    .flatMap(({ sql }) => [...sql.matchAll(FUNCTION)])
    .findLast(([, name]) => name === fn)!;
  const line = linesOf(body).find((l) => l.includes("app.messaging_not_surely_owner("))!;
  const later = (sql: string) => faults([...all, { name: "999_later_row.sql", sql }]);
  expect(later(whole), "the same body again").toEqual([]);
  expect(later(whole.replace(line, ""))).toEqual([
    `999_later_row ${fn}: a replaced function lost lines of the one before it: ${line}`,
    `078_tin_hoi_ve_can ${fn}: written down as put back, and not there: ${line}`,
  ]);
});

it("a line written down as put back that is not in the last body is seen", () => {
  const all = migrations();
  /** The file that has the last word on a function. */
  const lastOf = (fn: string) =>
    all.findLast(({ sql }) => [...sql.matchAll(FUNCTION)].some(([, name]) => name === fn))!.name;
  const cut = (sql: string, line: string) =>
    sql
      .split("\n")
      .filter((l) => l.trim() !== line)
      .join("\n");
  const without = (back: string, line: string) =>
    faults(all.map((m) => (m.name === back ? { ...m, sql: cut(m.sql, line) } : m)));
  for (const [key, lines] of Object.entries(PUT_BACK))
    for (const line of lines.flatMap((l) => READS_NOW[l] ?? [l]))
      expect(without(lastOf(key.split(" ")[1]!), line), line).toContain(
        `${key}: written down as put back, and not there: ${line}`,
      );
});

it("a line written down as changed that still stands is seen", () => {
  const [line] = CHANGED["074_giao_va_quyen_hop_thu app.messaging_state"]!;
  const more = { ...CHANGED, "074_giao_va_quyen_hop_thu app.messaging_state": [line!, "begin"] };
  expect(faults(migrations(), more)).toContainEqual(expect.stringContaining("still there: begin"));
});
