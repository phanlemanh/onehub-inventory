#!/usr/bin/env node
// Break runs of ket-ban-va-nhan-tin-khach: `node pha.mjs E1` … `E12`, `E15`. Works on a copy of the tree in the system's temporary
// folder, removed at the end, so neither the working tree nor a committed migration is touched. A break is one sentence
// under «Chiều đỏ» of evals.yaml; each task adds its own. Exit 0 only when every break of the eval turned its check red with
// the pinned text; an eval with no break written is red too. `node pha.mjs vua` only asks whether each break still fits the code. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

import { assertionsWith, fellOver, misread } from "./sap.ts";
import { migrationsOf, misjudged, remade } from "./than.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const M = "src/modules/messaging";
const unit = (...files) => ["vitest", "run", "--coverage.enabled=false", ...files];
const SIDES = "db/migrations/082_phia_cua_dong.sql";
/** Its first section replaces seven functions of 082: what counts the sides is broken here. */
const READING = "db/migrations/083_dau_khach_trong_hop_thu.sql";
/** Whose marks on Zalo are read: written again, so that a list is asked for once. */
const ONCE = "db/migrations/084_tinh_mot_lan_khi_co_khach.sql";
/** What is known of a person on Zalo, and the days an invitation holds (row ZL-4). */
const KNOWN = "db/migrations/073_quan_he_zalo.sql";
/** The first message to a friend (row ZL-5); 084 lets a buyer into it. */
const FIRST = "db/migrations/079_nhan_chu_nha_dau_tien.sql";
/** Why a press is refused, as the last file that wrote it leaves it (row ZL-7). */
const REFUSED = "db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql";
/** What a locked conversation tells, and whom: 083 joined with the marks of rows ZL-3 and ZL-5. */
const TOLD = "db/migrations/085_ly_do_khoa_cho_nguoi_duoc_biet.sql";
const CARD = "db/migrations/085_the_goi_noi_gio_dau.sql";
/** Whether a reply is the owner's alone, asked past the rules of who reads what (row ZL-6's suggestions, AC-13). */
const WHOSE = "db/migrations/086_moi_dong_deu_cua_chu_nha.sql";
const REPLY = `${M}/reply/store.ts`;
const RECORD = `${M}/reply/record.ts`;
const PEOPLE = `${M}/people-http.ts`;
/** Looking up, the share of the day, and the reminder after a merge. */
const REACH = "db/migrations/084_tim_moi_nhan_khach.sql";
/** What is locked, what is cleared after two minutes, and why a press is refused (row ZL-3). */
const LOCKED = "db/migrations/076_khoa_va_xac_nhan.sql";
/** What the doors read: the list, one conversation, the marks on Zalo. */
const STORE = `${M}/conversation-store.ts`;
const MARKS = `${M}/relation-store.ts`;
const LOCK = `${M}/lock.ts`;
/** The door of a message. */
const DOOR = `${M}/inbox-http.ts`;
/** The right to write in one conversation, and the same without whose conversation it is. */
const IN_CHARGE = "exists (select from app.messaging_in_charge(p_company, p_user, p_conversation))\n    when p_contact is null";
const ANYBODY = "true\n    when p_contact is null";
/** Two locks stand before a first message to somebody else's buyer: the right, and whom one may reach. Both are off here. */
const ANYBODY_FIRST = [[READING, IN_CHARGE, ANYBODY], [REACH, "and app.messaging_may_reach(v.company_id, p_user, v.contact_id)", ""]];
/** What starts a trial with the real Zalo. */
const TRIAL = "tests/e2e-db/chay-thu-that.mjs";
/** One case of a test on Postgres, by a part of its name. */
const db = (file, name) => ["vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${file}.db.test.ts`, "-t", name];

/** One case of a scene in the browser, signed in, by a part of its name. */
const web = (file, name) => ["playwright", "test", "-c", "playwright.db.config.ts", "--workers=1", "--project=1440", `tests/e2e-db/${file}.spec.ts`, "-g", name];
/** The scenes on made-up answers, without a database: a scene whose sentence went is red under its own name. */
const scenes = () => ["playwright", "test", "--workers=1", "--project=1440", "tests/e2e/khach.spec.ts", "-g", "every state says its words"];

// The next two and sap.ts are those of the record so-co-zalo-va-ket-ban (row ZL-4).
/** The part of a run's output that tells its failures: vitest's list of failed tests, or playwright's first failure on. */
export function failures(out) {
  const plain = stripVTControlCharacters(out);
  const start = plain.search(/^.*⎯ Failed (?:Tests|Suites) |^ +1\) \[/m);
  // Playwright sets a failure in by four spaces, the signs of a difference with it.
  return start < 0 ? "" : plain.slice(start).replace(/^ {4}/gm, "");
}

/**
 * Why a text of `want` is not what the run is red for, or null. It counts only in what a failed assertion says: the name of
 * a case and a printed line of code say nothing of why it is red. An assertion that is red because the product fell over
 * says nothing of the guard. A run without a case has no failed assertion, so it never counts.
 */
export function unproved(out, text) {
  const carrying = assertionsWith(failures(out), text);
  if (carrying.length === 0) return `red without «${text}»`;
  const fell = carrying.map(fellOver);
  return fell.includes(null) ? null : `THE PRODUCT FELL OVER (${fell[0]}) where it should have been red with «${text}»`;
}

/** The service calls Zalo three seconds after it may: whoever counts the calls before the task has ended does not see this one. */
const LATE_CALL = ["services/zalo/src/task-table.ts", "        void this.#start(held, connected.at);\n", "        setTimeout(() => void this.#start(held, connected.at), 3_000);\n"];
/** `[eval, the break in words, texts the red run must say, [file, what stands there, what stands there instead], the check]`. */
const BREAKS = [
  [
    "E12",
    "the side of a message fails, and the message goes with it",
    ["a message is gone, or its words are"],
    [
      READING,
      "        raise warning 'messaging_stamp_side: the side of a message was not worked out (%)', sqlstate;\n        new.transaction_side := case when v_contact is null then 'none' else 'unclear' end;\n",
      "        raise;\n",
    ],
    db("khach-phia", "messaging_side_of fails with division_by_zero"),
  ],
  [
    "E12",
    "the counting of a message fails, and the message goes with it",
    ["a message is gone, or its words are"],
    [READING, "      if exists (select from new_lines n where n.kind = 'in') then", "      if false then"],
    db("khach-phia", "messaging_keep_sides fails with division_by_zero"),
  ],
  [
    "E12",
    "a message whose side was not counted is in no list",
    ["a message that nobody sees in the list"],
    [READING, "              from new_lines n where n.kind = 'in' group by 1, 2, 3\n            on conflict", "              from new_lines n where false group by 1, 2, 3\n            on conflict"],
    db("khach-phia", "the counting fails for the first message of"),
  ],
  [
    "E12",
    "a side that is done stays done under a message that was not counted",
    ["a message under a side that is done"],
    [READING, "last_entry_at = excluded.last_entry_at, status = 'open';", "last_entry_at = excluded.last_entry_at;"],
    db("khach-phia", "the counting fails for the first message of"),
  ],
  [
    "E12",
    "a message that was not counted stands at the place of an old one",
    ["the new message stands at the place of an old one, or an answer is forgotten"],
    [READING, "last_entry_at = excluded.last_entry_at, status = 'open';", "status = 'open';"],
    db("khach-phia", "the counting fails for the first message of"),
  ],
  [
    "E12",
    "an answer is forgotten when a message is not counted",
    ["the new message stands at the place of an old one, or an answer is forgotten"],
    [READING, "last_entry_at = excluded.last_entry_at, status = 'open';", "last_entry_at = excluded.last_entry_at, status = 'open', last_delivered_seq = null;"],
    db("khach-phia", "the counting fails for the first message of"),
  ],
  [
    "E12",
    "a deadlock is taken for a side that could not be counted",
    ["a deadlock was swallowed"],
    [
      READING,
      "exception\n  when transaction_rollback or lock_not_available or insufficient_resources then\n    raise;\n  when others then\n    -- Hai",
      "exception\n  when others then\n    -- Hai",
    ],
    db("khach-phia", "messaging_keep_sides in a deadlock"),
  ],
  [
    "E12",
    "a deadlock is taken for a side nobody knows",
    ["a deadlock was swallowed"],
    [
      READING,
      "      when transaction_rollback or lock_not_available or insufficient_resources then\n        raise;\n      when others then\n        raise warning 'messaging_stamp",
      "      when others then\n        raise warning 'messaging_stamp",
    ],
    db("khach-phia", "messaging_side_of in a deadlock"),
  ],
  [
    "E12",
    "a question about a unit waits for somebody to sort it",
    ["asked about a unit by T"],
    [READING, "if new.transaction_side = 'unclear' and new.listing_id is not null then", "if false then"],
    db("khach-phia", "a message about a unit to a person who is both"),
  ],
  [
    "E12",
    "every message to a person who is both is the owner's",
    ["said without a unit: out"],
    [READING, "if new.transaction_side = 'unclear' and new.listing_id is not null then", "if new.transaction_side = 'unclear' then"],
    db("khach-phia", "a message about a unit to a person who is both"),
  ],
  [
    "E6",
    "the first of two contacts with one number is taken",
    ["one of two was picked"],
    [REACH, "  if cardinality(v_ids) = 1\n", "  if cardinality(v_ids) >= 1\n"],
    db("khach-tin-toi", "a number that two contacts have"),
  ],
  [
    "E6",
    "whatever is known of a number a stranger gave makes it a buyer's",
    ["the number of an owner is called a buyer's"],
    [STORE, "app.messaging_claimed_is(id) = 'buyer'", "app.messaging_claimed_is(id) is not null"],
    db("khach-tin-toi", "only the number of one buyer"),
  ],
  [
    "E6",
    "whose a number is, is asked for somebody who may save nobody",
    ["contact_for_phone: addListingOwner does not allow this"],
    [STORE, " and app.messaging_claimed_is(id) = 'buyer'`", "`"],
    db("khach-tin-toi", "only the number of one buyer"),
  ],
  [
    "E6",
    "a reader who may open a conversation is refused by what it asks the database",
    ["CA is answered by an error: a stranger with the number of a buyer"],
    [STORE, " and app.messaging_claimed_is(id) = 'buyer'`", "`"],
    db("khach-tin-toi", "every reader opens every kind of conversation"),
  ],
  [
    "E6",
    "a buyer who writes from their own number waits for somebody to look first",
    ["their agent waits for somebody to look first"],
    [REACH, "c.contact_types && array['Buyer', 'Tenant'])) then\n    return v_ids[1];", "false)) then\n    return v_ids[1];"],
    db("khach-tin-toi", "one buyer's number"),
  ],
  [
    "E6",
    "a contact who owns nothing and buys nothing is recognised by their number",
    ["somebody who owns nothing and buys nothing is recognised"],
    [REACH, "\n     and (exists (select from public.listing_owners o where o.contact_id = v_ids[1] and o.company_id = p_company)\n          or exists (select from public.contacts c where c.id = v_ids[1] and c.contact_types && array['Buyer', 'Tenant'])) then", " then"],
    db("giao-man", "a buyer of the contacts who writes"),
  ],
  [
    "E1",
    "the days since an invitation are worked out again wherever they are read",
    ["the marks and who invited: ", "calls"],
    [
      MARKS,
      "s.days <= 30, false) as held\n    from said s\n   cross join lateral (select coalesce(s.invited = 'going' or (s.invited = 'asked' and s.days <= 30)",
      "app.messaging_days_since(s.invited_at) <= 30, false) as held\n    from said s\n   cross join lateral (select coalesce(s.invited = 'going' or (s.invited = 'asked' and app.messaging_days_since(s.invited_at) <= 30)",
    ],
    db("khach-nhieu", "two thousand buyers"),
  ],
  [
    "E12",
    "whoever is told that a line waits to be placed has no way into the conversation",
    ["D, the unit is theirs, a line on the side «unclear»"],
    [MARKS, "where v.at is not null or v.id in (select app.messaging_unclear())", "where v.at is not null"],
    db("khach-cua", "whoever reads a line, or is told that it waits to be placed"),
  ],
  [
    "E12",
    "whoever looks after the buyer is told that a line waits to be placed",
    ["K, the unit is sold, a line on the side «unclear»"],
    [
      READING,
      "where identity.session_user_id() is not null and s.how = 'unit' and app.allowed('viewConversations')",
      "where identity.session_user_id() is not null and s.how in ('unit', 'contact') and app.allowed('viewConversations')",
    ],
    db("khach-cua", "whoever reads a line, or is told that it waits to be placed"),
  ],
  [
    "E12",
    "of two conversations the one with nothing to read is opened",
    ["D opens the conversation with nothing to read"],
    [MARKS, "v.at desc nulls last, v.id`", "v.at desc nulls first, v.id`"],
    db("khach-cua", "of two conversations the one with something to read"),
  ],
  [
    "E12",
    "a line nobody placed opens nothing to who wrote it",
    ["the line H wrote"],
    [MARKS, "and e.author_user_id::text = current_setting('app.user_id', true)", "and false"],
    db("khach-cua", "whoever does both wrote first"),
  ],
  [
    "E12",
    "Today waits for an owner who has answered",
    ["Today still waits for whoever has answered"],
    [`${M}/ask-store.ts`, "h where h.id in (select app.messaging_unclear()))`", "h where false)`"],
    db("khach-hom-nay", "an answer nobody has placed yet"),
  ],
  [
    "E12",
    "a conversation the team lead is done with hides the line nobody placed",
    ["Done hid what the owner answered"],
    [READING, "                                    and d.last_in_seq is not null\n", "                                    and d.last_in_seq is not null and d.status = 'open'\n"],
    db("khach-hom-nay", "the team lead is done with the conversation"),
  ],
  [
    "E12",
    "words about buying pass for the owner's answer",
    ["words about buying passed for the owner's answer"],
    [`${M}/ask-store.ts`, "i.kind = 'in' and i.transaction_side <> 'buyer' and i.seq", "i.kind = 'in' and i.seq"],
    db("khach-hom-nay", "H keeps the unit and looks after the buyer"),
  ],
  [
    "E12",
    "a line this person does not read is sent again",
    ["a line K does not read was sent again"],
    [STORE, "if (read.rows.length === 0) return \"forbidden\";", ""],
    db("khach-hom-nay", "K sends a line of their own again"),
  ],
  [
    "E8",
    "the same press again gives the digits to whoever may not open the number any more",
    ["digits after the change"],
    [REACH, "'tail', case when v_task.phone = any (app.contact_phones(v_task.contact_id)) then right(v_task.phone, 3) end", "'tail', right(v_task.phone, 3)"],
    db("khach-tim-moi", "the same press again"),
  ],
  [
    "E5",
    "084 makes the function itself when 079 is not there, open to every role",
    ["084 went in without 079"],
    [REACH, "if to_regprocedure('app.messaging_may_go_first(uuid, uuid)') is null then", "if false then"],
    db("khach-nhan", "without 079"),
  ],
  [
    "E8",
    "whoever kept only the role of a buyer's agent is told that somebody buys",
    ["an assignment that ended with the role says who buys"],
    [READING, "and exists (select from app.permissions p where p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent')\n                    and (select n.buyer_type", "and (select n.buyer_type"],
    db("khach-quyen", "is not told that the person once given"),
  ],
  [
    "E1",
    "who the session is, asked again for every contact of the brokerage",
    ["the marks and who invited: ", "calls"],
    [READING, "c.owner_member = v_me and app.messaging_buyer_in_charge(v_company, v_me, c.id)", "c.owner_member = identity.session_user_id() and app.messaging_buyer_in_charge(v_company, v_me, c.id)"],
    db("khach-nhieu", "two thousand buyers"),
  ],
  [
    "E8",
    "the side of a line, worked out again for every pair of lines",
    ["1,000 lines, ms"],
    [READING, "with sided as materialized (", "with sided as ("],
    db("khach-phia", "1,000 lines"),
  ],
  [
    "E5",
    "the database lets a first message go to somebody who is not a friend",
    ["first message to a non-friend accepted"],
    [FIRST, "and r.relation = 'friend' and", "and"],
    db("khach-nhan", "M is not a friend"),
  ],
  [
    "E5",
    "whoever reads the conversation of a friend writes first",
    ["who may write first to a friend"],
    [REACH, "and app.messaging_may_reach(v.company_id, p_user, v.contact_id)", ""],
    db("khach-nhan", "whoever may reach a buyer writes first"),
  ],
  [
    "E8",
    "the service is told of a conversation of another brokerage",
    ["why a conversation of the other brokerage is locked"],
    [READING, "where v.id = p_conversation and v.company_id = v_company)\n     and (app.messaging_still_allowed", "where v.id = p_conversation)\n     and (app.messaging_still_allowed"],
    db("khach-hai-san", "somebody with every role in both brokerages"),
  ],
  [
    "E8",
    "a first side is written for whatever conversation is named",
    ["a first side given to another brokerage"],
    [
      READING,
      "where v.id = p_conversation and v.company_id = p_company;\n  if v_contact is null then\n    return;\n  end if;",
      "where v.id = p_conversation;\n  select v.company_id into p_company from public.conversations v where v.id = p_conversation;",
    ],
    db("khach-hai-san", "a side is written only for the brokerage"),
  ],
  [
    "E8",
    "a line of one brokerage counts in a conversation of another",
    ["a line of B counted in a conversation of A"],
    [READING, "where v.id = v_talk.talk and v.company_id = v_talk.company_id for no key", "where v.id = v_talk.talk for no key"],
    db("khach-hai-san", "a side is written only for the brokerage"),
  ],
  [
    "E12",
    "whoever is not an owner now counts as a buyer",
    ["expected 'buyer' to be 'list'"],
    [`${M}/entry-side.ts`, 'return person.ownsNow || person.everOwned ? "list" : "none"', 'return person.ownsNow ? "list" : "buyer"'],
    unit("tests/khach-bang.test.ts", "-t", "side of A2 in"),
  ],
  [
    "E12",
    "a list agent reads the lines nobody can place",
    ["expected [ 'D', 'T', 'CA' ] to deeply equal [ 'T', 'CA' ]"],
    [`${M}/entry-side.ts`, 'keeper: ["none", "list"]', 'keeper: ["none", "list", "unclear"]'],
    unit("tests/khach-bang.test.ts", "-t", "readers of P in"),
  ],
  [
    "E12",
    "a line names its own side",
    ["a line named its own side"],
    [SIDES, "for each row execute function app.messaging_stamp_side()", "for each row when (new.transaction_side = 'none') execute function app.messaging_stamp_side()"],
    db("khach-phia", "a line cannot name its own side"),
  ],
  [
    "E12",
    "an old line of a buyer who once owned is shown to the buyer's agent",
    ["buys and owned once, in : buyer, not unclear"],
    [SIDES, "when not p.ever_owned then 'buyer'", "when not p.owns_now then 'buyer'"],
    db("khach-phia", "lines from before the migration"),
  ],
  [
    "E12",
    "a line that is tagged does not open its side",
    ["tagged line left the side done"],
    [READING, "case when n.kind = 'in' and n.transaction_side <> o.transaction_side then n.seq end", "null::bigint"],
    db("khach-phia", "opens when a line is tagged there"),
  ],
  [
    "E12",
    "a side is held before its conversation",
    ["a side was held before the conversation"],
    [READING, "v.company_id = v_talk.company_id for no key update;", "v.company_id = v_talk.company_id;"],
    db("khach-phia", "says a reply went"),
  ],
  [
    "E12",
    "a stranger who becomes a buyer opens what was done",
    ["the mark was lost on the way"],
    [READING, "case when v_was_done then 'done' else 'open' end", "'open'"],
    db("khach-phia", "stays so as"),
  ],
  [
    "E12",
    "whoever sees a conversation reads every line of it",
    ["lines K reads"],
    [READING, "or (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s)\n              or (transaction_side = 'unclear'", "or conversation_id in (select s.conversation_id from app.my_conversation_sides() s)\n              or (transaction_side = 'unclear'"],
    db("khach-doc", "each reader has the lines"),
  ],
  [
    "E12",
    "the writer of an unclear line loses it",
    ["lines H reads"],
    [READING, "\n              or (transaction_side = 'unclear' and author_user_id::text = current_setting('app.user_id', true))", ""],
    db("khach-doc", "each reader has the lines"),
  ],
  [
    "E7",
    "an assignment goes on while the person carries a buyer type",
    ["lines F reads"],
    [READING, "and c.contact_types && array['Buyer', 'Tenant'])\n  union", "and false)\n  union"],
    db("khach-doc", "each reader has the lines"),
  ],
  [
    "E12",
    "whoever looks after the buyer is told that a line waits for a side",
    ["K was told of a line nobody placed"],
    [READING, "and s.how = 'unit' and", "and"],
    db("khach-doc", "is recorded as an owner leaves K"),
  ],
  [
    "E12",
    "a tag holds the conversation before the channel",
    ["the tag did not wait for the channel"],
    [READING, "  perform 1 from public.messaging_channels c where c.company_id = v_company for update;\n  perform 1 from public.conversations v where v.id = v_talk", "  perform 1 from public.conversations v where v.id = v_talk"],
    db("khach-doc", "waits for the channel"),
  ],
  [
    "E12",
    "anybody may tag",
    ["tags"],
    [READING, "  if app.allowed('setEntrySide') is distinct from 'company' then", "  if false then"],
    db("khach-doc", "only a team lead tags"),
  ],
  [
    "E12",
    "a list agent's unit is read after the role is gone",
    ["own old line opened the owner side"],
    [READING, "and p.role = any (m.roles) and p.role <> 'BuyerAgent')\n  )\n  select v.id, w.user_id, 'unit'", "and p.role = any (m.roles))\n  )\n  select v.id, w.user_id, 'unit'"],
    db("khach-doc", "lost the list agent"),
  ],
  [
    "E12",
    "the buyer's agent reads who the conversation was given to",
    ["K can tell"],
    [READING, "zalo_user, contact_id, phone_changed_at, saved_contact", "zalo_user, contact_id, assigned_to, phone_changed_at, saved_contact"],
    db("khach-so-doi", "is told the same of both"),
  ],
  [
    "E12",
    "the hour a conversation began is open again",
    ["K can tell"],
    [READING, "zalo_user, contact_id, phone_changed_at, saved_contact", "zalo_user, contact_id, started_at, phone_changed_at, saved_contact"],
    db("khach-so-doi", "is told the same of both"),
  ],
  [
    "E12",
    "a line says that a team lead placed it",
    ["K can tell"],
    [READING, "a.attname not in ('side_set_by', 'side_set_at')", "a.attname not in ('side_set_at')"],
    db("khach-so-doi", "is told the same of both"),
  ],
  [
    "E12",
    "the lock says why to whoever looks after the buyer",
    ["K was told why"],
    [TOLD, "  if app.messaging_told_why(p_conversation) is not true then", "  if false then"],
    db("khach-so-doi", "learns that it is"),
  ],
  [
    "E12",
    "a suspended assignment still opens the units",
    ["a suspended assignment opened a unit"],
    [READING, "v.id in (select g.conversation_id from app.messaging_stands(app.current_company_id(), identity.session_user_id()) g\n                   where g.how = 'assigned')", "(v.assigned_to = m.user_id and v.assigned_at >= coalesce(m.invited_at, '-infinity'))"],
    db("khach-so-doi", "opens no unit"),
  ],
  [
    "E4",
    "the buyers have no share of their own",
    ["turn 41", "turn 9"],
    [SIDES, "count(*) < app.messaging_buyer_limit(p_kind)", "count(*) < 1000000"],
    db("khach-phu-trach", "the one after it is not"),
  ],
  [
    "E7",
    "a merge leaves what waits for the buyer",
    ["a task outlived the merge"],
    [READING, "set handed_over = true", "set handed_over = false"],
    db("khach-phu-trach", "merged into"),
  ],
  [
    "E5",
    "a first message needs no reason of its writer's own",
    ["first message outlived its right"],
    [READING, "(t.kind <> 'send-text' or v.last_in_seq is not null", "(true"],
    db("khach-quyen", "a first message goes only while"),
  ],
  [
    "E6",
    "a buyer is given by hand",
    ["a buyer was given by hand"],
    [READING, "if v_talk.contact_id is not null\n       and not", "if false and not"],
    db("khach-quyen", "a buyer is given to nobody"),
  ],
  [
    "E6",
    "whoever reads the owner's side is told which of their people buys",
    ["a list agent was told that P buys"],
    [TOLD, "case when a.mine then coalesce(c.contact_types && array['Buyer', 'Tenant'], false) end", "coalesce(c.contact_types && array['Buyer', 'Tenant'], false)"],
    db("khach-quyen", "a buyer is given to nobody"),
  ],
  [
    "E7",
    "a press waits out the hand-over",
    ["press outlived the hand-over"],
    [READING, "       and b.handed_over is not true\n", ""],
    db("khach-doi-tay", "D records M as an owner and takes it back"),
  ],
  [
    "E7",
    "a buyer who went to somebody else and came back takes the old press along",
    ["press outlived the hand-over"],
    [READING, "when (old.contact_types && array['Buyer', 'Tenant'] and new.merged_into", "when (false and new.merged_into"],
    db("khach-doi-tay", "K2 looks after M for a while"),
  ],
  [
    "E7",
    "somebody locked and let in again finds the old press still going",
    ["press outlived the hand-over"],
    [READING, "when ('BuyerAgent' = any (old.roles)", "when (false"],
    db("khach-doi-tay", "K is locked for a while"),
  ],
  [
    "E8",
    "another brokerage that locks the same person stops what they pressed here",
    ["stopped by the other brokerage"],
    [READING, "where t.id = b.task_id and t.company_id = new.company_id and t.state = 'waiting'\n     and (v_contacts is null", "where t.id = b.task_id and t.state = 'waiting'\n     and (v_contacts is null"],
    db("khach-hai-san", "B locks K"),
  ],
  [
    "E1",
    "the right to a conversation is asked again for every one of two thousand",
    ["the inbox"],
    [TOLD, "with everything as materialized (select", "with everything as not materialized (select"],
    db("khach-nhieu", "two thousand buyers"),
  ],
  [
    "E1",
    "a buyer's agent is told that their buyer was once in a merge",
    ["K was told that a merge was undone"],
    [TOLD, "         and v.id in (select t.conversation_id from listed t);", "         ;"],
    db("khach-so-doi", "a conversation is locked"),
  ],
  [
    "E1",
    "a list agent is spoken to of buyers",
    ["the inbox of the list agent is another one"],
    [`${M}/ui/inbox/conversation-list.tsx`, "const search = onlyBuyers ? BUYER_INBOX.search : INBOX_COPY.search;", "const search = BUYER_INBOX.search;"],
    web("khach-nhu-truoc", "is what it was"),
  ],
  [
    "E5",
    "one press places a second message, and Zalo is called late",
    ["one press became two messages"],
    [
      [`${M}/ui/inbox/use-inbox.ts`, "        ...(card && { card: { listingId: card.listingId, digest: card.digest } }),\n      }),\n    );\n", "        ...(card && { card: { listingId: card.listingId, digest: card.digest } }),\n      }),\n    );\n    if (answer.ok) void this.ask(path, \"POST\", { requestId: crypto.randomUUID(), text: \"đi thêm\" });\n"],
      LATE_CALL,
    ],
    web("khach-nhan", "M is a friend and nothing was said"),
  ],
  [
    "E5",
    "a buyer who is not a friend can be written to from the box",
    ["a way to write to"],
    [`${M}/ui/inbox/write-box.tsx`, "{locked ? null : (\n            <span className=\"contents\"", "{locked && note ? null : (\n            <span className=\"contents\""],
    web("khach-nhan", "not a friend, invited, never looked up"),
  ],
  [
    "E1",
    "the page of the contacts asks about every person apart",
    ["the marks and who invited"],
    [
      "src/modules/messaging/relation-store.ts",
      "select o.id::text as contact_id, o.buyer, o.merged,",
      "select o.id::text as contact_id, exists (select from contacts c where c.id = o.id and c.contact_types && '{Buyer,Tenant}') and o.buyer as buyer, exists (select from contacts m where m.merged_into = o.id) as merged,",
    ],
    db("khach-nhieu", "two thousand buyers"),
  ],
  [
    "E1",
    "for every invitation, all the conversations of the person are worked out again",
    ["the marks and who invited"],
    [
      READING,
      "app.messaging_stands(v_company, v_me, p_conversation) s where s.how in ('unit', 'assigned')",
      "app.messaging_stands(v_company, v_me) s where s.conversation_id = p_conversation and s.how in ('unit', 'assigned')",
    ],
    db("khach-nhieu", "two thousand buyers"),
  ],
  [
    "E8",
    "a list agent of another brokerage looks a typed number up in this one",
    ["a number typed in"],
    [READING, "where m.company_id = p_company and m.user_id = p_user and p.action = p_action", "where m.user_id = p_user and p.action = p_action"],
    db("khach-hai-san", "an id of brokerage A is answered"),
  ],
  [
    "E9",
    "the service reads the contacts",
    ["contacts"],
    [REACH, "grant execute on function app.messaging_merge_notice(uuid) to quy_hang_app;", "grant execute on function app.messaging_merge_notice(uuid) to quy_hang_app;\ngrant select on contacts to quy_hang_messaging;"],
    db("khach-du-lieu", "reads no table outside the approved ones"),
  ],
  [
    "E3",
    "an invitation holds nobody for thirty days",
    ["day 29 of K"],
    [KNOWN, "and app.messaging_days_since(r.invited_at) <= 30))) then", "and app.messaging_days_since(r.invited_at) <= 3))) then"],
    db("khach-moi", "day 29 is refused"),
  ],
  [
    "E3",
    "an invitation that is on its way holds nobody",
    ["a second invitation"],
    [KNOWN, "and (t.state in ('waiting', 'granted')\n               or", "and (false\n               or"],
    db("khach-moi", "press at the same moment"),
  ],
  [
    "E8",
    "a buyer's agent looks any number up",
    ["K looked up a typed number"],
    [READING, "     and (p_phone is null or p_contact is not null\n", "     and (true\n"],
    db("khach-go-so", "a number without its buyer"),
  ],
  [
    "E8",
    "a typed number goes for whoever is a buyer's agent by now",
    ["a typed number went for a buyer's agent"],
    [READING, "and (t.kind <> 'find-user' or t.contact_id is not null", "and (true"],
    db("khach-go-so", "whoever has both roles"),
  ],
  [
    "E8",
    "the answer about P says that they own",
    ["why it is not P"],
    [PEOPLE, 'async (client, contactId) => (await readRelation(client, contactId)) ?? "forbidden",', 'async (client, contactId) => (await readRelation(client, contactId)) ?? ((await client.query("select 1 from contacts where id = $1 and owner_member::text = current_setting($2)", [contactId, "app.user_id"])).rowCount ? { why: "owns a unit" } : "forbidden"),'],
    db("khach-go-so", "K asks about P"),
  ],
  [
    "E8",
    "a lookup tied to a buyer afterwards is not counted",
    ["a lookup tied to a buyer is not a buyer's turn"],
    [SIDES, "after insert or update of contact_id on messaging_tasks", "after insert on messaging_tasks"],
    db("khach-go-so", "a number of nobody is saved as a buyer"),
  ],
  [
    "E8",
    "who typed the number is told that it is tied to somebody",
    ["D learns whose number it is"],
    [READING, "or (v_task.why = 'attached' and v_task.contact_id is null) then null", "or false then null"],
    db("khach-tim-moi", "a list agent who types the number of a buyer"),
  ],
  [
    "E8",
    "the inviter is told to whoever reads the row",
    ["who is told who invited"],
    [READING, "(r.invited_by = v_me or v_reads_all or app.messaging_told_why(r.conversation_id))\n                     and ", ""],
    db("khach-cua", "who invited, asked straight"),
  ],
  [
    "E1",
    "a buyer without a conversation is said to have used up the owners' turns, or the other way round",
    ["one button, the owner's"],
    [`${M}/ui/inbox/copy.ts`, "const usedUp = ofBuyer && buyers?.dayHasRoom === false;", "const usedUp = buyers?.dayHasRoom === false;"],
    unit(`${M}/ui/inbox/buyer-inbox.test.tsx`),
  ],
  [
    "E2",
    "nobody says where a new number of a merged buyer goes",
    ["expected '' to be 'Khách có số mới thì ghi số ấy thành l…'"],
    [`${M}/ui/person/people.tsx`, "view?.buyer && view.merged ?", "false ?"],
    unit(`${M}/ui/person/buyer.test.tsx`),
  ],
  [
    "E2",
    "a merged buyer reads as one who never was",
    ["a buyer who was merged"],
    [MARKS, "m.id is not null as merged", "false as merged"],
    db("khach-cua", "whoever looks after a buyer reads what is known of them"),
  ],
  [
    "E2",
    "a page reads the conversation of each owner on its own",
    ["a statement more for every owner"],
    [
      MARKS,
      "Object.fromEntries(\n      owners.flatMap(({ contact_id, talk }) => (talk ? [[contact_id, talk]] : [])),\n    )",
      "await owners.reduce(async (all, row) => ({ ...(await all), ...(await readTalksOf(client, [row.contact_id])) }), Promise.resolve({}))",
    ],
    db("ket-ban-api", "sixty owners are one statement"),
  ],
  [
    "E2",
    "a buyer found on the earlier account is answered with the words for an owner",
    ["the sentence for the earlier account is another one"],
    [`${M}/ui/person/copy.ts`, 'if (ofBuyer && why === "old-account") return BUYER_COPY["earlier-channel"];', ""],
    unit(`${M}/ui/person/buyer.test.tsx`, "-t", "found on the earlier account"),
  ],
  [
    "E3",
    "a buyer is greeted with the words for an owner",
    ["a buyer is greeted as an owner"],
    [`${M}/ui/person/use-people.ts`, "(view.buyer && buyers?.greeting) || greeting", "greeting"],
    unit(`${M}/ui/person/buyer.test.tsx`),
  ],
  [
    "E6",
    "a buyer is given by hand and nobody says why not",
    ["Không giao được cuộc này. Bạn thử lại."],
    [`${M}/ui/inbox/in-charge.tsx`, 'if (answer.rule === "buyer") return BUYER_COPY["buyer-not-assigned"];', ""],
    unit(`${M}/ui/inbox/in-charge.test.tsx`, "-t", "they turned out to be a buyer meanwhile"),
  ],
  [
    "E8",
    "a buyer who owns a unit now and one of a colleague read differently",
    ["to be 'Không nhắn được cho liên hệ này từ Hộ…'"],
    [`${M}/ui/person/copy.ts`, 'offer.buyers ? BUYER_COPY["not-from-inbox"] : PERSON_COPY.notOwner', "PERSON_COPY.notOwner"],
    unit(`${M}/ui/person/buyer.test.tsx`),
  ],
  [
    "E12",
    "a line placed on the wrong side cannot be put right once the page is read again",
    ["role \"button\" and name `/^Xếp lại tin lúc/`"],
    [`${M}/ui/inbox/conversation-pane.tsx`, "view.bothSides && isPlaced(side)", "false && isPlaced(side)"],
    unit(`${M}/ui/inbox/buyer-inbox.test.tsx`, "-t", "read again"),
  ],
  [
    "E12",
    "whoever keeps a unit is told that its owner buys as well",
    ["a list agent is told that the owner buys"],
    [STORE, "app.allowed('setEntrySide') = 'company' and (", "("],
    db("khach-cua", "puts it right"),
  ],
  [
    "E12",
    "the team lead is not told that a line can still be moved",
    ["a wrong press cannot be put right later"],
    [STORE, "...(both && { bothSides: true }),", ""],
    db("khach-cua", "puts it right"),
  ],
  [
    "E12",
    "a line placed on the wrong side cannot be put right",
    ["role \"button\" and name \"Về căn đang bán\""],
    [`${M}/ui/inbox/conversation-pane.tsx`, "(isPlaced(side) && here)", "false"],
    unit(`${M}/ui/inbox/buyer-inbox.test.tsx`, "-t", "one press places it"),
  ],
  [
    "E12",
    "a line that was not placed is told to whoever is in front of the page by then",
    ["told to whoever is in front of the page"],
    [`${M}/ui/inbox/drafts.tsx`, "if (drafts.held) notifyResult(said);", "notifyResult(said);"],
    unit(`${M}/ui/inbox/buyer-inbox.test.tsx`, "-t", "not placed, and the page is"),
  ],
  [
    "E8",
    "the call card of whoever wrote more than 30 days ago is lost: the hour of the conversation is closed to the product",
    ["asks about an hour nobody wrote at"],
    [CARD, "(select v.started_at from public.conversations v", "(select null::timestamptz from public.conversations v"],
    db("giao-xac-nhan", "all they wrote is deleted after 30 days"),
  ],
  [
    "E8",
    "nobody can be called who is a contact by now and whose messages are gone",
    ["nobody can be asked, though they did write"],
    [CARD, "and v.last_in_seq is not null)));", "and v.last_in_seq is not null and v.contact_id is null)));"],
    db("khach-the-goi", "the card tells the hour"),
  ],
  [
    "E8",
    "a team lead reads the owner's side alone, and the call card tells them more than they read",
    ["the lead does not read what a buyer wrote"],
    [
      READING,
      "         and ((select app.allowed('viewConversations')) = 'company'\n              or (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s)\n              or (transaction_side = 'unclear'",
      "         and (((select app.allowed('viewConversations')) = 'company' and transaction_side <> 'buyer')\n              or (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s)\n              or (transaction_side = 'unclear'",
    ],
    db("khach-the-goi", "a team lead reads what a buyer wrote"),
  ],
  [
    "E8",
    "whoever is only a buyer's agent by now reads whom a typed number found",
    ["a typed number is read by a buyer's agent"],
    [READING, "app.messaging_task_action(v_task.kind), null,\n                                         case v_task.kind when 'find-user' then coalesce(v_task.phone, '') end);", "app.messaging_task_action(v_task.kind));"],
    db("khach-go-so", "is only a buyer's agent by now"),
  ],
  [
    "E8",
    "and reads it again once the number is cleared from the task",
    ["a typed number is read by a buyer's agent once it is cleared"],
    [READING, "coalesce(v_task.phone, '') end);", "v_task.phone end);"],
    db("khach-go-so", "is only a buyer's agent by now"),
  ],
  [
    "E8",
    "a lookup without a number is placed",
    ["promise resolved \"{ taskId: '"],
    [REACH, "coalesce(p ->> 'conversationId', p ->> 'contactId', nullif(p ->> 'phone', '')) is null", "false"],
    db("khach-go-so", "a lookup of nobody"),
  ],
  [
    "E7",
    "the row of a buyer who is gone stays in the list",
    ["words of a buyer who is gone"],
    [
      `${M}/ui/inbox/use-inbox.ts`,
      "conversations: inbox.conversations.filter((row) => row.id !== id),",
      "conversations: inbox.conversations,",
    ],
    unit(`${M}/ui/inbox/lost-buyer.test.tsx`),
  ],
  [
    "E7",
    "whoever lost a buyer reads the sentence about an owner",
    ["to contain 'Bạn không còn xem được cuộc trò chuyệ…'"],
    [`${M}/ui/inbox/inbox-screen.tsx`, 'buyer: BUYER_COPY["no-longer-read"],', "buyer: INBOX_COPY.noLongerMine,"],
    unit(`${M}/ui/inbox/lost-buyer.test.tsx`),
  ],
  [
    "E8",
    "whoever looks after a buyer has no right to them",
    ["what K may do"],
    [READING, "\n      or app.messaging_buyer_in_charge(p_company, p_user, p_contact)\n", "\n"],
    db("khach-quyen", "each may do what the table says"),
  ],
  [
    "E8",
    "the marks of a buyer on Zalo stay closed to whoever looks after them",
    ["marks read"],
    [ONCE, "where c.contact_id = any (array(select app.my_owner_contacts() union select app.my_buyer_contacts()))", "where c.contact_id = any (array(select app.my_owner_contacts()))"],
    db("khach-quyen", "who reads the marks of a buyer"),
  ],
  [
    "E8",
    "a unit in the name of somebody who only looks after buyers makes its owner theirs",
    ["a buyer agent is given the owner of a unit"],
    [ONCE, "\n     and (select exists (select from app.permissions p\n                          where p.action = 'viewConversations' and p.role = any (app.member_roles()) and p.role <> 'BuyerAgent'))", ""],
    db("khach-phu-trach", "who is a buyer agent only gives them no owner"),
  ],
  [
    "E8",
    "the service reads whose side a line is on",
    ["service can tell a buyer from an owner"],
    [READING, "a.attname not in ('transaction_side', 'side_set_by', 'side_set_at')", "a.attname not in ('side_set_by', 'side_set_at')"],
    db("khach-quyen", "reads every column of a line but"),
  ],
  [
    "E8",
    "the service is told without a session who may know why",
    ["answered without a session"],
    [READING, "  if v_me is null or v_company is null then\n    return null;\n  end if;\n  -- Một mã", "  -- Một mã"],
    db("khach-quyen", "is told nothing about who may know"),
  ],
  [
    "E12",
    "whoever looks after a buyer is told who invited them",
    ["K was told who invited"],
    [READING, "(r.invited_by = v_me or v_reads_all or app.messaging_told_why(r.conversation_id))\n                     and ", ""],
    db("khach-so-doi", "who invited: the one who did"),
  ],
  [
    "E12",
    "the role of the product reads who looked a buyer up",
    ["K can tell", "messaging_relations.looked_by"],
    [READING, "a.attname not in ('invited_by', 'looked_by')", "a.attname not in ('invited_by')"],
    db("khach-so-doi", "whoever does not read the owner's side"),
  ],
  [
    "E12",
    "whose a number is that somebody gave is told to whoever may not save them",
    ["K is told whose the number is that M gave"],
    [
      "db/migrations/077_so_tu_khai_la_cua_ai.sql",
      "\n     and app.messaging_still_allowed(app.current_company_id(), identity.session_user_id(), null, 'saveSenderAsContact', p_conversation);",
      ";",
    ],
    db("khach-so-doi", "whoever does not read the owner's side"),
  ],
  [
    "E12",
    "the side of a line is sent to everybody",
    ["K is sent the side of a line"],
    [STORE, "case when app.allowed('setEntrySide') = 'company' then e.transaction_side end as side", "e.transaction_side as side"],
    db("khach-cua", "the list of K holds"),
  ],
  [
    "E12",
    "nobody tells the keeper of a unit that a line is being looked at",
    ["nobody told the keeper"],
    [STORE, "const beingRead = unclear.has(talk.id);", "const beingRead = false;"],
    db("khach-cua", "whoever keeps the unit is told"),
  ],
  [
    "E12",
    "whether they talked is asked of the whole conversation",
    ["K is told of a line nobody placed"],
    [MARKS, "v.id in (select s.conversation_id from conversation_sides s where s.last_entry_at is not null) as talked", "app.messaging_wrote(v.id) as talked"],
    db("khach-cua", "whether they talked"),
  ],
  [
    "E7",
    "done covers a line nobody saw",
    ["a line nobody saw was closed"],
    [STORE, "coalesce(s.last_in_seq, 0) > $3", "$3::bigint < 0"],
    db("khach-cua", "done covers what was seen"),
  ],
  [
    "E8",
    "whoever looks after a buyer reads no mark of theirs on the page",
    ["whose marks K reads"],
    [MARKS, " union select app.my_buyer_contacts()", ""],
    db("khach-cua", "whoever looks after a buyer reads what is known"),
  ],
  [
    "E8",
    "the team lead reads the marks of owners only",
    ["the team lead reads the marks of every buyer"],
    [MARKS, "app.allowed('findOwnerOnZalo')) = 'company'", "app.allowed('findOwnerOnZalo')) = 'nobody'"],
    db("khach-cua", "whoever looks after a buyer reads what is known"),
  ],
  [
    "E4",
    "nobody asks for the buyers' share at the press",
    ["the 41st of K"],
    [REACH, "elsif v_kind <> 'send-text' and app.messaging_buyer_full(v_company, v_contact, v_kind) then", "elsif false then"],
    db("khach-tim-moi", "the 41st lookup"),
  ],
  [
    "E4",
    "the buyers' share is asked by the number somebody typed",
    ["D learns whose number it is"],
    [REACH, "app.messaging_buyer_full(v_company, v_contact, v_kind)", "app.messaging_buyer_full(v_company, coalesce(v_contact, app.messaging_contact_for_phone(v_company, p ->> 'phone')), v_kind)"],
    db("khach-tim-moi", "the 41st lookup"),
  ],
  [
    "E6",
    "a buyer is not recognised by their number",
    ["N was not recognised"],
    [REACH, "c.contact_types && array['Buyer', 'Tenant']", "false"],
    db("khach-tim-moi", "who types the number of a buyer"),
  ],
  [
    "E2",
    "a message that did not arrive ends the reminder",
    ["a message that did not arrive ended the reminder"],
    [REACH, " and e.delivery = 'delivered'", ""],
    db("khach-tim-moi", "after a merge: the day"),
  ],
  [
    "E2",
    "the digits are shown without asking who may read them",
    ["the admin reads digits of a number"],
    [REACH, "n.phone = any (app.contact_phones(v.contact_id))", "true"],
    db("khach-tim-moi", "after a merge: the day"),
  ],
  [
    "E2",
    "the digits on the screen are of another number than the one looked up",
    ["the digits of another number"],
    [REACH, "v_contact is not null then right(p ->> 'phone', 3) end", "v_contact is not null then right((app.contact_phones(v_contact))[1], 3) end"],
    db("khach-tim-moi", "the digits named are"),
  ],
  [
    "E2",
    "nobody says which number is being looked up",
    ["chưa tìm trên Zalo mà nh…' to contain 'Đang tìm số đuôi 012…'", "expected 'Đang tìm…' to contain 'Đang tìm số đuôi 012…'"],
    [`${M}/ui/inbox/copy.ts`, "  tail ? `", "  false ? `"],
    unit(`${M}/ui/inbox/buyer-inbox.test.tsx`, `${M}/ui/person/buyer.test.tsx`),
  ],
  [
    "E6",
    "the admin is sent to the contacts, which they may not open",
    ["></a> to be null"],
    [`${M}/ui/inbox/in-charge.tsx`, "{seesContacts ? (", "{true ? ("],
    unit(`${M}/ui/inbox/buyer-inbox.test.tsx`, "-t", "the admin, who may not open the contacts"),
  ],
  [
    "E2",
    "the general reason of a lock is no lock",
    ["K may write where nothing goes"],
    [LOCK, "if (facts.why === UNSAID) return { why: UNSAID };", ""],
    db("khach-cua", "a conversation that is locked"),
  ],
  [
    "E2",
    "only whoever keeps a unit is offered the lookup",
    ["K is offered no lookup"],
    [STORE, " union select app.my_buyer_contacts()", ""],
    db("khach-cua", "number changed"),
  ],
  [
    "E1",
    "every buyer is read by every buyer's agent",
    ["lines K reads"],
    [READING, "and (p_user is null or c.owner_member = p_user)\n     and c.contact_types", "and true\n     and c.contact_types"],
    db("khach-doc", "each reader has the lines"),
  ],
  [
    "E1",
    "a buyer who owns a unit now is still read by whoever looks after them",
    ["lines K reads"],
    [READING, "          or app.messaging_keeps_a_unit(p_company, p_user, p_contact));\nend $f$;", "          or true);\nend $f$;"],
    db("khach-doc", "each reader has the lines"),
  ],
  [
    "E1",
    "whoever reads one side of a conversation reads the other",
    ["K reads a word of the time they owned"],
    [READING, "or (conversation_id, transaction_side) in (select s.conversation_id, s.transaction_side from app.my_conversation_sides() s)\n              or (transaction_side = 'unclear'", "or conversation_id in (select s.conversation_id from app.my_conversation_sides() s)\n              or (transaction_side = 'unclear'"],
    db("khach-doc", "a former owner is merged into M"),
  ],
  [
    "E2",
    "a merge of two buyers says nothing",
    ["nobody told K of the merge"],
    [STORE, "const merged = block === null ? await mergeOf(client, talk.id) : null;", "const merged = null;"],
    db("khach-cua", "after a merge of two buyers"),
  ],
  [
    "E2",
    "this row has a rule of its own for a merge",
    ["after the merge"],
    [REACH, "v_why := app.messaging_refusal(v_channel, v_user, v_kind, v_contact, p ->> 'phone', v_talk.id);", "v_why := coalesce(app.messaging_refusal(v_channel, v_user, v_kind, v_contact, p ->> 'phone', v_talk.id), case when v_kind <> 'find-user' and cardinality(app.contact_phones(v_contact)) > 1 then 'locked' end);"],
    db("khach-tim-lai", "the conversation that was found before can be answered"),
  ],
  [
    "E4",
    "the brokerage has no limit of its own",
    ["turn past the limit"],
    [REACH, "elsif v_kind <> 'send-text' and not app.messaging_day_has_room(v_company, v_kind) then", "elsif false then"],
    db("khach-luot", "the last one of the brokerage goes"),
  ],
  [
    "E6",
    "an assignment that stands still reads as a conversation that is not there",
    ["D reads that it is not there"],
    [STORE, '? "assignment-paused" : "not-found";', '? "not-found" : "not-found";'],
    db("khach-tin-toi", "a stranger given to a list agent turns out"),
  ],
  [
    "E2",
    "an answer goes to a number that changed",
    ["goes to a number that changed"],
    [REFUSED, "    elsif v_talk.phone_changed_at is not null then\n      return 'number-changed';\n    elsif v_talk.account", "    elsif v_talk.account"],
    db("khach-tim-lai", "M wrote and their number changed"),
  ],
  [
    "E7",
    "whoever wrote to a buyer reads them for good",
    ["readers after the hand-over"],
    [
      READING,
      "and app.messaging_buyer_in_charge(p_company, c.owner_member, c.id);",
      "and app.messaging_buyer_in_charge(p_company, c.owner_member, c.id)\n  union\n  select e.conversation_id, e.author_user_id, 'contact' from public.conversation_entries e\n   where e.company_id = p_company and e.kind = 'out' and (p_user is null or e.author_user_id = p_user)\n     and (p_conversation is null or e.conversation_id = p_conversation);",
    ],
    db("khach-doi-tay", "K2 looks after M$"),
  ],
  [
    "E7",
    "whoever still looks after a buyer is told they have no right any more",
    ["K is told that K has no right any more"],
    [
      "src/modules/messaging/conversation-store.ts",
      "case when e.why = 'not-allowed' and e.transaction_side = 'buyer'",
      "case when false and e.transaction_side = 'buyer'",
    ],
    db("khach-doi-tay", "a message stopped because the contact changed"),
  ],
  [
    "E1",
    "a conversation that stands still says so to whoever asks",
    ["learns that somebody was given it"],
    ["src/modules/messaging/conversation-store.ts", 'return (await isPaused(client, of.conversation)) ? "assignment-paused" : "not-found";', 'return (await isPaused(client, of.conversation)) || of.conversation ? "assignment-paused" : "not-found";'],
    db("khach-tin-toi", "turns out to be a buyer"),
  ],
  [
    "E6",
    "the drawer takes a conversation that stands still for one it can show",
    ["the drawer takes it for a conversation"],
    [`${M}/ask-store.ts`, 'return talk === "assignment-paused" ? "not-found" : talk;', 'return talk === "assignment-paused" ? { id: conversation, entries: [] } : talk;'],
    unit(`${M}/ask-store.test.ts`),
  ],
  [
    "E12",
    "that a conversation was given counts as a word of the owner's side",
    ["a menu for nothing"],
    ["src/modules/messaging/conversation-store.ts", "and e.kind in ('in', 'out', 'note') and e.transaction_side in ('list', 'buyer')", "and e.transaction_side in ('list', 'buyer')"],
    db("khach-cua", "the team lead places a line and puts it right"),
  ],
  [
    "E8",
    "the door asks nobody whether a buyer may be looked up",
    ["what K may do at the door"],
    [PEOPLE, 'if (!phone) return "forbidden";', 'if (phone) return "forbidden";'],
    db("khach-cua-viec", "each may do what the table says"),
  ],
  [
    "E9",
    "the picture on Zalo is kept",
    ["picture kept"],
    [LOCKED, "set found_name = null, found_avatar = null, greeting = null", "set found_name = null, greeting = null"],
    db("khach-du-lieu", "the name and the picture"),
  ],
  [
    "E9",
    "the service may write the words of a line",
    ["what the service may change of a line"],
    [REACH, "grant execute on function app.messaging_merge_notice(uuid) to quy_hang_app;", "grant execute on function app.messaging_merge_notice(uuid) to quy_hang_app;\ngrant update (text) on conversation_entries to quy_hang_messaging;"],
    db("khach-du-lieu", "writes in the tables of messages alone"),
  ],
  [
    "E10",
    "a sentence is not the one the owner approved",
    ["to be 'Chưa có khách nào của bạn nhắn tới. M…'"],
    [`${M}/buyer-copy.ts`, "Chưa có khách nào của bạn nhắn tới.", "Chưa có tin nào."],
    unit(`${M}/buyer-copy.test.ts`),
  ],
  [
    "E10",
    "the mark of an unplaced line takes its room away, and the two buttons move under a double press",
    ["the mark is still seen"],
    [`${M}/ui/inbox/side-tag.tsx`, 'side === "unclear" ? undefined : "invisible"', 'side === "unclear" ? undefined : "hidden"'],
    unit(`${M}/ui/inbox/side-tag.test.tsx`),
  ],
  [
    "E10",
    "the inbox of a buyer's agent stands where it does for everybody else",
    ["the inbox does not stand right after the inventory"],
    ["src/app/(app)/nav.ts", "if (!forBuyersAlone(roles)) return NAV;", "if (roles.length >= 0) return NAV;"],
    unit("tests/khach-thanh-ben.test.ts"),
  ],
  [
    "E10",
    "the contacts do not say that the number of a buyer changed",
    ["ST-khach-tim-lai (number-changed, in the contacts): Số của khách đã đổi."],
    [`${M}/ui/person/copy.ts`, '"number-changed": BUYER_COPY["number-changed"],', ''],
    scenes(),
  ],
  [
    "E10",
    "the contacts do not say that the number of a buyer is of a second person",
    ["ST-khach-zalo-thu-hai (second-person, in the contacts): Số này ra một Zalo khác"],
    [`${M}/ui/person/copy.ts`, 'attached: BUYER_COPY["second-person"],', ''],
    scenes(),
  ],
  [
    "E10",
    "the contacts do not say that the conversation of a buyer is locked",
    ["ST-khach-dang-khoa (locked, in the contacts): Cuộc này đang khoá gửi."],
    [`${M}/ui/person/copy.ts`, 'if (ofBuyer && why === "locked") return leads ? BUYER_MERGED : BUYER_COPY.locked;', ''],
    scenes(),
  ],
  [
    "E10",
    "the contacts do not say that a buyer is of the earlier account",
    ["ST-khach-sai-zalo-san (earlier-channel, in the contacts): Cuộc này thuộc số Zalo trước"],
    [`${M}/ui/person/copy.ts`, 'if (ofBuyer && why === "old-account") return BUYER_COPY["earlier-channel"];', ''],
    scenes(),
  ],
  [
    "E10",
    "the contacts do not say that the buyers' lookups are used up",
    ["ST-khach-het-tim (no-lookups-left, in the contacts): Hôm nay đã hết lượt tìm khách"],
    [`${M}/ui/person/copy.ts`, 'buyers: BUYER_COPY["no-lookups-left"]', 'buyers: ""'],
    scenes(),
  ],
  [
    "E10",
    "the contacts do not say that the brokerage has no lookup left",
    ["ST-khach-het-ca-san (none-left-for-anybody, in the contacts): Hôm nay sàn đã hết lượt tìm"],
    [`${M}/ui/person/copy.ts`, 'brokerage: PERSON_COPY.lookFull', 'brokerage: ""'],
    scenes(),
  ],
  [
    "E12",
    "one mark of «Xong» for the whole conversation",
    ["D closed what D does not read"],
    [STORE, "waiting: sides.some((side) =>", 'waiting: sides.every((side) => side.status !== "done") && sides.some((side) =>'],
    db("khach-cua", "a side that is done for one reader"),
  ],
  [
    "E9",
    "the database of a trial that was killed goes on",
    ["the number is still kept"],
    [TRIAL, "& cat > /dev/null", "& wait"],
    db("thu-that-khong-giu-so", "the trial is killed"),
  ],
  [
    "E9",
    "the number of a trial is on a disk",
    ["the number is on a disk"],
    [TRIAL, '"--log-driver", "none", "--tmpfs", DATA]', '"--log-driver", "none"]'],
    db("thu-that-khong-giu-so", "in memory only"),
  ],
  [
    "E9",
    "a trial waits for ever for what does not listen",
    ["the number is still kept"],
    [TRIAL, "      setTimeout(kill, patience).unref();\n", ""],
    db("thu-that-khong-giu-so", "does not listen"),
  ],
  [
    "E9",
    "the product of a trial that was stopped by force keeps its port",
    ["the product of the trial goes on"],
    [TRIAL, "[...startedBy(run.pid), -run.pid]", "[-run.pid]"],
    db("thu-that-khong-giu-so", "does not listen"),
  ],
  ["E15", "the database answers whoever keeps no unit of this owner", ["an agent of both sides who looks after"], [WHOSE, "\n                       and app.messaging_keeps_a_unit(v_company, v_me, c.contact_id)", ""], db("khach-goi-y-dau-chu", "says yes to who keeps")],
  ["E15", "the database answers a team lead who is no listing agent", ["a team lead who is no listing agent"], [WHOSE, " or app.allowed('readOwnerReply') is distinct from 'own'", ""], db("khach-goi-y-dau-chu", "says no to a team lead")],
  ["E15", "a line with no side is taken for the owner's", ["a line in between as «null»"], [WHOSE, "is not distinct from 'list'", "= 'list'"], db("khach-goi-y-dau-chu", "asks of what was said")],
  ["E15", "only the buyer's lines are left out, and one nobody has placed is taken for the owner's", ["a line in between as «unclear»"], [WHOSE, "e.transaction_side is not distinct from 'list'", "e.transaction_side is distinct from 'buyer'"], db("khach-goi-y-dau-chu", "asks of what was said")],
  ["E15", "a stretch without a line counts as the owner's alone", ["past the last"], [WHOSE, "delivery is distinct from 'not-sent'), false)", "delivery is distinct from 'not-sent'), true)"], db("khach-goi-y-dau-chu", "says no when there is no line")],
  ["E15", "a note and what never left are asked for their side too", ["a note and what did not leave lie in between"], [WHOSE, "\n                      and e.kind in ('in', 'out') and e.delivery is distinct from 'not-sent'", ""], db("khach-goi-y-dau-chu", "asks of what was said")],
  ["E15", "the second reading does not write down the lines it read", ["the second reading was not kept as it was read"], [REPLY, "read_lines = $6,\n", "read_lines = coalesce(read_lines, $6),\n"], db("khach-goi-y-dau-chu", "the question joined at the second reading")],
  ["E15", "a press does not wait for a line that is being placed", ["recorded from the words of a buyer"], [RECORD, "if (!(await holdSides(client, talkId))) throw new Stop(\"not-found\");", "void holdSides;"], db("khach-goi-y-dau-chu", "a line is being placed")],
  ["E15", "opening does not ask whether the reply is the owner's alone", ["offered from"], [REPLY, "  if (!(await isAllOwners(client, talk.id, burst))) return NOTHING;\n", ""], db("khach-goi-y-dau-chu", "nothing of the reply|is not placed: half a reply")],
  ["E15", "a press does not ask whether the reply is the owner's alone", ["recorded from half a reply"], [REPLY, " || !(await isAllOwners(client, talk.id, burst))) return \"moved\"", ") return \"moved\""], db("khach-goi-y-dau-chu", "comes after the suggestion")],
  ["E15", "a press does not look whether a line it was read from is gone", ["the wrong reason"], [REPLY, "  if (lostALine(row, lines)) return \"moved\";\n", ""], db("khach-goi-y-dau-chu", "the last line of a reply goes to the buyer")],
  ["E15", "a press does not hold the lines against those that were read", ["recorded from half a reply"], [REPLY, "!isReadFrom(row, burst) || ", ""], db("khach-goi-y-dau-chu", "comes back: what was read")],
  ["E15", "opening does not look whether a line it was read from is gone", ["still offered from the words of a buyer"], [REPLY, "  if (row && lostALine(row, lines)) return NOTHING;\n", ""], db("khach-goi-y-dau-chu", "the question before the reply goes to the buyer")],
  ["E15", "opening does not hold the lines against those that were read", ["still offered from half a reply"], [REPLY, "row !== undefined && isReadFrom(row, burst)", "row !== undefined"], db("khach-goi-y-dau-chu", "comes back: what was read")],
  ["E15", "a reply is read again only after a reading that failed", ["silent for good"], [REPLY, "(state in ('reading', 'failed') or read_lines is distinct from $6)", "state in ('reading', 'failed')"], db("khach-goi-y-dau-chu", "nothing was found in the half")],
  ["E15", "talk of the buying between question and answer holds the suggestion back", ["holds it back for good"], [WHOSE, "\n                                   or (e.transaction_side is not distinct from 'buyer' and e.seq < p_from and e.seq is distinct from p_asked)", ""], db("khach-goi-y-dau-chu", "then talk of the buying")],
  ["E15", "a question of the buying counts as the question", ["the buyer's as the question"], [WHOSE, " and e.seq is distinct from p_asked", ""], db("khach-goi-y-dau-chu", "asks of the question by itself")],
  ["E15", "the buyer's words within the reply are passed over", ["the buyer's within the reply"], [WHOSE, " and e.seq < p_from and", " and"], db("khach-goi-y-dau-chu", "asks of the question by itself")],
  ["E15", "a line nobody has placed between question and answer is passed over", ["offered past a line nobody has placed"], [WHOSE, "least(p_from, p_asked)", "p_from"], db("khach-goi-y-dau-chu", "between the question and the reply holds")],
  ["E15", "a side the machine wrote by itself is trusted", ["a bid was offered as the price"], [WHOSE, "and e.side_set_by is null)", "and false)"], db("khach-goi-y-dau-chu", "a price .* is neither sent nor offered")],
  ["E15", "a side the machine wrote is trusted when there is no question", ["a bid was offered as the price"], [WHOSE, "(p_asked is null and e.wrote_at > v_first.apart)", "false"], db("khach-goi-y-dau-chu", "a price with no question is neither")],
  ["E15", "a side the machine wrote is trusted after a question", ["a bid was offered as the price"], [WHOSE, "(e.seq > p_asked or (p_asked is null", "(false or (p_asked is null"], db("khach-goi-y-dau-chu", "a price after a question to the owner is neither")],
  ["E15", "talk of the buying holds the machine's side back however old it is", ["held by talk of long ago"], [WHOSE, "(p_asked is null and e.wrote_at > v_first.apart)", "p_asked is null"], db("khach-goi-y-dau-chu", "a day old and there is no question")],
  ["E15", "talk of the buying before the question holds the machine's side back", ["silent for good"], [WHOSE, "(e.seq > p_asked or (p_asked is null", "(true or (p_asked is null"], db("khach-goi-y-dau-chu", "a price with no question is neither")],
  ["E15", "a side a person wrote is held back like the machine's", ["holds it back for good"], [WHOSE, " and e.side_set_by is null", ""], db("khach-goi-y-dau-chu", "then talk of the buying")],
  ["E15", "any later line of the company lets a question nobody has placed go", ["the reminder let the question go"], [WHOSE, "and a.seq > e.seq and a.seq < b.seq)", "and a.seq > e.seq or b.seq > e.seq)"], db("khach-goi-y-dau-chu", "asks the owner to look after .* a day before")],
  ["E15", "a reminder of the same day lets a question nobody has placed go", ["the reminder let the question go"], [WHOSE, "(e.wrote_at > v_first.apart or not exists", "(false or not exists"], db("khach-goi-y-dau-chu", "asks the owner to look after .* the same day")],
  ["E15", "a suggestion that was set aside is offered again", ["set aside, and there again"], [REPLY, "if (row?.dismissed) return NOTHING;", ""], db("khach-goi-y-dau-chu", "who set the suggestion aside")],
  ["E15", "a reply is read as often as it changes", ["offered from a part of it"], [REPLY, "if (row && row.reads >= 2) return NOTHING;", ""], db("khach-goi-y-dau-chu", "read twice at most")],
  ["E15", "an owner who puts a question off lets it go", ["offered from a late yes"], [WHOSE, "b.kind = 'out'\n                                                    and b.delivery is distinct from 'not-sent'\n                                                    and b.transaction_side = 'list' and b.seq < v_first.seq\n", "b.kind = 'in'\n and b.seq > e.seq and b.seq < v_first.seq) and not exists (select from public.conversation_entries b where false\n"], db("khach-goi-y-dau-chu", "puts off a question")],
  ["E15", "a line nobody has placed after the reply holds nothing", ["half a reply was sent"], [WHOSE, "(e.seq > p_to\n            or (", "(false\n            or ("], db("khach-goi-y-dau-chu", "the last line is not placed.*own|the last line is not placed.*alone")],
  ["E15", "a line nobody has placed after a suggestion leaves it there", ["still offered from half a reply"], [WHOSE, "(e.seq > p_to\n            or (", "(false\n            or ("], db("khach-goi-y-dau-chu", "comes after the suggestion")],
  ["E15", "a line nobody has placed before the reply holds nothing", ["half a reply was sent"], [WHOSE, "or (e.seq < v_first.seq and", "or (false and"], db("khach-goi-y-dau-chu", "the first line is not placed.*alone")],
  ["E15", "a line of the buying beside the reply holds it back", ["the rest is not offered"], [WHOSE, " and e.transaction_side is distinct from 'buyer'\n       and (e.seq > p_to\n", "\n       and (e.seq > p_to\n"], db("khach-goi-y-dau-chu", "turns out to be the buyer")],
  ["E15", "a line nobody has placed holds the reply back a day later too", ["a day older"], [WHOSE, " and e.wrote_at > v_first.apart\n", "\n"], db("khach-goi-y-dau-chu", "belongs to no part")],
  ["E15", "a line before the company's own question holds the reply back", ["before the question"], [WHOSE, "b.kind = 'out'\n                                   and b.delivery", "false\n                                   and b.delivery"], db("khach-goi-y-dau-chu", "belongs to no part")],
  ["E15", "a later line counts only when the company wrote nothing in between", ["still offered though they wrote again"], [WHOSE, "(e.seq > p_to\n", "((e.seq > p_to and not exists (select from public.conversation_entries b where b.conversation_id = p_conversation and b.kind = 'out' and b.seq > p_to and b.seq < e.seq))\n"], db("khach-goi-y-dau-chu", "comes after the company wrote")],
  ["E15", "a later line counts for two days alone", ["still offered though they wrote again"], [WHOSE, "(e.seq > p_to\n", "((e.seq > p_to and e.wrote_at < v_first.apart + interval '48 hours')\n"], db("khach-goi-y-dau-chu", "comes thirty hours later")],
  ["E15", "a line of the company after the reply holds it back", ["no longer offered"], [WHOSE, "and e.kind = 'in'\n       and e.transaction_side", "and e.kind in ('in', 'out')\n       and e.transaction_side"], db("khach-goi-y-dau-chu", "a line of the company nobody has placed")],
  ["E15", "a message that never left counts within the reply", ["not offered"], [WHOSE, "and e.kind in ('in', 'out') and e.delivery is distinct from 'not-sent'), false)", "and e.kind in ('in', 'out')), false)"], db("khach-goi-y-dau-chu", "what never left lies within")],
  ["E15", "a question nobody has placed before the reply holds nothing", ["offered from a yes"], [WHOSE, "((e.seq < v_first.seq and (e.wrote_at", "((false and (e.wrote_at"], db("khach-goi-y-dau-chu", "says yes to a question nobody")],
  ["E15", "a question nobody has placed after a price holds nothing", ["the price before the question is offered"], [WHOSE, "or (e.seq > p_to and exists", "or (false and exists"], db("khach-goi-y-dau-chu", "then says ok to a question nobody")],
  ["E15", "a question placed with the owner holds the reply back", ["a placed question holds it back"], [WHOSE, "e.kind = 'out'\n       and e.delivery is distinct from 'not-sent'\n       and e.transaction_side is distinct from 'list' and e.transaction_side is distinct from 'buyer'\n", "e.kind = 'out'\n       and e.delivery is distinct from 'not-sent'\n       and e.transaction_side is distinct from 'buyer'\n"], db("khach-goi-y-dau-chu", "a question that is placed with the owner")],
  ["E15", "a question of the buying holds the reply back", ["held back"], [WHOSE, "e.kind = 'out'\n       and e.delivery is distinct from 'not-sent'\n       and e.transaction_side is distinct from 'list' and e.transaction_side is distinct from 'buyer'\n", "e.kind = 'out'\n       and e.delivery is distinct from 'not-sent'\n       and e.transaction_side is distinct from 'list'\n"], db("khach-goi-y-dau-chu", "a question that is the buyer")],
  ["E15", "a question that never left holds the reply back", ["held back"], [WHOSE, "e.kind = 'out'\n       and e.delivery is distinct from 'not-sent'\n       and e.transaction_side is distinct from 'list' and e.transaction_side is distinct from 'buyer'\n", "e.kind = 'out'\n       and e.transaction_side is distinct from 'list' and e.transaction_side is distinct from 'buyer'\n"], db("khach-goi-y-dau-chu", "a question that never left")],
  ["E15", "a question that was answered and followed still holds the reply back", ["held back"], [WHOSE, "b.transaction_side = 'list' and b.seq < v_first.seq\n", "false\n"], db("khach-goi-y-dau-chu", "has since followed with another")],
  ["E15", "a question the owner has not answered holds the price before it back", ["no longer offered"], [WHOSE, "b.transaction_side = 'list' and b.seq > e.seq))))", "true))))"], db("khach-goi-y-dau-chu", "a line of the company nobody has placed")],
  // AC-5, the thirteen first messages placed straight, and AC-7, what K was writing: the door and the database each by itself.
  ["E5", "the door says a refused message was placed", ["the door took a first message it has to refuse"], [DOOR, "          return refused(why, more);", "          return Response.json({ why, more });"], db("khach-nhan", "M is not a friend")],
  ["E5", "a number somebody gave counts as who they are", ["first message to a non-friend accepted"], [READING, "join public.conversations v on v.contact_id = c.id and v.company_id = c.company_id", "join public.conversations v on coalesce(v.contact_id, v.saved_contact) = c.id and v.company_id = c.company_id"], db("khach-nhan", "M was tied by the number they gave")],
  ["E5", "whoever writes to anybody may write to the buyer of a colleague", ["first message to a non-friend accepted"], ANYBODY_FIRST, db("khach-nhan", "to Q")],
  ["E5", "whoever writes to anybody may write to a buyer who owns a unit", ["first message to a non-friend accepted"], ANYBODY_FIRST, db("khach-nhan", "to P")],
  ["E5", "the door leaves out what it does not know, and with it the second person", ["the door took a first message it has to refuse"], [DOOR, "export const Written = z.strictObject({", "export const Written = z.object({"], db("khach-nhan", "to two people")],
  ["E5", "the door leaves out what it does not know, and with it the group", ["the door took a first message it has to refuse"], [DOOR, "export const Written = z.strictObject({", "export const Written = z.object({"], db("khach-nhan", "to a group")],
  ["E5", "a message of nobody is asked about like one of somebody", ["first message to a non-friend accepted"], [REACH, "if v_company is null or v_user is null then\n    raise exception 'messaging_place_task: no person", "if v_company is null then\n    raise exception 'messaging_place_task: no person"], db("khach-nhan", "with nobody who pressed")],
  ["E7", "what K was writing still goes in at the database", ["the database: a press after the hand-over"], [READING, IN_CHARGE, ANYBODY], db("khach-doi-tay", "K2 looks after M, while K is writing")],
  ["E7", "what K was writing is taken at the door", ["the door: a press after the hand-over"], [DOOR, 'if (typeof result === "string") return error(result);', 'if (typeof result === "string") return Response.json({});'], db("khach-doi-tay", "K2 looks after M, while K is writing")],
  ...["find-user", "ask-friend", "send-text"].map((kind) => [
    "E7",
    `a press waits out the hand-over when it is a ${kind}`,
    ["press outlived the hand-over"],
    [READING, "and b.handed_over is not true\n", `and (t.kind = '${kind}' or b.handed_over is not true)\n`],
    db("khach-doi-tay", "D records M as an owner and takes it back$"),
  ]),
];

/** A break is one edit, or a list of them, each of another file. */
const editsOf = (edit) => (Array.isArray(edit[0]) ? edit : [edit]);
/** The file with the break in it; a sentence that stands nowhere, or twice, breaks nothing and is an error. */
function broken(whole, [file, from, to]) {
  const places = whole.split(from).length - 1;
  if (places !== 1) throw new Error(`the break fits ${places} places of ${file}`);
  return whole.replace(from, () => to);
}

/** Every break against the code as it stands: a second, and no database. */
function fit() {
  const migrations = migrationsOf(ROOT);
  const misfits = BREAKS.flatMap(([of, words, , edit]) => {
    try {
      return editsOf(edit).flatMap((one) => {
        const [file, from] = one;
        const text = readFileSync(join(ROOT, file), "utf8");
        broken(text, one);
        if (!file.startsWith("db/migrations/")) return [];
        return remade(migrations, file, text.indexOf(from), from.length).map((why) => `${of} ${words}: ${why}`);
      });
    } catch (error) {
      return [`${of} ${words}: ${error instanceof Error ? error.message : error}`];
    }
  });
  if (misfits.length) console.error(misfits.join("\n"));
  const wrong = [...misread().map((said) => `sap.ts takes this for the other kind: ${said}`),
                 ...misjudged().map((said) => `than.mjs judges this the other way: ${said}`)];
  for (const said of wrong) console.error(said);
  console.log(`${BREAKS.length - misfits.length}/${BREAKS.length} breaks fit the code that runs`);
  return misfits.length === 0 && wrong.length === 0;
}

const id = process.argv[2] ?? "";
// `tep E<n>`: the files the breaks of a case are cut into, for the test of the `paths` of its eval.
if (id === "tep") {
  for (const file of new Set(BREAKS.filter(([of]) => of === process.argv[3]).flatMap(([, , , edit]) => editsOf(edit).map(([file]) => file)))) console.log(file);
  process.exit(0);
}
if (id === "vua") process.exit(fit() ? 0 : 1);
if (!/^E([1-9]|10|12|15)$/.test(id)) {
  console.error("usage: pha.mjs vua | E1..E10 | E12 | E15");
  process.exit(2);
}
const breaks = BREAKS.filter(([of]) => of === id);
if (!breaks.length) {
  console.error(`${id}: no break is written yet`);
  process.exit(1);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "khach-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // Never `.cache`: another run beside this one may be clearing it, and the copy would stop on a file that is gone.
  mkdirSync(join(dir, "node_modules"));
  const packages = readdirSync(join(ROOT, "node_modules")).filter((name) => name !== ".cache");
  const clone = sh("cp", ["-cR", ...packages.map((name) => join(ROOT, "node_modules", name)), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

/** The check must fail and say every text of `want` in the words of a failed assertion, printed here so that a reader need not take the word of this file for it. */
function isRed(name, want, args, dir) {
  const r = sh("npx", args, { cwd: dir, env: { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" } });
  const wrong = want.map((text) => unproved(r.out, text)).filter((why) => why !== null);
  if (r.status !== 0 && wrong.length === 0) {
    console.log(`${name}: red with «${want.join("», «")}»`);
    for (const said of new Set(want.flatMap((text) => assertionsWith(failures(r.out), text).slice(0, 1))))
      console.log(said.split("\n").slice(0, 6).map((line) => `    ${line.slice(0, 220)}`).join("\n"));
    return true;
  }
  console.error(`${name}: ${r.status === 0 ? "STAYED GREEN" : wrong.join("; ")}`);
  console.error(r.out.split("\n").slice(-60).join("\n"));
  return false;
}

let dir;
let ok = true;
try {
  dir = workingCopy();
  for (const [of, words, want, edit, check] of breaks) {
    const wholes = editsOf(edit).map((one) => [join(dir, one[0]), readFileSync(join(dir, one[0]), "utf8"), one]);
    for (const [path, whole, one] of wholes) writeFileSync(path, broken(whole, one));
    ok = isRed(`${of} ${words}`, want, check, dir) && ok;
    for (const [path, whole] of wholes) writeFileSync(path, whole);
  }
} catch (error) {
  ok = false;
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);
