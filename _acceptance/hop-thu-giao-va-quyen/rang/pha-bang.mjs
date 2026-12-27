// Every way of getting this row wrong that evals.yaml names under «Chiều đỏ», as a change to the product, the test that has to turn red
// and the message it has to say. A break of a function or of a policy names it, and changes the last migration that defines it (di-tru.ts).
import { LAST } from "./di-tru.ts";

const fn = (name) => `function app.${name}`;
const M2 = "db/migrations/072_hop_thu_zalo.sql";
const M4 = "db/migrations/074_giao_va_quyen_hop_thu.sql";
const M6 = "db/migrations/076_khoa_va_xac_nhan.sql";
const db = (name) => `tests/db/${name}.db.test.ts`;
const UI = "src/modules/messaging/ui/inbox";
const BOX = `${UI}/in-charge.tsx`;
const BOX_TEST = `${UI}/in-charge.test.tsx`;
const SAVE = `${UI}/save-sender.tsx`;
const SAVE_TEST = `${UI}/save-sender.test.tsx`;

const WHO = db("giao-ai-thay");
const GIVE = db("giao-cho-ai");
const CELLS = db("giao-ma-tran");
const SEND = db("giao-khoa");
const FIND = db("giao-quyen-tim-moi");
const ONCE = "tests/db/giao-doc-mot-lan.db.test.ts";
const NUMBERS = db("giao-nguon-so");
const LIFE = db("giao-chuyen-that");
const DOORS = db("giao-cua");
const CALL = db("giao-xac-nhan");
const LEFT = db("giao-nho-lien-he");
const DAYS = db("giao-het-han");
const AFTER = db("giao-gui-sau-tim");
const MIRROR = db("giao-guong");
const FOUR = db("giao-bon-ham");
const RACE = db("giao-xoa-dua");
const CALLFIRST = db("giao-phai-goi");
const OLDLINE = db("giao-dong-da-don");
const STATES = db("giao-su-kien");
const ANSWERED = db("giao-cua-tra-loi");
const SURE = db("giao-so-chac");
const OTHERS = db("giao-san-khac");
const RULE = "tests/giao-luat-khoa.test.ts";
const KHOA = "_acceptance/hop-thu-giao-va-quyen/rang/khoa";
const UNTOLD = "the owner holds their messages, and nobody is told";

const RIGHT_OF_TASK = "app.messaging_task_action(t.kind), e.conversation_id)";
const IN_CHARGE_OF_TALK = "exists (select from app.messaging_in_charge(p_company, p_user, p_conversation))";
const WORKING = "       and m.locked_at is null and m.removed_at is null\n       and exists (select from app.permissions p where p.action = 'sendMessage'";
const MAY_SEND = "p.action = 'sendMessage' and p.role = any (m.roles) and p.role <> 'BuyerAgent'";
const NO_CARD = "found_name = case when t.card then nullif(left(p_result ->> 'name', 200), '') end";
const DAY_30 = "where e.conversation_id = any (v_held) and e.arrived_at <= now() - interval '30 days';";
const STRANGERS = "where v.contact_id is null and v.saved_contact is null and (p_company is null";
const COVERS = "(cardinality(n.covers) = 1\n            or not (wrote.before or w.at > v_changed or app.messaging_came_with_another(p_talk, v_here, n.id, x.side)))";
const OLDER = "n.stands and n.entered_at < app.messaging_start_of(v.id)";
const UNLOCKERS = "  ('unlockConversation', 'TeamLead', 'company');";
/** The assignment is dropped when the unit gets another keeper: the first thing one would write, and wrong. */
const endOnKeeper = (when) => `
create function app.pha_het_giao() returns trigger language plpgsql security definer set search_path = pg_catalog, pg_temp as $f$
begin
  update public.conversations v set assigned_to = null where v.contact_id in (select o.contact_id from public.listing_owners o where o.listing_id = new.id);
  return null;
end $f$;
create trigger pha_het_giao after update of list_agent_user_id on listings for each row when (${when}) execute function app.pha_het_giao();`;

/** @type {{ of: string, name: string, want: string, edits: [string, string | null, string][], check: [string, string | RegExp] }[]} */
export const BREAKS = [
  {
    of: "E1",
    name: "a unit in the name of somebody locked counts as looked after",
    want: "conversation in no place",
    edits: [[fn("messaging_in_charge"), WORKING, WORKING.replace("m.locked_at is null and ", "")]],
    check: [WHO, "the keeper is locked, handed over"],
  },
  {
    of: "E1",
    name: "what a lookup came to outlives an edit of the owner",
    want: "what an old number came to stands under a new one",
    edits: [[`${UI}/lookup.tsx`, "if (version === undefined || kept.version", "if (true || kept.version"]],
    check: [`${UI}/conversation-list.test.tsx`, "the second number of somebody found already"],
  },
  {
    of: "E1",
    name: "what a lookup came to outlives the account it was made on",
    want: "the answer of another account stands",
    edits: [[`${UI}/lookup.tsx`, "isGone(was.get(contactId), relation) && ", "false && "]],
    check: [`${UI}/conversation-list.test.tsx`, "the brokerage connects another account"],
  },
  {
    of: "E1",
    name: "the list tells an edit to somebody who may not look the owner up",
    want: "told of an edit without the right to look up",
    edits: [["src/modules/messaging/conversation-store.ts", "...(state.lookup && { version }),", "version,"]],
    check: ["tests/db/giao-man.db.test.ts", "gives no lookup: the owner is listed"],
  },
  {
    of: "E1",
    name: "the conversation tells an edit to somebody who may not look the owner up",
    want: "learns that the owner was edited",
    edits: [["src/modules/messaging/conversation-store.ts", "  if (!(await mayLookUp(client, contactId))) return null;\n  const [owner]", "  const [owner]"]],
    check: ["tests/db/giao-man.db.test.ts", "another version after every edit of the owner"],
  },
  {
    of: "E1",
    name: "«Chưa giao» asks for an empty assignment",
    want: "a conversation with its keeper stands in unassigned",
    edits: [
      [
        "src/modules/messaging/places.ts",
        "row.inCharge.length === 0",
        'row.inCharge.every((person) => person.how === "unit")',
      ],
    ],
    check: ["src/modules/messaging/places.test.ts", "the three places of a team lead"],
  },
  {
    of: "E1",
    name: "an owner without a unit any more is forgotten",
    want: "conversation in no place",
    edits: [
      [
        "src/modules/messaging/places.ts",
        '    "all",\n',
        '    ...(row.inCharge.length > 0 ? (["all"] as const) : []),\n',
      ],
    ],
    check: ["src/modules/messaging/places.test.ts", "owner without a unit any more"],
  },
  {
    of: "E2",
    name: "an admin who is a list agent too saves out of a conversation that is not theirs",
    want: "keeps them as a contact",
    edits: [["src/modules/messaging/ui/inbox/sender-strip.tsx", "mine: view.inCharge.some((person) => person.userId === me),", "mine: true,"]],
    check: ["src/modules/messaging/ui/inbox/assign-screen.test.tsx", "ListAgent,CompanyAdmin, as h: the buttons over somebody unknown"],
  },
  {
    of: "E2",
    name: "the shared rule no longer asks for the assignment",
    want: "shared rule too wide",
    edits: [[fn("messaging_right_holds"), IN_CHARGE_OF_TALK, "true"]],
    check: [WHO, "still allowed: the whole company"],
  },
  {
    of: "E2",
    name: "the shared rule no longer asks for the role",
    want: "shared rule too wide",
    edits: [[fn("messaging_right_holds"), "when s.widest is null then false", "when s.widest is null then true"]],
    check: [WHO, "still allowed: the whole company"],
  },
  ...[
    [M2, "sendMessage", "E reply kept went through"],
    [M6, "saveSenderAsContact", "D save unknown went through"],
  ].map(([file, action, want]) => ({
    of: "E2",
    name: `${action} of a list agent is for the whole company`,
    want,
    edits: [[file, `('${action}', 'ListAgent', 'own')`, `('${action}', 'ListAgent', 'company')`]],
    check: [CELLS, "open where the owner said so"],
  })),
  {
    // The lock of the database alone: the matrix calls the function itself, with no door in front of it.
    of: "E2",
    name: "assignConversation of a list agent, in the table of the database only",
    want: "D assign kept went through",
    edits: [
      [
        "db/migrations/075_giao_cuoc.sql",
        "('assignConversation', 'TeamLead', 'company'),",
        "('assignConversation', 'TeamLead', 'company'), ('assignConversation', 'ListAgent', 'company'),",
      ],
    ],
    check: [CELLS, "open where the owner said so"],
  },
  {
    of: "E2",
    name: "a row of rights without the check of a send",
    want: "lead refused by the still-allowed check",
    edits: [[fn("messaging_right_holds"), "when s.widest = 'company' then true", "when s.widest = 'nowhere' then true"]],
    check: [SEND, "the one it was given to, the team lead and the admin send"],
  },
  {
    of: "E2",
    name: "a read of everybody that failed says nothing",
    want: "a failed read passes for one nobody asked for",
    edits: [
      ["src/modules/messaging/conversation-store.ts", 'asksEverybody && !every ? "unread" : every !== null', "every !== null"],
    ],
    check: [FIND, "everybody was asked for and could not be read"],
  },
  {
    of: "E2",
    name: "whoever it was given to may invite",
    want: "assignee can invite",
    edits: [[fn("messaging_refusal"), "case p_kind when 'send-text' then v_talk.id end) end)", "v_talk.id) end)"]],
    check: [FIND, "whoever it was given to, and the admin"],
  },
  {
    of: "E2",
    name: "somebody a call set aside is invited all the same",
    want: "somebody a call set aside was invited",
    edits: [[fn("messaging_not_surely_owner"), "app.messaging_set_aside(p_talk, (p_talk).contact_id)", "false"]],
    check: [FIND, "nobody invites them, and the owner is the one shown and invited"],
  },
  {
    of: "E2",
    name: "an invitation that waited goes to somebody a call set aside",
    want: "an invitation reached somebody set aside",
    edits: [
      [
        fn("messaging_refusal"),
        "case when app.messaging_not_surely_owner(v_talk) then",
        "case when p_task is null and app.messaging_not_surely_owner(v_talk) then",
      ],
    ],
    check: [FIND, "an invitation that still waited is refused"],
  },
  {
    of: "E2",
    name: "a merge left open stops the invitation only of somebody who wrote",
    want: "an invitation reached a person in doubt",
    edits: [[fn("messaging_not_surely_owner"), "(select count(*) > 1 from app.messaging_sides(", "(p_talk).last_in_seq is not null and (select count(*) > 1 from app.messaging_sides("]],
    check: [FIND, "nor one who never wrote"],
  },
  {
    of: "E2",
    name: "another Zalo account of the brokerage forgets the call",
    want: "somebody a call set aside was invited",
    edits: [[fn("messaging_not_surely_owner"), "k.told_apart and k.account <> (p_talk).account", "false"]],
    check: [FIND, "the brokerage has another Zalo account now"],
  },
  {
    of: "E2",
    name: "the button is about whoever was found last, set aside or not",
    want: "the button is about somebody set aside",
    edits: [["src/modules/messaging/relation-store.ts", "coalesce(l.aside, false), s.locked", "s.locked"]],
    check: [FIND, "and the owner's number shows them again: still not"],
  },
  {
    of: "E2",
    name: "refused for somebody set aside, the block goes on speaking of them",
    want: "the block still speaks of whoever was set aside",
    edits: [
      [
        "src/modules/messaging/ui/person/use-people.ts",
        'if (why === "locked") return over(box.view, notGoneSentence(why));',
        "",
      ],
    ],
    check: ["src/modules/messaging/ui/person/use-people.test.tsx", "not surely the owner any more, at the press"],
  },
  {
    of: "E2",
    name: "the page and the door of a lead read only what the keeper of a unit reads",
    want: "the page of a lead",
    edits: [["src/modules/messaging/relation-store.ts", "(select app.allowed('findOwnerOnZalo')) = 'company'", "false"]],
    check: [FIND, "the page and the door give a lead"],
  },
  {
    of: "E2",
    name: "the page of a lead has the buyers too",
    want: "the page of a lead",
    edits: [["src/modules/messaging/relation-store.ts", "c.contact_types && array['Seller', 'Landlord'] or", "true or"]],
    check: [FIND, "the page and the door give a lead"],
  },
  {
    of: "E2",
    name: "what is known on Zalo is read by whoever reads the conversation",
    want: "relation table open to assignee or admin",
    edits: [
      [
        "policy messaging_relations_read_by_permission on messaging_relations",
        "using ((select app.allowed('findOwnerOnZalo')) = 'company'",
        "using (conversation_id in (select c.id from conversations c) or (select app.allowed('findOwnerOnZalo')) = 'company'",
      ],
    ],
    check: [FIND, "whoever it was given to, and the admin"],
  },
  {
    of: "E2",
    name: "the reason a send is refused tells the relation",
    want: "relation detail in the send reason",
    edits: [
      [
        fn("conversation_lock"),
        "    if app.messaging_reminder(p_conversation) then",
        `    if exists (select from public.messaging_relations m where m.conversation_id = p_conversation and m.relation = 'asked') then
      return '{"reminder": "asked"}';
    end if;
    if app.messaging_reminder(p_conversation) then`,
      ],
    ],
    check: [FIND, "whoever it was given to, and the admin"],
  },
  {
    of: "E2",
    name: "an admin may save who wrote",
    want: "saved by somebody who may not: the admin",
    edits: [
      [
        M6,
        "  ('saveSenderAsContact', 'ListAgent', 'own'),",
        "  ('saveSenderAsContact', 'ListAgent', 'own'),\n  ('saveSenderAsContact', 'CompanyAdmin', 'company'),",
      ],
    ],
    check: [DOORS, "is not for the admin, nor for a colleague who does not look after it"],
  },
  {
    of: "E2",
    name: "a colleague who does not look after it may save who wrote",
    want: "saved by somebody who may not: a colleague",
    edits: [[M6, "  ('saveSenderAsContact', 'ListAgent', 'own'),", "  ('saveSenderAsContact', 'ListAgent', 'company'),"]],
    check: [DOORS, "refused, and not told whose the number is"],
  },
  {
    of: "E2",
    name: "whoever may not save is told whose the number is",
    want: "told whose the number is",
    edits: [
      [
        "src/modules/messaging/sender-store.ts",
        "    const kept = await claim(client, conversationId, phone);\n    return kept",
        '    const kept = talk.claimed ? "saved" : await claim(client, conversationId, phone);\n    return kept',
      ],
    ],
    check: [DOORS, "refused, and not told whose the number is"],
  },
  {
    of: "E5",
    name: "a merge asks only which turn came last",
    want: "the one who works here lost it to one who does not",
    edits: [[fn("messaging_one_assignment"), "exists (select from app.messaging_who_may_read(v.id, array[v.assigned_to])) desc, ", ""]],
    check: [db("giao-mat-nguoi"), "gop hai lien he: E works, F was removed"],
  },
  {
    of: "E2",
    name: "the rule is new at the press and old at the grant",
    want: "accepted message never left",
    edits: [[fn("messaging_task_still_stands"), RIGHT_OF_TASK, RIGHT_OF_TASK.replace("e.conversation_id", "null")]],
    check: [WHO, "a message goes while its sender is in charge"],
  },
  {
    of: "E2",
    name: "the lines are read by whoever looks after the conversation only",
    want: "outcome lost after reload",
    edits: [
      [
        "policy conversation_entries_read_by_permission on conversation_entries",
        "using (conversation_id in (select c.id from conversations c)\n",
        "using (conversation_id in (select app.my_conversations())\n",
      ],
    ],
    check: [WHO, "each role reads what the table says"],
  },
  // Migration 077_tinh_mot_lan_luat_doc: the same rows as before, and a list asked for once.
  {
    of: "E2",
    name: "the faster rule forgets the conversations of a removed contact",
    want: "somebody reads or writes other rows than before",
    edits: [
      [
        "policy conversations_read_by_permission on conversations",
        "\n         and id <> all (array(select app.conversations_of_removed_contacts()))",
        "",
      ],
    ],
    check: [ONCE, "one row more or less"],
  },
  {
    of: "E2",
    name: "whose owners they are is asked again for every conversation",
    want: "my_owner_contacts asked once more for each owner",
    edits: [
      [
        "policy messaging_relations_read_by_permission on messaging_relations",
        "conversation_id = any (array(\n                       select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts()))))",
        "conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts()))",
      ],
    ],
    check: [ONCE, "when they were nearly empty"],
  },
  {
    of: "E2",
    name: "the owners of my units are joined to the units again",
    want: "what is known of the owners: every unit asked again for every owner",
    edits: [
      [
        fn("my_owner_contacts"),
        `    from public.listing_owners o
   where o.company_id = app.current_company_id() and o.removed_at is null
     and o.listing_id = any (array(
           select l.id from public.listings l
            where l.company_id = app.current_company_id()
              and l.list_agent_user_id::text = current_setting('app.user_id', true)));`,
        `    from public.listings l
    join public.listing_owners o on o.listing_id = l.id and o.company_id = l.company_id and o.removed_at is null
   where l.company_id = app.current_company_id()
     and l.list_agent_user_id::text = current_setting('app.user_id', true);`,
      ],
    ],
    check: [ONCE, "when they were nearly empty"],
  },
  {
    of: "E2",
    name: "the units one keeps are joined to their owners again",
    want: "every unit asked again for every owner",
    edits: [
      [
        "src/modules/listings/kept-units.ts",
        `with units as materialized (select \${ROW} from listings l where \${which}),
          owners as materialized (
            select o.listing_id::text as id, array_agg(distinct o.contact_id::text) as owners
              from listing_owners o
             where o.removed_at is null and o.listing_id = any (array(select u.id::uuid from units u))
             group by o.listing_id)
     select u.*, o.owners from units u join owners o on o.id = u.id`,
        `select \${ROW}, array_agg(distinct o.contact_id::text) as owners
       from listings l
       join listing_owners o on o.listing_id = l.id and o.removed_at is null
      where \${which}
      group by l.id`,
      ],
    ],
    check: [ONCE, "when they were nearly empty"],
  },
  {
    of: "E3",
    name: "somebody of another brokerage can be given it",
    want: "assignee of another company",
    edits: [[fn("messaging_people"), "where m.company_id = p_company and m.locked_at is null", "where m.locked_at is null"]],
    check: [GIVE, "to somebody who works here"],
  },
  {
    of: "E3",
    name: "a lookup of another brokerage can be tied to a contact here",
    want: "one brokerage reads or changes something of the other",
    edits: [[fn("messaging_link_found"), "where t.id = p_task and t.company_id = v_company and t.requested_by", "where t.id = p_task and t.requested_by"]],
    check: [MIRROR, "nothing of it is told to A"],
  },
  {
    of: "E3",
    name: "whose the number of a stranger is, is told to another brokerage",
    want: "messaging_claimed_is answered",
    edits: [[fn("messaging_claimed_is"), "where v.id = p_conversation and v.company_id = app.current_company_id()", "where v.id = p_conversation"]],
    check: [OTHERS, /messaging_claimed_is/],
  },
  {
    of: "E3",
    name: "who a contact was merged into is told to every brokerage",
    want: "a contact of another brokerage was answered",
    edits: [[fn("messaging_kept"), "0 as depth from public.contacts c where c.id = p_contact and c.company_id = p_company", "0 as depth from public.contacts c where c.id = p_contact"]],
    check: [FOUR, /messaging_kept.*nothing when asked/],
  },
  {
    of: "E3",
    name: "the sides of a contact are told to every brokerage",
    want: "a contact of another brokerage was answered",
    edits: [[fn("messaging_sides"), "as joined_at from public.contacts c where c.id = p_contact and c.company_id = p_company", "as joined_at from public.contacts c where c.id = p_contact"]],
    check: [FOUR, /messaging_sides.*nothing when asked/],
  },
  {
    of: "E3",
    name: "the numbers of a contact are told to every brokerage",
    want: "a contact of another brokerage was answered",
    edits: [[fn("messaging_numbers"), "where n.contact_id = p_contact and n.company_id = p_company;", "where n.contact_id = p_contact;"]],
    check: [FOUR, /messaging_numbers.*nothing when asked/],
  },
  {
    of: "E3",
    name: "whether a contact has a number is told to every brokerage",
    want: "a contact of another brokerage was answered",
    edits: [[fn("contact_number_ids"), "where n.company_id = p_company and n.contact_id = p_contact and n.phone = p_phone;", "where n.contact_id = p_contact and n.phone = p_phone;"]],
    check: [FOUR, /contact_number_ids.*nothing when asked/],
  },
  {
    of: "E3",
    name: "the brokerage of the session is asked, and the Zalo service has none",
    want: "locked because nobody is signed in",
    edits: [[fn("messaging_numbers"), "where n.contact_id = p_contact and n.company_id = p_company;", "where n.contact_id = p_contact and n.company_id = app.current_company_id();"]],
    check: [FOUR, "the service stores a message"],
  },
  {
    of: "E10",
    name: "a door that fails writes down all it was handed",
    want: "chuoi- in the log",
    edits: [["src/modules/messaging/inbox-http.ts", "call failed:`, errorCode(err));", "call failed:`, err);"]],
    check: [ANSWERED, "a door that fails writes a code"],
  },
  {
    of: "E10",
    name: "somebody saved, merged and erased: whoever has the messages is not marked",
    // The look at the end of the erase (073) reads only who the conversation is attached to, so the mark is what holds somebody saved.
    want: "the messages of an erased person stay at another contact, and nobody is told",
    edits: [[fn("mark_same_number_for_erase"), "    join public.contacts c on c.id = coalesce(v.contact_id, v.saved_contact) and c.company_id = v.company_id\n   where v.company_id = v_company and v.earlier_contact_ids", "    join public.contacts c on c.id = v.contact_id and c.company_id = v.company_id\n   where v.company_id = v_company and v.earlier_contact_ids"]],
    check: [RACE, "saved, the contact merged, and then erased"],
  },
  {
    of: "E10",
    name: "what a lookup kept of somebody saved outlives them",
    want: "what the app said of an erased person stays at an owner",
    edits: [[fn("messaging_follow_contact"), "                    where v.company_id = new.company_id and v.contact_id is null and v.saved_contact = new.id);\n    delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;", "                    where v.company_id = new.company_id and false);\n    delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;"]],
    check: [RACE, "somebody saved is erased: what a lookup kept"],
  },
  {
    of: "E7",
    name: "a lookup that shows a stranger tells them to merge two contacts",
    want: "told to merge two contacts: expected",
    edits: [[fn("messaging_take_result"), "then 'held' else 'attached' end\n           where t.id = v_task.id;", "then 'attached' else 'attached' end\n           where t.id = v_task.id;"]],
    check: [CALLFIRST, "shows somebody unknown who wrote"],
  },
  {
    of: "E4",
    name: "a merge after 30 days forgets who was given the stranger",
    want: "two people have one owner after the merge",
    edits: [[fn("messaging_one_assignment"), "  if not found then\n    select p.name into v_by", "  if not found then\n    return;\n    select p.name into v_by"]],
    check: [OLDLINE, "merged: the later assignment has both"],
  },
  {
    of: "E4",
    name: "a merge writes the assignment under the name its giver has now",
    want: "the line names somebody else",
    edits: [
      [
        fn("messaging_one_assignment"),
        "  if not found then\n    select p.name into v_by",
        "  if true then\n    select p.name into v_by",
      ],
    ],
    check: [CALL, "whoever gave it came back under another name"],
  },
  {
    of: "E4",
    name: "giving takes it from the keeper",
    want: "keeper lost the conversation",
    edits: [
      [
        fn("messaging_in_charge"),
        "           where p_conversation is null or v.id = p_conversation\n          union all",
        "           where (p_conversation is null or v.id = p_conversation) and v.assigned_to is null\n          union all",
      ],
    ],
    check: [GIVE, "given, opened, given on, taken back"],
  },
  {
    of: "E4",
    name: "the version the giver looked at is not asked",
    want: "second assignment overwrote the first",
    edits: [[fn("messaging_assign"), "if v_talk.assignment is distinct from p_seen then", "if false then"]],
    check: [GIVE, "two people give one conversation at once"],
  },
  // The box a person gives with: what it takes for a choice.
  {
    of: "E4",
    name: "the list follows the conversation while it is open",
    want: "the list moved while it was open",
    edits: [[BOX, "= shot ?? talk;", "= talk;"]],
    check: [BOX_TEST, "read again while the list is open, given to somebody else"],
  },
  {
    of: "E4",
    name: "names that come late move the list that is open",
    want: "the list moved while it was open",
    edits: [[BOX, 'now === "not-yet" ? read : now', 'typeof now === "string" ? read : now']],
    check: [BOX_TEST, "two reads on their way, and the first fails"],
  },
  {
    of: "E4",
    name: "a press says it has seen what the list did not show",
    want: "over what nobody saw",
    edits: [[BOX, "void assign(to, assignment, ", "void assign(to, talk.assignment, "]],
    check: [BOX_TEST, "read again while the list is open, another keeper"],
  },
  {
    of: "E4",
    name: "somebody who is locked keeps it when it is taken back",
    want: "not taken back from somebody who is locked",
    edits: [[BOX, "to ? to.userId === before?.userId : assignedTo === null", "to?.userId === before?.userId"]],
    check: [BOX_TEST, "whoever it was given to may be locked and in charge no more"],
  },
  {
    of: "E4",
    name: "whoever is back after a removal cannot be given it",
    want: "not given again to somebody who is back",
    edits: [[BOX, "to ? to.userId === before?.userId : assignedTo === null", "(to?.userId ?? null) === assignedTo"]],
    check: [BOX_TEST, "whoever was removed and invited again is given it anew"],
  },
  {
    of: "E4",
    name: "whoever has it, or nobody, is lit as the list opens",
    want: "a row is lit that nobody went to",
    edits: [[BOX, "value={null}", "value={before?.userId ?? NOBODY}"]],
    check: [BOX_TEST, "given to nobody: however it was opened, no row is lit"],
  },
  {
    of: "E4",
    name: "letters light the first of several",
    want: "one of several is lit",
    edits: [[BOX, 'autoHighlight={isAsked && (isOnlyOne || people === "not-yet")}', "autoHighlight"]],
    check: [BOX_TEST, "letters light a row only while they leave one person"],
  },
  {
    of: "E4",
    name: "what the browser fills in is a choice",
    want: "given by the browser",
    edits: [[BOX, 'reason !== "item-press" || ', ""]],
    check: [BOX_TEST, "a name the browser fills in by itself gives nothing"],
  },
  {
    of: "E4",
    name: "a mouse that lies still lights who comes under it",
    want: "lit by a mouse that lies still",
    edits: [[BOX, "if (isStill && !rolled.current) event.preventBaseUIHandler();", ""]],
    check: [BOX_TEST, "the list moves under a mouse that lies still"],
  },
  {
    of: "E4",
    name: "a message nobody knows of is told as never sent once the conversation is taken away",
    want: "told that it did not go, and nobody knows",
    edits: [[`${UI}/inbox-screen.tsx`, "why={one?.unsure ? INBOX_COPY.leftUnsure : why}", "why={why}"]],
    check: [`${UI}/assign-screen.test.tsx`, "the answer was lost, then the conversation is taken away"],
  },
  {
    of: "E4",
    name: "a greeting nobody knows of is told as never sent once the owner writes",
    want: "told that an invitation nobody knows of did not go",
    edits: [[`${UI}/conversation-pane.tsx`, "why={unsure ? INBOX_COPY.leftUnsure : INBOX_COPY.leftWords}", "why={INBOX_COPY.leftWords}"]],
    check: [`${UI}/invite.test.tsx`, "the answer of the invitation was lost, then the owner writes"],
  },
  {
    of: "E4",
    name: "the light stays on a name the wheel took away",
    want: "the light stays on a name that is wheeled away",
    edits: [[BOX, "if (isStill && !rolled.current)", "if (isStill)"]],
    check: [BOX_TEST, "the names are wheeled away under a mouse"],
  },
  {
    of: "E4",
    name: "a browser that says only which name the mouse came over leaves the light behind",
    want: "the light stays on a name that is wheeled away",
    edits: [[BOX, "                if (rolled.current)\n                  currentTarget", "                if (false)\n                  currentTarget"]],
    check: [BOX_TEST, "the browser says only that the mouse is on another"],
  },
  {
    of: "E4",
    name: "a mouse lying still takes the light from the arrow keys once the wheel was turned",
    want: "the mouse took the light from the keys",
    edits: [[BOX, "            rolled.current = false;\n            if (event.key", "            if (event.key"]],
    check: [BOX_TEST, "the wheel, then the arrow keys"],
  },
  {
    of: "E4",
    name: "Enter gives to a name out of sight",
    want: "given to a name nobody sees",
    edits: [[BOX, "return middle >= top && middle <= bottom;", "return true;"]],
    check: [BOX_TEST, "a lit name that is out of sight"],
  },
  {
    of: "E4",
    name: "letting go of the mouse over a name is a choice",
    want: "given by letting go of the mouse",
    edits: [[BOX, "onMouseUp={(event) => event.preventBaseUIHandler()}", ""]],
    check: [BOX_TEST, "pressed on one name and let go on another"],
  },
  {
    of: "E4",
    name: "a claimed unit ends the assignment",
    want: "assignment ended by a claim",
    edits: [[LAST, null, endOnKeeper("old.list_agent_user_id is null")]],
    check: [WHO, "giving, giving again, taking back"],
  },
  {
    of: "E5",
    name: "a unit that changes hands ends the assignment",
    want: "assignment ended by a transfer",
    edits: [[LAST, null, endOnKeeper("old.list_agent_user_id is not null")]],
    check: [WHO, "giving, giving again, taking back"],
  },
  {
    of: "E5",
    name: "a keeper who lost the role counts as looking after it",
    want: "conversation in no place",
    edits: [[fn("messaging_in_charge"), MAY_SEND, "p.role = any (m.roles)"]],
    check: [WHO, "the keeper becomes a team lead"],
  },
  {
    of: "E6",
    name: "somebody who never wrote can be written to",
    want: "first message to a stranger accepted",
    edits: [[fn("messaging_refusal"), "elsif p_kind = 'send-text' and v_talk.last_in_seq is null", "elsif false"]],
    check: [SEND, "nobody writes first to a stranger"],
  },
  {
    of: "E6",
    name: "a contact who owns nothing is recognised by their number",
    want: "the contact of a buyer is tied",
    edits: [
      [
        fn("messaging_contact_for_phone"),
        "\n     and exists (select from public.listing_owners o where o.contact_id = v_ids[1] and o.company_id = p_company) then",
        " then",
      ],
    ],
    check: [db("giao-man"), "a buyer of the contacts who writes"],
  },
  {
    of: "E6",
    name: "an assignment keeps the words past 30 days",
    want: "expired text still in the dump",
    edits: [[fn("messaging_tidy"), STRANGERS, STRANGERS.replace("where", "where v.assigned_to is null and")]],
    check: [WHO, "a stranger's line goes by its own day"],
  },
  {
    of: "E6",
    name: "expired words are hidden and not deleted",
    want: "expired text still in the dump",
    edits: [[fn("messaging_tidy"), DAY_30, "where false;"]],
    check: [WHO, "a stranger's line goes by its own day"],
  },
  {
    of: "E6",
    name: "the name Zalo gives is stored with the lookup",
    want: "a name of Zalo is kept",
    edits: [[fn("messaging_take_result"), NO_CARD, "found_name = nullif(left(p_result ->> 'name', 200), '')"]],
    check: [DAYS, "what Zalo calls them"],
  },
  {
    of: "E6",
    name: "the banner counts a stranger somebody looks after",
    want: "banner stays on for a handled stranger",
    edits: [[fn("messaging_state"), "          and v.id not in (select g.id from app.conversations_in_charge() g (id))),", "),"]],
    check: [WHO, "says there is somebody unknown"],
  },
  {
    of: "E6",
    name: "the banner counts a stranger who was saved",
    want: "banner stays on for a handled stranger",
    edits: [[fn("messaging_state"), "          and v.contact_id is null and v.saved_contact is null\n", "          and v.contact_id is null\n"]],
    check: [WHO, "says there is somebody unknown"],
  },
  {
    of: "E6",
    name: "one stranger who was given turns the banner off for the others",
    want: "banner off while a stranger waits: another one was given",
    edits: [
      [
        fn("messaging_state"),
        "'held', v_state = 'connected' and exists (",
        "'held', v_state = 'connected' and not exists (select from public.conversations x where x.company_id = v_company and x.contact_id is null and x.saved_contact is null and x.id in (select g.id from app.conversations_in_charge() g (id))) and exists (",
      ],
    ],
    check: [WHO, "says there is somebody unknown"],
  },
  {
    of: "E6",
    name: "one handled stranger turns the banner off for the others",
    want: "banner off while a stranger waits",
    edits: [
      [
        fn("messaging_state"),
        "'held', v_state = 'connected' and exists (",
        "'held', v_state = 'connected' and not exists (select from public.conversations x where x.company_id = v_company and x.contact_id is null and x.saved_contact is not null) and exists (",
      ],
    ],
    check: [WHO, "says there is somebody unknown"],
  },
  ...[
    [
      "a merge leaves no mark on whoever is found after it",
      "found after the merge without its mark",
      "saved, not proven, merged, found",
      [fn("messaging_sides"), "and c.company_id = p_company\n     where c.removed_at <= p_at", "and c.company_id = p_company\n     where false"],
    ],
    [
      "somebody else stood there before, and it is not asked",
      "the database and the rule disagree",
      "the owner's own number goes to the stranger after the merge: locked, A kept",
      [fn("messaging_proven_sides"), "and not (wrote.before and exists (", "and not (false and exists ("],
    ],
    [
      "found elsewhere, the number they gave counts for nothing",
      "being found took back the claim",
      "gave an owner's number, found at a contact without a unit",
      [fn("messaging_judge"), "or (cardinality(v_owners) > 0 and cardinality(app.messaging_asked_sides(v_talk.company_id, v_here)) = 0);", "or false;"],
    ],
    ...[
      ["never saved", "never saved, their number in a contact typed by hand"],
      ["wrote only after the merge", "they write only after the merge"],
    ].map(([who, story]) => [
      `a merge leaves no mark on whoever is found after it: ${who}`,
      "found after the merge without its mark",
      story,
      [fn("messaging_sides"), "and c.company_id = p_company\n     where c.removed_at <= p_at", "and c.company_id = p_company\n     where false"],
    ]),
    [
      "a number typed after they wrote proves nothing, merged or not",
      "plain number change got the merge lock",
      "the same person behind a new number",
      [fn("messaging_proven_sides"), "       and ((p_talk).left_merge_at is null or", "       and n.entered_at < (p_talk).started_at and ((p_talk).left_merge_at is null or"],
    ],
    [
      "whoever stood there on the former account counts today",
      "old account attachment locked the owner",
      "the other person stands on the former account only",
      [fn("messaging_proven_sides"), "j.contact_id = v_here and j.account = (p_talk).account and j.id", "j.contact_id = v_here and j.id"],
    ],
    [
      "a conversation keeps the lock of the number of the old contact",
      "moved conversation stayed locked",
      "the contact is taken out, a new one finds them",
      [fn("messaging_attach"), "do update set contact_id = p_contact, phone_changed_at = null,\n", "do update set contact_id = p_contact,\n"],
    ],
    [
      "a merge is forgotten with the contact",
      "moving the conversation lifted the merge lock",
      "the same after a merge that locked them",
      [fn("messaging_proven_sides"), "and ((p_talk).left_merge_at is null or n.entered_at < (p_talk).left_merge_at)", ""],
    ],
    [
      "the change of account is not looked at for the reminder",
      "account change hid the reminder",
      "never merged, a number typed a year after the change",
      [fn("messaging_start_of"), "then coalesce(c.first_connected_at, '-infinity')", "then v.started_at"],
    ],
    [
      "after a change of account only numbers from before it open",
      "account change locked the ordinary way",
      "never merged, a number typed a year after the change",
      [fn("messaging_proven_sides"), "       and ((p_talk).left_merge_at is null or", "       and n.entered_at < app.messaging_start_of((p_talk).id) and ((p_talk).left_merge_at is null or"],
    ],
    [
      "somebody who writes on the new account is taken for new",
      "account change lifted the merge lock",
      "the same, found before they write",
      [fn("messaging_proven_sides"), "wrote.before or w.at > v_changed or app.messaging_came_with_another(p_talk, v_here, n.id, x.side)", "wrote.before"],
    ],
    [
      "one side that is proven is enough",
      "carried number unlocked sending",
      "the number carried over shows them again",
      [fn("messaging_is_proven"), "case when cardinality(a.sides) > 0 then a.sides <@ p.sides else cardinality(p.sides) > 0 end", "cardinality(p.sides) > 0"],
    ],
    [
      "only the contact that is kept has to be proven",
      "kept stranger can receive",
      "the same, and every number was looked up, B kept",
      [fn("messaging_asked_sides"), "'{}')\n    from app.messaging_sides(p_company, p_contact) s;", "'{}')\n    from app.messaging_sides(p_company, p_contact) s where s.side = p_contact;"],
    ],
    [
      "a number typed after the merge opens",
      "late number unlocked the stranger",
      "a number added after the merge shows them",
      [fn("messaging_proven_sides"), COVERS, "true"],
    ],
    [
      "nobody is told of a number that came late",
      "late number opened without a reminder",
      "the same person behind a new number",
      [fn("messaging_reminder"), "  select coalesce((\n    select app.messaging_ground(v.id) = 'lookup'", "  select coalesce((\n    select false and app.messaging_ground(v.id) = 'lookup'"],
    ],
    [
      "a merge attaches whoever was only saved",
      "merge verified a stranger",
      "the contact they were saved as goes into the owner",
      [fn("messaging_follow_contact"), "update public.conversations v set saved_contact = new.merged_into\n", "update public.conversations v set saved_contact = new.merged_into, contact_id = new.merged_into\n"],
    ],
  ].map(([name, want, story, edit]) => ({ of: "E7", name, want, edits: [edit], check: [LIFE, story] })),
  {
    of: "E7",
    name: "the door of sending does not ask the lock",
    want: "the two doors say two things",
    edits: [[fn("messaging_refusal"), "    if app.messaging_ground(v_talk.id) is null then\n", "    if false then\n"]],
    check: [STATES, /every played state|the door of sending refuses/],
  },
  {
    of: "E7",
    name: "the contact they were saved as says nothing",
    want: "disagree: the saved number is taken off the owner they were saved as",
    edits: [[fn("messaging_pointed"), "     where c.removed_at is null\n  )\n  select p.contact_id", "     where c.removed_at is null and false\n  )\n  select p.contact_id"]],
    check: [STATES, "every played state"],
  },
  {
    of: "E7",
    name: "a call a merge has undone still proves by its number",
    want: "disagree: called on the former account, the call undone by a merge",
    edits: [[fn("messaging_proven_sides"), "(v_elsewhere.number_id = n.id and v_elsewhere.counts)", "v_elsewhere.number_id = n.id"]],
    check: [STATES, "every played state"],
  },
  {
    of: "E7",
    name: "the reminder outlives the answer",
    want: "is reminded after the answer",
    edits: [
      [
        fn("messaging_reminder"),
        "where e.conversation_id = v.id and e.kind = 'out' and e.delivery <> 'not-sent'",
        "where false and e.conversation_id = v.id and e.kind = 'out' and e.delivery <> 'not-sent'",
      ],
    ],
    check: [AFTER, "is there for everybody who reads"],
  },
  {
    of: "E7",
    name: "a contact is tied before the lookup has answered",
    want: "tied while nobody knows whose the number is",
    edits: [
      [fn("messaging_link_found"), "     and t.state = 'done' and t.found is not null and t.ended_at > now() - interval '15 minutes';\n  if not found or", "     ;\n  if not found or"],
      [fn("messaging_link_found"), "  if not v_task.found then\n    update public.messaging_tasks t set contact_id = p_contact where", "  if v_task.found is null then\n    return 'missed';\n  elsif not v_task.found then\n    update public.messaging_tasks t set contact_id = p_contact where"],
    ],
    check: [DAYS, "a contact is tied to a lookup only once"],
  },
  // The rule itself: what the database is measured against has to notice both of these by its own walk.
  {
    of: "E7",
    name: "the rule asks for one side of a merge and not for each",
    want: "an event opened a locked conversation (claimed-two, merge)",
    edits: [[`${KHOA}/luat.mjs`, "return asked.length && !off.every", "return false && asked.length && !off.every"]],
    check: [RULE, "holds after every order of two events, from: X is proven at their own contact"],
  },
  {
    of: "E7",
    name: "the unit goes with whichever contact was kept",
    want: "keeping the other contact gives another answer",
    edits: [[`${KHOA}/viec.mjs`, 's.wrong === "the unit takes the side of the contact that was kept" ? c :', "true ? c :"]],
    check: [RULE, "holds after every order of two events, from: X is locked after a merge"],
  },
  // The same at the screens: the message says at which one, by which number and in which order.
  {
    of: "E7",
    name: "a number typed after they wrote proves nothing, pressed at a record",
    want: "plain number change got the merge lock: the unit",
    edits: [[fn("messaging_proven_sides"), "       and ((p_talk).left_merge_at is null or", "       and n.entered_at < (p_talk).started_at and ((p_talk).left_merge_at is null or"]],
    check: [AFTER, "only the number changed, pressed at the unit"],
  },
  {
    of: "E7",
    name: "a lookup lifts the merge lock, pressed at a record",
    want: "lookup lifted the merge lock: the contact",
    edits: [[fn("messaging_is_proven"), "case when cardinality(a.sides) > 0 then a.sides <@ p.sides else cardinality(p.sides) > 0 end", "exists (select from public.number_lookups f where f.conversation_id = (p_talk).id)"]],
    check: [AFTER, "merged, by the number that came along, pressed at the contact"],
  },
  ...["merged, then a new account", "a new account, then merged"].map((order) => ({
    of: "E7",
    name: `a number typed after the merge opens on the new account: ${order}`,
    want: `account change lifted the merge lock: ${order}, a number added after the merge, the unit`,
    edits: [[fn("messaging_proven_sides"), COVERS, "true"]],
    check: [AFTER, `${order}: by a number added after the merge, pressed at the unit`],
  })),
  {
    of: "E7",
    name: "a lookup lifts the merge lock",
    want: "lookup lifted the merge lock",
    edits: [[fn("messaging_is_proven"), "case when cardinality(a.sides) > 0 then a.sides <@ p.sides else cardinality(p.sides) > 0 end", "exists (select from public.number_lookups f where f.conversation_id = (p_talk).id)"]],
    check: [LIFE, "proven at their own contact, then merged"],
  },
  {
    of: "E7",
    name: "a number typed after the merge is the kept contact's",
    want: "late number chose the side of a unit",
    edits: [
      [
        fn("contact_number_side"),
        "bool_and(n.side is not null and not exists (\n                             select from public.contacts m where m.merged_into = n.side and m.removed_at <= n.entered_at))",
        "bool_and(n.side is not null)",
      ],
    ],
    check: [NUMBERS, "typed with a number: the side that number was typed for"],
  },
  {
    of: "E7",
    name: "whoever was attached before 074 is not remembered there",
    want: "existing person not seen at a merged owner",
    edits: [[M4, "set stood_before = v.contact_id where v.contact_id is not null;", "set stood_before = null where v.contact_id is not null;"]],
    check: [NUMBERS, "merged once and untouched since"],
  },
  {
    of: "E7",
    name: "an edited number keeps the hour of the one it replaced",
    want: "edited number kept its origin",
    edits: [
      [
        fn("keep_contact_numbers"),
        "insert into public.contact_numbers (company_id, contact_id, phone, side)\n    select distinct new.company_id, new.id, p, new.id\n",
        "insert into public.contact_numbers (company_id, contact_id, phone, side, entered_at)\n    select distinct new.company_id, new.id, p, new.id, (select coalesce(min(n.entered_at), now()) from public.contact_numbers n where n.contact_id = new.id)\n",
      ],
    ],
    check: [NUMBERS, "added, one replaced, one taken off and typed again"],
  },
  {
    of: "E7",
    name: "the list is written anew at every save",
    want: "untouched number lost its origin",
    edits: [[fn("keep_contact_numbers"), "where n.contact_id = new.id and n.phone <> all (string_to_array(new.phones, ', '));", "where n.contact_id = new.id and n.phone is not null;"]],
    check: [NUMBERS, "added, one replaced, one taken off and typed again"],
  },
  {
    of: "E7",
    name: "the door that reads gives another reason",
    want: "read door hides the merge lock",
    edits: [[fn("conversation_lock"), "return jsonb_build_object('why', v_lock -> 'why', 'find'", "return jsonb_build_object('why', 'claimed-owner', 'find'"]],
    check: [CALL, "merged into the owner, whose own number is on no Zalo"],
  },
  {
    of: "E7",
    name: "somebody else answers and the messages go",
    want: "lookup deleted messages",
    edits: [
      [
        fn("messaging_note_lookup_of"),
        "   where v.channel_id = p_channel and v.account = p_account and v.claimed_phone = p_phone;\n",
        "   where v.channel_id = p_channel and v.account = p_account and v.claimed_phone = p_phone;\n  delete from public.conversation_entries e using public.conversations v where v.id = e.conversation_id and v.claimed_result = 'someone-else';\n",
      ],
    ],
    check: [DOORS, "somebody else answers to the number"],
  },
  {
    of: "E7",
    name: "a claimed number is taken for a proven one",
    want: "message sent to an unverified owner",
    edits: [[fn("messaging_refusal"), "if app.messaging_ground(v_talk.id) is null then", "if false then"]],
    check: [SEND, "a stranger is answered by whoever has them"],
  },
  {
    of: "E7",
    name: "the service takes the lines of a conversation before it holds it",
    want: "saving and tidying stopped each other",
    edits: [[fn("messaging_tidy"), "interval '30 days'))\n       for update skip locked);", "interval '30 days')));"]],
    check: [DOORS, "every line is past its 30 days"],
  },
  {
    of: "E7",
    name: "nobody asks whether the number is there already",
    want: "second contact for one number",
    edits: [
      ["src/modules/messaging/sender-store.ts", "phones: [phone] });", 'phones: [`${phone.slice(0, 8)}99`] });'],
      ["src/modules/messaging/sender-store.ts", "claim(client, conversationId, phone, made.id)", "claim(client, conversationId, phone)"],
    ],
    check: [DOORS, "the number of an owner makes no second contact"],
  },
  {
    of: "E7",
    name: "attached over the contact they stand at",
    want: "conversation moved to another person",
    edits: [
      [
        fn("messaging_attach"),
        "    where v.contact_id is null or v.contact_id = p_contact\n       or (p_moves and app.messaging_contact_removed(v.company_id, v.contact_id))",
        "    where true",
      ],
    ],
    check: [db("giao-phai-goi"), "shows somebody who stands at another contact"],
  },
  {
    of: "E7",
    name: "saving attaches",
    want: "attached without a lookup",
    edits: [[fn("messaging_claim"), "then v.claimed_result end, saved_contact = p_saved\n", "then v.claimed_result end, saved_contact = p_saved, contact_id = p_saved\n"]],
    check: [DOORS, "makes one contact with the number as digits"],
  },
  {
    of: "E8",
    name: "a mark never runs out",
    want: "ghost viewer",
    edits: [
      [fn("messaging_here"), "s.seen_at <= now() - interval '45 seconds' for update", "s.seen_at <= now() - interval '1 day' for update"],
      [fn("messaging_here"), " and w.seen_at > now() - interval '45 seconds');", ");"],
    ],
    check: [GIVE, "names the others and never oneself"],
  },
  {
    of: "E8",
    name: "whoever may not read it is told who has it open",
    want: "a name given to X",
    edits: [[fn("messaging_here"), "     or not app.messaging_still_allowed(v_company, v_user, null, 'viewConversations', p_conversation)\n", ""]],
    check: [GIVE, "somebody who may not read the conversation"],
  },
  {
    of: "E8",
    name: "whoever has lost the right is still named",
    want: "named after the conversation was taken back",
    edits: [[fn("messaging_here"), "from app.messaging_who_may_read(p_conversation, v_beside) r (id)", "from unnest(v_beside) r (id)"]],
    check: [GIVE, "whoever may no longer read it is not named"],
  },
  {
    of: "E9",
    name: "giving it is told over Zalo",
    want: "message sent by an assignment",
    edits: [
      [
        fn("messaging_assign"),
        "  update public.conversations v\n     set assigned_to = p_to,",
        "  insert into public.messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id)\n    values (v_company, v_talk.channel_id, v_talk.account, 'find-user', v_user, gen_random_uuid());\n  update public.conversations v\n     set assigned_to = p_to,",
      ],
    ],
    check: [GIVE, "given, opened, given on, taken back"],
  },
  {
    of: "E10",
    name: "an erased owner leaves the conversation behind",
    want: "assignment row left",
    edits: [
      [
        fn("messaging_follow_contact"),
        "    delete from public.conversations v where v.company_id = new.company_id and v.contact_id = new.id;\n",
        "    update public.conversations v set contact_id = null where v.company_id = new.company_id and v.contact_id = new.id;\n",
      ],
    ],
    check: [SEND, "erased while somebody was given the conversation"],
  },
  {
    of: "E11",
    name: "a place says how many",
    want: "a place with a number",
    edits: [[`${UI}/places.ts`, "ORDER.map((place) => ({ place, ...link(place) }))", "ORDER.map((place, n) => ({ place, ...link(place), title: `${link(place).title} ${n}` }))"]],
    check: [`${UI}/places.test.ts`, "three places, in the owner's order"],
  },
  {
    of: "E11",
    name: "a list agent has places",
    want: "places shown to a list agent",
    edits: [["src/app/(app)/nav.ts", '          action: "assignConversation" as const,\n', ""]],
    check: ["tests/nav-roles.test.tsx", "a list agent has the inbox and no column of places"],
  },
  {
    of: "E10",
    name: "a conversation forgets whom it left by a call",
    want: UNTOLD,
    edits: [[fn("remember_earlier_contact"), "    if v_id <> v_to and not", "    if false and not"]],
    check: [LEFT, "a call says they are the owner"],
  },
  {
    of: "E10",
    name: "somebody saved, who stands nowhere yet, is forgotten at a merge",
    want: UNTOLD,
    edits: [[fn("remember_earlier_contact"), "v_to uuid := coalesce(new.contact_id, new.saved_contact);", "v_to uuid := new.contact_id;"]],
    check: [LEFT, "saved as a contact that is merged into the owner, then found"],
  },
  {
    of: "E10",
    name: "the card says which contact it is about",
    want: "the contact's id went out",
    edits: [
      ["src/modules/messaging/unlock-store.ts", "    name: owner.name,\n", "    name: owner.name,\n    ...{ contact: card.contact },\n"],
    ],
    check: [CALL, "gave the number of an owner nobody is found by: a call opens it"],
  },
  {
    of: "E13",
    name: "a call that is over sets nobody aside",
    want: "lost call reopened the impostor",
    edits: [[fn("messaging_set_aside"), "  select coalesce((\n    select k.conversation_id <> (p_talk).id from", "  select false and coalesce((\n    select k.conversation_id <> (p_talk).id from"]],
    check: [LIFE, "and the one set aside stays set aside"],
  },
  {
    of: "E13",
    name: "whoever keeps the unit may unlock",
    want: "unit holder unlocked the conversation",
    edits: [[M6, UNLOCKERS, UNLOCKERS.replace(";", ",\n  ('unlockConversation', 'ListAgent', 'own');")]],
    check: [CALL, "only a team lead"],
  },
  {
    of: "E13",
    name: "a company admin may unlock",
    want: "company admin unlocked the conversation",
    edits: [[M6, UNLOCKERS, UNLOCKERS.replace(";", ",\n  ('unlockConversation', 'CompanyAdmin', 'company');")]],
    check: [CALL, "only a team lead"],
  },
  {
    of: "E13",
    name: "the call is not written down",
    want: "unlock left no trace",
    edits: [
      [
        fn("messaging_confirm"),
        "    return '{\"why\": \"changed\"}';\n  end if;\n  -- Như",
        "    return '{\"why\": \"changed\"}';\n  end if;\n  if true then return '{\"confirmed\": true}'; end if;\n  -- Như",
      ],
    ],
    check: [CALL, "gave the number of an owner nobody is found by"],
  },
  {
    of: "E13",
    name: "a press meant for another button says that somebody was called",
    want: "confirmed by a press meant for another button",
    edits: [["src/components/candidate/own-press.ts", "began - Math.max(words.at.current, button.at.current) < OWN_PRESS_MS", "began < 0"]],
    check: [`${UI}/unlock.test.tsx`, "pressed as it comes up"],
  },
  {
    of: "E13",
    name: "a press counts from when it is let go",
    want: "confirmed by a press meant for another button",
    edits: [["src/components/candidate/own-press.ts", "const since = down.current ?? (e.detail > 0 ? began(e) : Infinity);", "const since = began(e);"]],
    check: [`${UI}/unlock.test.tsx`, "held down as it comes up, and let go long after"],
  },
  {
    of: "E11",
    name: "the second press of a double press sends what was begun",
    want: "the press that opened the conversation sent what was begun",
    edits: [
      ["src/components/candidate/second-press.ts", "last !== null &&", "last !== null && at < 0 &&"],
      [`${UI}/write-box.tsx`, '<span className="contents" {...own.guard}>', '<span className="contents">'],
    ],
    check: [`${UI}/inbox-screen.test.tsx`, "sends nothing the person did not see"],
  },
  {
    of: "E11",
    name: "the pane of units stands outside the lock of the second press",
    want: "the press that put the units away sent the message",
    edits: [["src/components/candidate/second-press.ts", "last !== null &&", "last !== null && at < 0 &&"]],
    check: [`${UI}/inbox-screen.test.tsx`, "the units put away"],
  },
  {
    of: "E11",
    name: "the button stays bright while it looks",
    want: "can be pressed while it looks",
    edits: [[`${UI}/lookup.tsx`, "disabled={search.busy}", "disabled={false}"]],
    check: [`${UI}/inbox-screen.test.tsx`, /approved table.*finding$/],
  },
  {
    of: "E11",
    name: "the button stays off when the lookup has ended",
    want: "not-found: a dimmed button",
    edits: [[`${UI}/lookup.tsx`, "disabled={search.busy}", "disabled={search.busy || search.end !== undefined}"]],
    check: [`${UI}/inbox-screen.test.tsx`, /approved table.*not-found$/],
  },
  {
    of: "E11",
    name: "a message sent again by a press meant for another one",
    want: "sent again by a press meant for another message",
    edits: [[`${UI}/conversation-pane.tsx`, "own={own.guard}", "own={{} as typeof own.guard}"]],
    check: [`${UI}/inbox-screen.test.tsx`, "moved by a message that comes in"],
  },
  {
    of: "E11",
    name: "a line under the list moves «Gửi lại» and starts no time",
    want: "sent again by a press on its way to another message",
    edits: [[`${UI}/conversation-pane.tsx`, "new ResizeObserver(() => shown())", "new ResizeObserver(() => {})"]],
    check: [`${UI}/inbox-screen.test.tsx`, "moved by the line of who else is here"],
  },
  {
    of: "E13",
    name: "the card of the call goes when a colleague opens the lock",
    want: "gone without a word",
    edits: [[`${UI}/conversation-pane.tsx`, "const lock = calling ?? view.lock;", "const lock = view.lock;"]],
    check: [`${UI}/assign-screen.test.tsx`, "a colleague opens the lock while the card of the call is up"],
  },
  {
    of: "E7",
    name: "the dialog of a name goes when a colleague was first",
    want: "gone without a word",
    edits: [[`${UI}/save-sender.tsx`, "if (!offered && !open) return null;", "if (!offered) return null;"]],
    check: [`${UI}/assign-screen.test.tsx`, "a colleague saves them first"],
  },
  {
    of: "E7",
    name: "the name can be changed while it is saved",
    want: "a field can be changed while it is saved",
    edits: [[SAVE, "            maxLength={120}\n            readOnly={busy}\n", "            maxLength={120}\n            readOnly={false}\n"]],
    check: [SAVE_TEST, "on its way: nothing in it can be changed"],
  },
  {
    of: "E7",
    name: "the number can be changed while it is saved",
    want: "a field can be changed while it is saved",
    edits: [[SAVE, "            inputMode=\"tel\"\n            readOnly={busy}\n", "            inputMode=\"tel\"\n            readOnly={false}\n"]],
    check: [SAVE_TEST, "on its way: nothing in it can be changed"],
  },
  {
    of: "E7",
    name: "the kind can be changed while it is saved",
    want: "a field can be changed while it is saved",
    edits: [[SAVE, "<Kind value={typed.kind} readOnly={busy}", "<Kind value={typed.kind} readOnly={false}"]],
    check: [SAVE_TEST, "on its way: nothing in it can be changed"],
  },
  {
    of: "E7",
    name: "closed while it is saved, and it fails without a word",
    want: "failed without a word",
    edits: [[SAVE, "    const here = still();\n", "    const here = true;\n"]],
    check: [SAVE_TEST, "refused by a rule: told once"],
  },
  {
    of: "E7",
    name: "the error of a closed dialog waits in the next one",
    want: "an old error over empty fields",
    edits: [[SAVE, "      return later ? tell({ message: later }) : setFailed(notSaved(answer));\n", "      if (later) notifyResult({ message: later });\n      return setFailed(notSaved(answer));\n"]],
    check: [SAVE_TEST, "refused by a rule: told once"],
  },
  {
    of: "E7",
    name: "an answer closes the dialog that was opened after it",
    want: "closed by the answer to another",
    edits: [[SAVE, "    if (here) changeOpen(false);\n", "    changeOpen(false);\n"]],
    check: [SAVE_TEST, "opened again before it is saved"],
  },
  {
    of: "E7",
    name: "the dialog opened again is held by the save before it",
    want: "held by a save that is not its own",
    edits: [[SAVE, "    openings.turn();\n    setBusy(false);\n", "    openings.turn();\n"]],
    check: [SAVE_TEST, "opened again before it is saved"],
  },
  {
    of: "E7",
    name: "a button goes while it looks somebody up, and another takes its place",
    want: "a button left its place to another",
    edits: [[`${UI}/lookup.tsx`, "  return (\n    // It keeps its place", "  if (search.busy) return null;\n  return (\n    // It keeps its place"]],
    check: [`${UI}/assign-screen.test.tsx`, "takes the place of another while a lookup runs"],
  },
  {
    of: "E13",
    name: "the dialog does not ask about the account",
    want: "dialog does not ask about this Zalo account",
    edits: [[`${UI}/lock-copy.ts`, ", và có nhắn cho sàn qua ${ZALO} lúc ${when} không?", "?"]],
    check: [`${UI}/unlock.test.tsx`, "says whom to call on which number"],
  },
  {
    of: "E13",
    name: "the dialog does not ask who is on the phone",
    want: "dialog does not ask who is on the phone",
    edits: [[`${UI}/lock-copy.ts`, "Hỏi: có phải ${OWNER} ${UNIT}${which} không, và có", "Hỏi: có"]],
    check: [`${UI}/unlock.test.tsx`, "says whom to call on which number"],
  },
  {
    of: "E13",
    name: "a number written after they wrote can be called",
    want: "dialog offers the stranger number",
    edits: [[fn("messaging_sure_numbers"), OLDER, "n.stands"]],
    check: [CALL, "whoever was set aside is not called back by a number written after they wrote"],
  },
  {
    of: "E13",
    name: "a unit nobody knows the side of makes the stranger an owner",
    want: "dialog offers the stranger number",
    edits: [[fn("messaging_sure_numbers"), "(s.side = any (book.hold) or (cardinality(came.sides) > 0 and book.others = array[s.side]))", "true"]],
    check: [CALL, "a unit nobody knows the side of, "],
  },
  {
    of: "E13",
    name: "any side they never came with is called, though another is left",
    want: "dialog offers a number of the third contact",
    edits: [[fn("messaging_sure_numbers"), "book.others = array[s.side]", "s.side = any (book.others)"]],
    check: [CALL, "three contacts merged"],
  },
  {
    of: "E13",
    name: "a merge forgets that both contacts owned the unit",
    want: "an owner of two contacts lost the number to call",
    edits: [[fn("messaging_sides"), "size.n = 2 and u.side is null", "false"]],
    check: [CALL, "one owner, two contacts on one unit"],
  },
  {
    of: "E13",
    name: "both of two owned it, though a third was merged since",
    want: "three sides are taken for two",
    edits: [[fn("messaging_sides"), "size.n = 2 and u.side is null", "u.side is null"]],
    check: [CALL, "two contacts merged, then a third one"],
  },
  {
    of: "E13",
    name: "a row a person closed before the merge counts like one the merge closed",
    want: "whoever was taken off by hand counts as an owner",
    edits: [[fn("messaging_sides"), "b.removed_at = m.joined_at", "b.removed_at is not null"]],
    check: [CALL, "a stranger once recorded as the owner by mistake"],
  },
  {
    of: "E13",
    name: "what a person took off by hand is remembered as owned",
    want: "an owner taken off by hand is still called",
    edits: [[fn("messaging_sides"), "and x.removed_at >= m.joined_at", "and false"]],
    check: [CALL, "a unit both owned is recorded again"],
  },
  {
    of: "E13",
    name: "the hour of a number of any side counts",
    want: "merged contact lent its number time",
    edits: [[fn("messaging_sure_numbers"), "where s.side = any (n.covers)", "where true"]],
    check: [LIFE, "they write only after the merge"],
  },
  {
    of: "E13",
    name: "the hour of the oldest line that is left",
    want: "first message time lost with the expired text",
    edits: [[fn("messaging_start_of"), "              else v.started_at end\n", "              else (select min(e.wrote_at) from public.conversation_entries e where e.conversation_id = v.id) end\n"]],
    check: [CALL, "their first words are deleted after 30 days"],
  },
  {
    of: "E13",
    name: "a call without a number that is sure",
    want: "unlocked without an old number",
    edits: [[fn("messaging_sure_numbers"), OLDER, "n.stands"]],
    check: [CALL, "a number written after they first wrote is not sure"],
  },
  {
    of: "E13",
    name: "a new account starts everybody anew",
    want: "number given before the account change passed as old",
    edits: [[fn("messaging_start_of"), "when v.started_at > coalesce(c.account_changed_at, '-infinity') then", "when false then"]],
    check: [LIFE, "the number given on the former account is not sure"],
  },
  {
    of: "E13",
    name: "a channel connected twice before 074 is taken for one that never changed",
    want: "unknown history read as never changed",
    edits: [[M4, "case when c.generation = 1 then 'infinity' else f.at end", "'infinity'"]],
    check: [NUMBERS, "channels: never connected, connected once, connected again"],
  },
  {
    of: "E13",
    name: "the press does not look again",
    want: "sure number decided before the late message",
    edits: [
      [
        fn("messaging_confirm"),
        "  select * into v_call from app.messaging_callable(p_conversation);\n  if v_call.number_id is null then\n    return jsonb_build_object('why', v_call.why);\n  elsif",
        "  select j.about as contact_id, p_number as number_id, null::text as why into v_call from app.messaging_judge(p_conversation) j;\n  if v_call.number_id is null then\n    return jsonb_build_object('why', v_call.why);\n  elsif",
      ],
    ],
    check: [CALL, "a message of long ago comes in"],
  },
  {
    of: "E13",
    name: "the press takes whatever number it is given",
    want: "unlocked without an old number",
    edits: [[fn("messaging_confirm"), "  elsif v_call.number_id is distinct from p_number then\n    return '{\"why\": \"changed\"}';\n", ""]],
    check: [STATES, /every played state|no call opens a conversation/],
  },
  {
    of: "E13",
    name: "a late message does not undo the call",
    want: "late message left the unlock standing",
    edits: [[fn("messaging_call_counts"), "       and n.entered_at < app.messaging_start_of(v.id) and (n.stands or p_leaving)", "       and (n.stands or p_leaving)"]],
    check: [CALL, "a message of long ago comes in"],
  },
  {
    of: "E13",
    name: "a lookup after the late message opens it again",
    want: "late message left the unlock standing",
    edits: [[fn("messaging_judge"), "elsif not v_late and not v_claiming", "elsif not v_claiming"]],
    check: [LIFE, "and looked up once more after it: still locked"],
  },
  {
    of: "E13",
    name: "a number typed again counts from nowhere",
    want: "unlocked without an old number: the owner's old number was taken off",
    edits: [[fn("messaging_sure_numbers"), OLDER, "n.stands"]],
    check: [SURE, "the owner's old number was taken off and typed again"],
  },
  {
    of: "E13",
    name: "erasing who they were saved as takes the conversation of the owner",
    want: "erasing another contact took the call with it",
    edits: [
      [
        fn("messaging_follow_contact"),
        "     where v.company_id = new.company_id and v.contact_id is null and v.saved_contact = new.id;\n    update",
        "     where v.company_id = new.company_id and v.saved_contact = new.id;\n    update",
      ],
    ],
    check: [LIFE, "the contact they were saved as is erased after the call: their conversation stays"],
  },
  {
    of: "E13",
    name: "the dialog says only that it cannot",
    want: "locked dialog without a next step",
    edits: [[`${UI}/unlock.tsx`, "over(UNLOCK_COPY.noSureNumber, UNLOCK_COPY.noSureNumberNext)", "over(UNLOCK_COPY.noSureNumber)"]],
    check: [`${UI}/unlock.test.tsx`, "without a sure number"],
  },
  {
    of: "E13",
    name: "a stranger is kept past 30 days",
    want: "a trace of the stranger outlived 30 days",
    edits: [[fn("messaging_tidy"), DAY_30, "where false;"]],
    check: [CALL, "day 31 after the call"],
  },
  {
    of: "E13",
    name: "a number from before 074 has no known hour",
    want: "existing owner locked out",
    edits: [[M4, "then k.merged_at - interval '1 microsecond' else k.last_at end", "then k.merged_at - interval '1 microsecond' else now() end"]],
    check: [NUMBERS, "never merged: the last change is the hour"],
  },
  {
    of: "E13",
    name: "a call leaves the conversation a stranger's",
    want: "confirmed messages expired",
    edits: [[fn("messaging_confirm"), "set contact_id = v_call.contact_id, claimed_phone = null, claimed_result = null where", "set claimed_phone = null, claimed_result = null where"]],
    check: [CALL, "day 31 after the call"],
  },
  {
    of: "E13",
    name: "a call brings back what was past its 30 days",
    want: "a line past its 30 days came back",
    edits: [[fn("messaging_confirm"), "where e.conversation_id = v_talk.id and e.arrived_at <= now() - interval '30 days';\n  end if;\n  insert", "where false;\n  end if;\n  insert"]],
    check: [CALL, "called on day 31, before anything was tidied"],
  },
  {
    of: "E13",
    name: "being found brings back what was past its 30 days",
    want: "a line past its 30 days came back",
    edits: [[fn("messaging_attach"), "where e.conversation_id = v_stranger and", "where false and"]],
    check: [CALL, "found on day 31, before anything was tidied"],
  },
  {
    of: "E13",
    name: "a call before the number was looked up",
    want: "call confirmed before the lookup",
    edits: [[fn("messaging_callable"), "  if exists (select from app.messaging_numbers_to_find(v_talk, v_judge.about)) then", "  if false then"]],
    check: [CALL, "a number not looked up yet"],
  },
  {
    of: "E13",
    name: "one more merge leaves the call standing",
    want: "old confirmation survived a new merge",
    edits: [
      [
        fn("messaging_call_counts"),
        "       and (select count(*) from app.messaging_sides(v.company_id, v.contact_id)) = (select count(*) from app.messaging_sides(v.company_id, v.contact_id, k.called_at))\n",
        "",
      ],
    ],
    check: [CALL, "the number is changed, or the owner is merged with one more"],
  },
  {
    of: "E7",
    name: "a buyer is told as an owner",
    want: "a buyer was called an owner",
    edits: [[fn("messaging_claimed_is"), "when count(*) = 1 then 'buyer' end", "when count(*) = 1 then 'owner' end"]],
    check: [DOORS, "on the account before, a buyer: said"],
  },
  {
    of: "E7",
    name: "only the kind of a contact makes an owner",
    want: "an owner was called a buyer",
    edits: [[fn("messaging_claimed_is"), "bool_or(p.is_owner or c.contact_types", "bool_or(c.contact_types"]],
    check: [DOORS, "a buyer by kind who owns a unit"],
  },
  {
    of: "E7",
    name: "one of two contacts is picked",
    want: "one of two was picked",
    edits: [[fn("messaging_claimed_is"), "when count(*) > 1 then 'two'", "when false then 'two'"]],
    check: [DOORS, "on the account before, a number that stands at two contacts"],
  },
  {
    of: "E7",
    name: "whoever they were saved as counts as having the number",
    want: "a buyer was called something else",
    edits: [[fn("messaging_claimed_is"), "     and cardinality(p.claimed) > 0\n", ""]],
    check: [DOORS, "saved as somebody without a unit"],
  },
  {
    of: "E7",
    name: "whoever reads a conversation is told whose the number is",
    want: "whose the number is was told to CA",
    edits: [[fn("messaging_claimed_is"), "'saveSenderAsContact', p_conversation", "'viewConversations', p_conversation"]],
    check: [DOORS, "asked of the database itself"],
  },
  {
    of: "E7",
    name: "a unit that came with a merged contact is not theirs",
    want: "an owner was called a buyer",
    edits: [[fn("messaging_claimed_is"), "bool_or(p.is_owner or", "bool_or(exists (select from public.listing_owners o where o.contact_id = c.id) or"]],
    check: [DOORS, "a buyer by kind whose unit came with a contact merged into theirs"],
  },
  {
    of: "E7",
    name: "whoever has the number no more is named",
    want: "whoever has it no more was named to TL",
    edits: [["src/modules/messaging/sender-store.ts", '    kind === "owner" &&\n', ""]],
    check: [DOORS, "a number that went with a contact merged away"],
  },
  {
    of: "E13",
    name: "a press whose dialog was closed fails without a word",
    want: "failed without a word",
    edits: [[`${UI}/unlock.tsx`, "      if (!end.ok) tell({ message: inTalkWith(name, stoppedLater(end.why)) });\n", ""]],
    check: [`${UI}/unlock.test.tsx`, "look-first: told once"],
  },
  {
    of: "E13",
    name: "a dialog that leaves with its page still takes its answer",
    want: "failed without a word",
    edits: [["src/components/candidate/late-answer.ts", "  useEffect(() => turn, [turn]);\n", ""]],
    check: [`${UI}/unlock.test.tsx`, "the page is left with the dialog open"],
  },
  // An answer that comes late is told to whoever pressed, and to nobody who is in front of the page by then.
  ...[
    ["E13", `${UI}/unlock.test.tsx`, "the page is another person's by then", "the owner of the company before is named"],
    ["E6", SAVE_TEST, "the number is an owner's: nothing is told", "somebody of the company before is named"],
    ["E4", BOX_TEST, "given when the page is another company's by then", "a colleague of the company before is named"],
  ].map(([of, file, test, want]) => ({
    of,
    name: `an answer that comes late is told whoever is in front of the page: ${want}`,
    want,
    edits: [[`${UI}/drafts.tsx`, "if (drafts.held) notifyResult(said);", "notifyResult(said);"]],
    check: [file, test],
  })),
  {
    of: "E13",
    name: "an answer that comes late is told to nobody, whoever pressed either",
    want: "failed without a word",
    edits: [[`${UI}/drafts.tsx`, "if (drafts.held) notifyResult(said);", "if (!drafts.held) notifyResult(said);"]],
    check: [`${UI}/unlock.test.tsx`, "the page is left with the dialog open"],
  },
  {
    of: "E2",
    name: "an invitation that went is told whoever is in front of the page",
    want: "the owner is named to somebody else",
    edits: [["src/modules/messaging/ui/person/use-people.ts", "if (this.drafts.held) notifyResult(", "notifyResult("]],
    check: ["src/modules/messaging/ui/person/use-people.test.tsx", "sent, and the page is another person's or another company's by then"],
  },
  {
    of: "E13",
    name: "an hour that is gone with their messages is read as 1970",
    want: "asks about an hour nobody wrote at",
    edits: [["src/modules/messaging/unlock-store.ts", "card.wroteAt ?? (await firstWroteAt(client, conversationId))", "card.wroteAt ?? new Date(0)"]],
    check: [CALL, "all they wrote is deleted after 30 days"],
  },
];
