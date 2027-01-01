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
  // The same rule in plpgsql: whether they own a unit now is asked in place, word for word, and not of
  // app.messaging_person_now.
  "083_dau_khach_trong_hop_thu app.messaging_buyer_in_charge": [
    "select exists (select from public.contacts c",
    "and (not (select n.owns_now from app.messaging_person_now(p_company, p_contact) n)",
  ],
  // The same rows: the company and the person are read once, before the rows.
  "083_dau_khach_trong_hop_thu app.my_buyer_contacts": [
    "select c.id from public.contacts c",
    "where c.company_id = app.current_company_id() and c.owner_member = identity.session_user_id()",
    "and app.messaging_buyer_in_charge(c.company_id, c.owner_member, c.id);",
  ],
  // The conversation is held more firmly than before, and in its own company.
  "083_dau_khach_trong_hop_thu app.messaging_stamp_side": [
    "perform 1 from public.conversations v where v.id = new.conversation_id for key share;",
  ],
  // Row by row before, once a statement now: the same count for each side touched, the same side taken away when empty, the
  // same «open» for a new line of theirs.
  "083_dau_khach_trong_hop_thu app.messaging_keep_sides": [
    "v_talk    uuid := case when tg_op = 'DELETE' then old.conversation_id else new.conversation_id end;",
    "v_company uuid := case when tg_op = 'DELETE' then old.company_id else new.company_id end;",
    "v_to      text := case when tg_op <> 'DELETE' then new.transaction_side end;",
    "v_from    text := case when tg_op <> 'INSERT' then old.transaction_side end;",
    "v_side    text;",
    "if tg_op = 'DELETE' and not exists (select from public.conversations v where v.id = v_talk) then",
    "return null;",
    "for v_side in select distinct s from unnest(array[v_to, v_from]) s where s is not null order by s loop",
    "if v_side = v_to then",
    "insert into public.conversation_sides (company_id, conversation_id, transaction_side) values (v_company, v_talk, v_side)",
    "on conflict do nothing;",
    "end if;",
    "perform 1 from public.conversation_sides s where s.conversation_id = v_talk and s.transaction_side = v_side for update;",
    "from public.conversation_entries e where e.conversation_id = v_talk and e.transaction_side = v_side;",
    "delete from public.conversation_sides s where s.conversation_id = v_talk and s.transaction_side = v_side;",
    "update public.conversation_sides s",
    "set last_in_seq = v_lines.last_in, last_delivered_seq = v_lines.delivered, last_entry_at = v_lines.last_at",
    "where s.conversation_id = v_talk and s.transaction_side = v_side;",
    "if v_side = v_to and v_to is distinct from v_from and new.kind = 'in' and new.seq > coalesce(v_lines.delivered, 0) then",
    "update public.conversation_sides s set status = 'open' where s.conversation_id = v_talk and s.transaction_side = v_side;",
    "end if;",
  ],
  // The company comes from whoever calls and stands in every question; the lines and the sides are the same.
  "083_dau_khach_trong_hop_thu app.messaging_first_side": [
    "v_company uuid;",
    "select v.company_id into v_company from public.conversations v where v.id = p_conversation;",
    "perform 1 from public.messaging_channels c where c.company_id = v_company for update;",
    "perform 1 from public.conversations v where v.id = p_conversation for update;",
    "select v.contact_id into v_contact from public.conversations v where v.id = p_conversation;",
    "from (select n.id, app.messaging_side_of(n.kind, n.arrived_at, n.company_id, v_contact, n.author_user_id) as side",
    "from public.conversation_entries n",
    "where n.conversation_id = p_conversation and n.transaction_side = 'none') x",
    "where x.id = e.id and x.side <> 'none';",
  ],
  // The same two calls, with the company.
  "083_dau_khach_trong_hop_thu app.messaging_become_a_side": [
    "perform app.messaging_first_side(new.id);",
    "perform app.messaging_first_side(v_talk);",
  ],
  // The same question, answered only in a session of that company.
  "083_dau_khach_trong_hop_thu app.messaging_buyer_full": [
    "select (select n.buyer_type and not n.owns_now from app.messaging_person_now(p_company, p_contact) n)",
    "and not app.messaging_buyer_has_room(p_company, p_kind);",
  ],
  // The whole rule moved into app.messaging_stands, every condition with it. One more there: what was given by hand rests
  // while the person is a buyer.
  "083_dau_khach_trong_hop_thu app.messaging_in_charge": [
    "with working as materialized (",
    "select m.user_id, coalesce(m.invited_at, '-infinity') as since",
    "from public.company_members m",
    "where m.company_id = p_company and (p_user is null or m.user_id = p_user)",
    "and m.locked_at is null and m.removed_at is null",
    "and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')",
    ")",
    "select x.conversation_id, x.user_id, max(x.how)",
    "from (select v.id as conversation_id, w.user_id, 'unit' as how",
    "from working w",
    "join public.listings l on l.company_id = p_company and l.list_agent_user_id = w.user_id and l.removed_at is null",
    "join public.listing_owners o on o.listing_id = l.id and o.company_id = p_company and o.removed_at is null",
    "join public.conversations v on v.contact_id = o.contact_id and v.company_id = p_company",
    "where p_conversation is null or v.id = p_conversation",
    "union all",
    "select v.id, w.user_id, 'assigned'",
    "from working w",
    "join public.conversations v on v.assigned_to = w.user_id and v.company_id = p_company and v.assigned_at >= w.since",
    "where p_conversation is null or v.id = p_conversation) x",
    "group by x.conversation_id, x.user_id;",
  ],
  // What was given by hand is asked of app.messaging_stands, so that it ends here when it ends there.
  "083_dau_khach_trong_hop_thu app.conversation_units": [
    "or (v.assigned_to = m.user_id and v.assigned_at >= coalesce(m.invited_at, '-infinity'));",
  ],
  // Written on the body of 072, so the list was asked again for each owner. 084_tinh_mot_lan_khi_co_khach gives the way of
  // asking back, with the role condition of this file.
  "083_dau_khach_trong_hop_thu app.my_owner_contacts": [
    "from public.listing_owners o",
    "where o.company_id = app.current_company_id() and o.removed_at is null",
    "and o.listing_id = any (array(",
    "select l.id from public.listings l",
    "and l.list_agent_user_id::text = current_setting('app.user_id', true)));",
  ],
  // The same lines in plpgsql, in brackets: beside the units somebody keeps now stand the buyers they look after.
  "083_dau_khach_trong_hop_thu app.messaging_right_holds": [
    "select case",
    "s.beside_buyers and exists (select from public.listing_owners o",
    "and l.removed_at is null and l.list_agent_user_id = p_user)",
    "where m.company_id = p_company and m.user_id = p_user and m.locked_at is null and m.removed_at is null) s;",
  ],
  // Buyers may be looked for and invited from this row on, so neither question about them is asked. A number typed by hand
  // still needs a role beside the buyer agent's.
  "083_dau_khach_trong_hop_thu app.messaging_still_allowed": [
    "select app.messaging_right_holds(p_company, p_user, p_contact, p_action, p_conversation)",
    "and (p_contact is null or p_action not in ('findOwnerOnZalo', 'sendFriendInvitation')",
    "or not app.messaging_only_buys(p_company, p_contact))",
    "and (p_contact is not null or not app.messaging_number_withheld(p_company, p_user, p_action, p_phone));",
  ],
  // The same join over two lines, and the same change as at the press: a buyer no longer stops a task by being one.
  "083_dau_khach_trong_hop_thu app.messaging_task_still_stands": [
    "select from public.messaging_tasks t left join public.conversation_entries e on e.id = t.entry_id",
    "and (t.kind = 'send-text' or t.contact_id is null or not app.messaging_only_buys(t.company_id, t.contact_id)));",
  ],
  // A task with no contact is no longer read by having none: the right to look for that number is asked as well.
  "083_dau_khach_trong_hop_thu app.messaging_read_task": [
    "v_keeps := v_task.contact_id is null",
    "or app.messaging_still_allowed(v_company, v_user, v_task.contact_id, app.messaging_task_action(v_task.kind));",
  ],
  // The same contacts, told apart by three tables and by whose task it is.
  "083_dau_khach_trong_hop_thu app.messaging_hand_over": [
    "if tg_table_name = 'contacts' then",
    "v_contacts := array[new.contact_id];",
    "where t.id = b.task_id and t.company_id = new.company_id and t.state = 'waiting' and t.contact_id = any (v_contacts);",
  ],
  // Only the columns that are used are read of a line, for the role may no longer read them all.
  "083_dau_khach_trong_hop_thu app.messaging_assign": [
    "v_line    public.conversation_entries;",
    "select * into v_line from public.conversation_entries e where e.company_id = v_company and e.request_id = p_request;",
    "select * into v_line from public.conversation_entries e where e.id = v_talk.assignment and e.company_id = v_company;",
    "returning * into v_line;",
    "set assigned_to = p_to, assigned_by = v_user, assigned_at = now(), assignment = v_line.id, assignment_seen_at = null",
    "return jsonb_build_object('assignment', v_line.id);",
  ],
  // Only the columns that are used are read of a line, for the role may no longer read them all.
  "083_dau_khach_trong_hop_thu app.messaging_confirm": [
    "v_line    public.conversation_entries;",
    "select * into v_line from public.conversation_entries e where e.company_id = v_company and e.request_id = p_request;",
  ],
  // The owner of a unit still counts; a buyer or a tenant counts beside them.
  "084_tim_moi_nhan_khach app.messaging_contact_for_phone": [
    "and exists (select from public.listing_owners o where o.contact_id = v_ids[1] and o.company_id = p_company) then",
  ],
  // The same line, with a comma after it: the room of the buyers follows.
  "084_tim_moi_nhan_khach app.messaging_state": [
    "'ask-friend', app.messaging_day_has_room(v_company, 'ask-friend'))));",
  ],
  // The same conditions and answers, each with one more: a lookup of nobody, and the end of the number.
  "084_tim_moi_nhan_khach app.messaging_place_task": [
    "or (v_kind = 'ask-friend' and p ->> 'greeting' is null) then",
    "return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_task.entry_id));",
    "return jsonb_strip_nulls(jsonb_build_object('taskId', v_task.id, 'entryId', v_entry));",
  ],
  // At the press the question is app.messaging_may_reach, at the grant app.messaging_task_still_stands. Both ask for the
  // session or the task, a member at work and a unit kept, and both know a buyer as well.
  "084_tim_moi_nhan_khach app.messaging_may_go_first": [
    "join public.listing_owners o on o.contact_id = v.contact_id and o.company_id = v.company_id and o.removed_at is null",
    "join public.listings l on l.id = o.listing_id and l.company_id = o.company_id and l.removed_at is null",
    "and l.list_agent_user_id = p_user",
    "join public.company_members m on m.company_id = v.company_id and m.user_id = p_user",
    "and m.locked_at is null and m.removed_at is null",
    "and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')",
    "then identity.session_user_id() = p_user and v.company_id = app.current_company_id()",
    "and t.requested_by = p_user and e.conversation_id = v.id) end);",
  ],
  // The way of asking of 077_tinh_mot_lan_luat_doc again: the same rows, and the role condition stands in the middle.
  "084_tinh_mot_lan_khi_co_khach app.my_owner_contacts": [
    "from public.listings l",
    "join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id and o.removed_at is null",
    "and l.list_agent_user_id::text = current_setting('app.user_id', true)",
    "and (select exists (select from app.permissions p",
    "where p.action = 'viewConversations' and p.role = any (app.member_roles()) and p.role <> 'BuyerAgent'));",
  ],
  // The answers without the two marks, which 083 brought back, go again.
  "085_ly_do_khoa_cho_nguoi_duoc_biet app.conversation_lock": [
    `return '{"reminder": "late-number"}';`,
    "return case when v_find.number_id is not null",
    `and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb end;`,
    "when v_call.why = 'no-sure-number' then 'no-sure-number' end);",
  ],
  // One answer more, whether the conversation left a merge, and the rows that carry it.
  "085_ly_do_khoa_cho_nguoi_duoc_biet app.conversation_given": [
    "case when a.mine then coalesce(c.contact_types && array['Buyer', 'Tenant'], false) end",
    "where a.mine and (v.assignment is not null or c.contact_types && array['Buyer', 'Tenant'])",
    "or v.assignment is not null",
  ],
  // The same question for the card of an owner; the unit of a buyer has its own.
  "086_gui_can_qua_zalo app.unit_card_refusal_at_grant": [
    "cross join lateral app.unit_card_listing_refusal(p_company, p_user, p_contact, c.listing_id, c.mark) as r (why)",
  ],
  // The same hour, or the first one once their messages are gone: the column is closed to the product.
  "085_the_goi_noi_gio_dau app.messaging_call_card": [
    "'wroteAt', (select max(e.wrote_at) from public.conversation_entries e",
    "where e.conversation_id = p_conversation and e.kind = 'in'));",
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
  // Row ZL-8a wrote on bodies older than those of ZL-3 and ZL-5 above: 085_ly_do_khoa_cho_nguoi_duoc_biet puts these back.
  "083_dau_khach_trong_hop_thu app.conversation_lock": [
    "v_aside   jsonb;",
    `select case when app.messaging_not_surely_owner(v) then '{"aside": true}'::jsonb else '{}'::jsonb end into v_aside`,
    "from public.conversations v where v.id = p_conversation;",
    `return '{"reminder": "late-number"}'::jsonb || v_aside;`,
    "return nullif(v_aside || case when v_find.number_id is not null",
    `and app.messaging_still_allowed(v_company, v_user, v_find.contact_id, 'findOwnerOnZalo') then '{"find": true}'::jsonb`,
    "else '{}'::jsonb end, '{}'::jsonb);",
    "when v_call.why = 'no-sure-number' then 'no-sure-number' end)",
    "|| v_aside",
    "|| jsonb_strip_nulls(jsonb_build_object('unsure', app.messaging_unsure(p_conversation)));",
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
