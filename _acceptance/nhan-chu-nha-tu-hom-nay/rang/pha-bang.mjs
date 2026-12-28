// Every way of getting this row wrong that evals.yaml names under «Chiều đỏ», as a change to the product, the test that has to turn red
// and the message it has to say. A break of a function or of a policy names it, and changes the last migration that defines it
// (di-tru.ts). What only a browser sees is in pha.pw.ts.
import { LAST } from "./di-tru.ts";

const fn = (name) => `function app.${name}`;
const ENTRIES = "on conversation_entries";
const db = (name) => `tests/db/${name}.db.test.ts`;
const COLUMN = db("nhan-chu-nha");
const DOORS = db("nhan-chu-nha-cua");
const FIRST = db("nhan-chu-nha-dau-tien");
const LOCK = db("nhan-chu-nha-khoa");
const ASIDE = db("nhan-chu-nha-gat-ra");
const HIDDEN = db("nhan-chu-nha-che-khoa");
const EVERY_CELL = "every state is asked";
const EVERY_STATE = "in every state of an owner, before and after";
const ASKED_AGAIN = "a day later in the same round the mark stays";
const ROW = "tests/nhan-chu-nha-hom-nay.test.tsx";
const DRAWER = "tests/nhan-chu-nha-ngan.test.tsx";
const NOT_YET = "tests/nhan-chu-nha-chua-nhan.test.tsx";
const NEXT = "src/modules/messaging/ui/inbox/next-task.test.tsx";
const OPEN_INBOX = "tests/nhan-chu-nha-mo-hop-thu.test.tsx";
const SENTENCE = "tests/nhan-chu-nha-cau-san.test.ts";
/** The browser suite on the sample company; a break of it also names the size it is seen at. */
const SAMPLE = "tests/e2e/nhan-chu-nha.spec.ts";

const MESSAGING = "src/modules/messaging";
const STORE = `${MESSAGING}/ask-store.ts`;
const CERTAINTY = `${MESSAGING}/certainty.ts`;
const RULE = `${MESSAGING}/ask.ts`;
const ASK = `${MESSAGING}/ui/ask`;
const INBOX = `${MESSAGING}/ui/inbox`;
const TODAY = "src/modules/workspace/ui/today-screen.tsx";
const DRAFTS = `${MESSAGING}/ui/inbox/drafts.tsx`;
const WORDS = "src/modules/workspace/ask-sentences.ts";

const NO_BUTTON = "no channel, or no owner with a number";
const IN_DOUBT = "whoever is in doubt";
const CORRECTED = "the owner's number is corrected";
const TWO_PRESSES = "two presses are one message";
const ONE_PRESS = "one press, one message";
const THE_CALL = "    const answer = await settle(press, () =>\n";
/** One press that writes to every unit: `how` is one more way to write the loop. */
const everybody = (name, how, more = []) => ({
  of: "E4",
  name: `one press asks every owner: ${name}`,
  want: ONE_PRESS,
  edits: [[`${ASK}/use-ask.ts`, THE_CALL, `    ${how}\n${THE_CALL}`], ...more],
  check: [DRAWER, TWO_PRESSES],
});

/** @type {{ of: string, name: string, want: string, edits: [string, string | null, string][], check: [file: string, test: string, size?: string] }[]} */
export const BREAKS = [
  {
    of: "E1",
    name: "a brokerage that disconnected counts as connected",
    want: "message button without a channel",
    edits: [
      [STORE, 'const zalo = channel === "not-connected" ? null : channel;', "const zalo = channel;"],
    ],
    check: [LOCK, NO_BUTTON],
  },
  {
    of: "E1",
    name: "a unit has the button without anybody to reach",
    want: "message button without a number: expected 'S2 03.11,SA5 12.08'",
    edits: [[STORE, ".filter((unit) => unit.ownerContactIds.some((id) => numbered.has(id)))", ""]],
    check: [LOCK, NO_BUTTON],
  },
  {
    of: "E2",
    name: "a friend of long ago is still one after a lookup that found nobody",
    want: "first message after a lookup that found nobody: expected 'placed'",
    edits: [[fn("messaging_is_friend"), " and r.found_at >= r.looked_at);", ");"]],
    check: [FIRST, "whom a lookup on day 10 did not find"],
  },
  {
    of: "E2",
    name: "whoever was found can be written to",
    want: "first message to a non-friend accepted: expected 'placed'",
    edits: [[fn("messaging_is_friend"), "r.relation = 'friend' and ", ""]],
    check: [FIRST, "not a friend"],
  },
  {
    of: "E2",
    name: "an empty conversation counts as one they wrote in",
    want: "first message to a non-friend accepted: expected 'placed'",
    edits: [
      [
        fn("messaging_refusal"),
        "elsif p_kind = 'send-text' and v_talk.last_in_seq is null and not app.messaging_may_open(v_talk.id, p_user) then",
        "elsif p_kind = 'send-text' and v_talk.id is null then",
      ],
    ],
    check: [FIRST, "invited, and has not answered"],
  },
  {
    of: "E2",
    name: "whoever has written has to be a friend as well",
    want: "closed to somebody who wrote: has written, no friend",
    edits: [
      [
        fn("messaging_refusal"),
        "elsif p_kind = 'send-text' and v_talk.last_in_seq is null and not app.messaging_may_open(v_talk.id, p_user) then",
        "elsif p_kind = 'send-text' and not app.messaging_may_open(v_talk.id, p_user) then",
      ],
    ],
    check: [LOCK, EVERY_STATE],
  },
  {
    of: "E2",
    name: "whoever was invited is closed, although they have written",
    want: "closed to somebody who wrote: has written, invited",
    edits: [
      [
        fn("messaging_refusal"),
        "elsif p_kind = 'send-text' and v_talk.last_in_seq is null and not app.messaging_may_open(v_talk.id, p_user) then",
        "elsif p_kind = 'send-text' and (v_talk.last_in_seq is null and not app.messaging_may_open(v_talk.id, p_user) or exists (select from public.messaging_relations r where r.conversation_id = v_talk.id and r.invited_at is not null)) then",
      ],
    ],
    check: [LOCK, EVERY_STATE],
  },
  {
    of: "E2",
    name: "the brokerage's account is not compared",
    want: "friend of an old channel accepted: expected 'placed'",
    // Two functions ask it: with one of them left the message is still refused, for another reason.
    edits: [
      [fn("messaging_refusal"), "elsif v_talk.account <> p_channel.account then", "elsif false then"],
      [fn("messaging_judge"), "if v_talk.account is distinct from v_account then\n    ground := null;", "if false then\n    ground := null;"],
    ],
    check: [FIRST, "a friend of the account the brokerage had before"],
  },
  {
    of: "E2",
    name: "somebody who can only be looked up again has no button for it",
    want: "friend without a way on",
    edits: [[`${ASK}/owner-block.tsx`, "<LookButton onClick={() => void people.look(contactId)} />", ""]],
    check: [NOT_YET, "Zalo did not say"],
  },
  {
    of: "E2",
    name: "an owner who has written before has no way on once Zalo refuses",
    want: "friend without a way on",
    edits: [
      [
        `${ASK}/ask-body.tsx`,
        'const refused = view.last?.why === "refused";',
        'const refused = view.last?.why === "refused" && talk.entries.every(({ kind }) => kind !== "in");',
      ],
    ],
    check: [NOT_YET, "to an owner who has written before"],
  },
  {
    of: "E2",
    name: "whoever was invited cannot be looked up again",
    want: "accepted invite never opens the composer",
    edits: [
      [`${ASK}/owner-block.tsx`, "const beside = !settled", 'const beside = says !== "asked" && !settled'],
    ],
    check: [NOT_YET, "one look at an owner who accepted the invitation"],
  },
  {
    of: "E2",
    name: "the door that sends has a reason the door that reads does not know",
    want: "drawer and door disagree",
    edits: [
      [
        fn("messaging_may_send"),
        "coalesce(case when p_listing is not null then app.messaging_ask_refusal(v_company, v_user, v_talk.contact_id, p_listing) end,",
        "coalesce(null,",
      ],
    ],
    check: [COLUMN, "says in every state what the press then gets"],
  },
  {
    of: "E2",
    name: "the drawer says nothing of a number that was typed later",
    want: "Today sent without the reminder",
    edits: [[STORE, "...(found.lateNumber && { lateNumber: true }),", ""]],
    check: [LOCK, "the reminder stands in both places"],
  },
  {
    of: "E2",
    name: "a friend is written to although two contacts just became one",
    want: "merged friend mark opened the composer",
    edits: [[fn("messaging_refusal"), "    if app.messaging_ground(v_talk.id) is null then", "    if v_talk.last_in_seq is not null and app.messaging_ground(v_talk.id) is null then"]],
    check: [LOCK, "a friend merged into the owner"],
  },
  {
    of: "E2",
    name: "opening the drawer looks the owner up",
    want: "lookup without a press",
    edits: [
      [
        `${ASK}/use-ask.ts`,
        '    document.addEventListener("visibilitychange", seen);\n',
        '    document.addEventListener("visibilitychange", seen);\n    void door("/lookups/contact", "POST", {});\n',
      ],
    ],
    check: [NOT_YET, "nobody looked"],
  },
  {
    of: "E2",
    name: "two owners of a unit share what is being written",
    want: "draft crossed owners",
    edits: [[`${ASK}/use-ask.ts`, "=> `${listingId} ${contactId}`;", "=> `${listingId} ${contactId && 0}`;"]],
    check: [DRAWER, "two owners: one box each"],
  },
  {
    of: "E2",
    name: "whoever could not be written to keeps a box while the connection is lost",
    want: "a box for a closed conversation",
    edits: [[`${ASK}/ask-body.tsx`, "  if (!talk.waits) return null;\n", ""]],
    check: [NOT_YET, "a conversation that is closed besides has no box"],
  },
  {
    of: "E2",
    name: "what a lookup came to stays with a number that changed",
    want: "said of the number before",
    edits: [[`${INBOX}/closed.tsx`, "lookups.of(view.contactId, view.find?.version)", "lookups.of(view.contactId)"]],
    check: [NOT_YET, "the conversation closed because the number had changed"],
  },
  {
    of: "E2",
    name: "what a lookup came to stays with a lock that has another number",
    want: "said of the number before",
    edits: [[`${ASK}/ask-body.tsx`, "if (asksAgain) outdated(key);", ""]],
    check: [NOT_YET, "a locked conversation: a number may be looked up again"],
  },
  {
    of: "E2",
    name: "what a lookup came to stays with an owner there is no conversation with",
    want: "said of the number before",
    edits: [["src/modules/messaging/ui/person/use-people.ts", "if (isGone(before?.[id], relations?.[id])) this.leave(id);", ""]],
    check: [NOT_YET, "an owner there is no conversation with"],
  },
  {
    of: "E3",
    name: "the sentence carries the name of whoever keeps the unit",
    want: "MARK-KEEPER",
    edits: [
      [
        WORDS,
        "return askSentence({ company, unitCode, transaction, listPrice, task: taskOf(row) });",
        'return `${askSentence({ company, unitCode, transaction, listPrice, task: taskOf(row) })} ${row.listing.listAgentFullName ?? ""}`;',
      ],
    ],
    check: [SENTENCE, "nothing of the unit but its code and list price"],
  },
  {
    of: "E3",
    name: "a unit for rent is asked about as one for sale",
    want: "price-held, lease, priced",
    edits: [[WORDS, "const deal = DEAL[transaction];", "const deal = DEAL.sale;"]],
    check: [SENTENCE, "price-held, lease, priced"],
  },
  {
    of: "E4",
    name: "the same press twice is two messages",
    want: ONE_PRESS,
    edits: [
      [fn("messaging_place_task"), "where t.company_id = v_company and t.request_id = v_request;", "where false;"],
      [
        "db/migrations/072_hop_thu_zalo.sql",
        "create unique index messaging_tasks_one_request",
        "create index messaging_tasks_one_request",
      ],
      [
        "db/migrations/072_hop_thu_zalo.sql",
        "  constraint conversation_entries_one_request unique (company_id, request_id),\n",
        "",
      ],
    ],
    check: [FIRST, "to a friend, by who keeps a unit of theirs"],
  },
  {
    of: "E4",
    name: "the button takes a second press while the first is on its way",
    want: ONE_PRESS,
    edits: [
      [`${INBOX}/write-box.tsx`, "if (busy.current || locked) return;", "if (locked) return;"],
      [`${INBOX}/write-box.tsx`, "                disabled={saving}\n", ""],
    ],
    check: [DRAWER, TWO_PRESSES],
  },
  {
    of: "E4",
    name: "Enter sends from the drawer",
    want: "sent by Enter",
    edits: [[`${INBOX}/write-box.tsx`, "if (asked || event.key", "if (event.key"]],
    check: [DRAWER, "Enter makes a new line and sends nothing"],
  },
  {
    of: "E4",
    name: "nobody asks whether the receiver owns the unit",
    want: "unit of another owner accepted",
    edits: [[fn("messaging_ask_refusal"), "and o.contact_id = p_contact and o.removed_at is null) then 'unit-moved' end;", "and o.removed_at is null) then 'unit-moved' end;"]],
    check: [COLUMN, "a unit and a receiver that do not belong together"],
  },
  {
    of: "E4",
    name: "the press chooses the conversation again, whatever the drawer shows",
    want: "it went to somebody the drawer does not show",
    edits: [[STORE, 'await talkShown(client, contactId, conversationId) : "forbidden";', 'await talkWith(client, contactId, state) : "forbidden";']],
    check: [DOORS, "the press goes to whoever the drawer shows"],
  },
  {
    of: "E4",
    name: "nobody asks whether the conversation is this owner's",
    want: "a conversation of the owner of another unit was taken",
    edits: [[STORE, "where id = $1 and contact_id = $2\",", "where id = $1 and $2::uuid is not null\","]],
    check: [DOORS, "a conversation that is not this owner's"],
  },
  {
    of: "E7",
    name: "a press that is stored is a conflict once the drawer shows another conversation",
    want: "not the message stored",
    edits: [[STORE, "return (await askedBefore(client, listingId, { contactId, ...written })) ?? placed;", "return placed;"]],
    check: [DOORS, "called again with another conversation on the screen"],
  },
  {
    of: "E7",
    name: "the id of a press is enough: other words are told as the message that is stored",
    want: "other words: told as the message stored",
    edits: [[STORE, "and e.text = $3 and", "and $3::text is not null and"]],
    check: [DOORS, "called again with another conversation on the screen"],
  },
  {
    of: "E7",
    name: "the id of a press is enough: a press for the other owner of the unit is told as the message that is stored",
    want: "the other owner of the unit: told as the message stored",
    edits: [[STORE, "and v.contact_id = $4`", "and $4::uuid is not null`"]],
    check: [DOORS, "called again with another conversation on the screen"],
  },
  {
    of: "E7",
    name: "a press stored with the owner's other person closes the drawer as though it went to the one shown",
    want: "it looks as though the one shown was written to",
    edits: [[`${ASK}/use-ask.ts`, "if (answer.body.elsewhere) {", "if (answer.body.elsewhere && !listingId) {"]],
    check: [DRAWER, "opened again is with the other one: the same press"],
  },
  {
    of: "E4",
    name: "the drawer does not say which conversation it shows",
    want: "the drawer moved to somebody else by itself",
    edits: [[`${ASK}/use-ask.ts`, 'talk: shown.current.get(who ?? ""), ', ""]],
    check: [DRAWER, "the drawer stays with whom it shows"],
  },
  everybody(
    "a loop with the whole address",
    'for (const to of ["l-2", "l-3"]) await fetch(`/api/v1/messaging/asks/${to}`, { method: "POST", body: "{}" });',
  ),
  everybody(
    "a loop that puts the address together",
    'const [WHERE, HOW] = ["/asks", "POST"]; for (const to of ["l-2", "l-3"]) await door([WHERE, to].join("/"), HOW, {});',
  ),
  everybody(
    "a loop through a store of another name",
    'const box = { put: door }; for (const to of ["l-2", "l-3"]) await box.put(`/asks/${to}`, "POST", {});',
  ),
  everybody("a function that is called in a loop", 'await Promise.all(["l-2", "l-3"].map(toOne(door)));', [
    [
      `${ASK}/use-ask.ts`,
      "export function useAsk(",
      'const toOne = (put: NonNullable<ReturnType<typeof useAskDoor>>) => (to: string) => put(`/asks/${to}`, "POST", {});\nexport function useAsk(',
    ],
  ]),
  {
    of: "E4",
    name: "one press asks every owner: the page repeats it for its rows",
    want: ONE_PRESS,
    edits: [
      [
        TODAY,
        "            const { listing: l } = messaged;\n",
        '            const { listing: l } = messaged;\n            for (const { listing } of queue.items)\n              void fetch(`/api/v1/messaging/asks/${listing.id}`, { method: "POST", body: "{}" });\n',
      ],
    ],
    check: [DRAWER, TWO_PRESSES],
  },
  {
    of: "E4",
    name: "how a press ended is told after they signed out",
    want: "told after they signed out",
    edits: [[TODAY, "ended(codeOf(messaged.listing), end, tell)", "ended(codeOf(messaged.listing), end)"]],
    check: [DRAWER, "signed out: told to nobody"],
  },
  {
    of: "E4",
    name: "how a press ended is told by who is there when the answer comes, not by who pressed",
    want: "told in another session",
    edits: [
      [DRAFTS, "export function useTell(", "let front: Drafts | null = null;\nexport function useTell("],
      [DRAFTS, "if (drafts.held) notifyResult(said);", "if (front?.held) notifyResult(said);"],
      [DRAFTS, "  useEffect(() => held.hold(), [held]);\n", "  useEffect(() => ((front = held), held.hold()), [held]);\n"],
    ],
    check: [DRAWER, "while a press is on its way: its answer changes nothing here"],
  },
  {
    of: "E4",
    name: "a press that did not go is told on Today alone",
    want: "it did not go, and they are not told",
    edits: [
      [
        TODAY,
        "    if (messaged) ended(",
        "    if (messaged && here.current) ended(",
      ],
      [
        TODAY,
        "  const told = (end: AskEnd,",
        "  const here = useRef(true);\n  useEffect(() => () => void (here.current = false), []);\n  const told = (end: AskEnd,",
      ],
    ],
    check: [DRAWER, "on another screen of theirs"],
  },
  {
    of: "E5",
    name: "a message counts as a call",
    want: "a message counted as a call",
    edits: [
      [
        TODAY,
        "waitingLine(queue.reminders.kept, queue.reminders.asked, w)",
        "waitingLine(queue.reminders.kept, queue.reminders.asked + queue.reminders.items.filter(({ listing }) => marks[listing.id]).length, w)",
      ],
    ],
    check: [ROW, "the counts at the head stay"],
  },
  {
    of: "E5",
    name: "a mark of the round before stays",
    want: "stale mark in a new round",
    edits: [[RULE, " && (start === null || ms(a.at) >= ms(start)));", ");"]],
    check: [`${MESSAGING}/ask.test.ts`, "a question of an earlier round leaves no mark"],
  },
  {
    of: "E5",
    name: "a mark lasts a day",
    want: "a day took the mark away",
    edits: [[RULE, " && (start === null || ms(a.at) >= ms(start)));", " && (start === null || ms(a.at) >= ms(start)) && Date.now() - ms(a.at) < 86_400_000);"]],
    check: [DOORS, ASKED_AGAIN],
  },
  {
    of: "E5",
    name: "the mark tells when the first question went",
    want: "the mark has the time of an earlier question",
    edits: [
      [
        RULE,
        "    if (one !== null) return { kind, at: one.at };",
        "    if (one !== null) return { kind, at: round.reduce((at, a) => (ms(a.at) < ms(at) ? a.at : at), one.at) };",
      ],
    ],
    check: [DOORS, ASKED_AGAIN],
  },
  {
    of: "E6",
    name: "only the last question can be answered",
    want: "earlier owner reply hidden",
    edits: [[RULE, "round.some((a) => answers(r, a))", "answers(r, last)"]],
    check: [`${MESSAGING}/ask.test.ts`, "two owners, and the first one asked answers"],
  },
  {
    of: "E6",
    name: "what stood there before the question answers it",
    want: "old message counted as reply",
    edits: [
      [RULE, "  reply.seq > ask.seq &&\n", ""],
      [RULE, "  ms(reply.wroteAt) > ms(ask.at);", "  true;"],
    ],
    check: [`${MESSAGING}/ask.test.ts`, "words from before the question are no answer"],
  },
  {
    of: "E2",
    name: "the conversation of a question is chosen without asking for its lock",
    want: "the drawer opened on somebody in doubt",
    edits: [[CERTAINTY, "then 3 else 2 end", "then 3 else 0 end"]],
    check: [ASIDE, IN_DOUBT],
  },
  {
    of: "E2",
    name: "whoever was set aside is asked again after the number is corrected",
    want: "the drawer opened on somebody set aside",
    edits: [[CERTAINTY, "then 3 else 2 end", "then 0 else 2 end"]],
    check: [ASIDE, CORRECTED],
  },
  {
    of: "E6",
    name: "the words of somebody in doubt answer for the owner",
    want: "words of somebody in doubt told as the owner's",
    edits: [[STORE, "a.unsure is null or (a.id", "a.unsure is null or a.unsure = 'once-set-aside' or (a.id"]],
    check: [ASIDE, IN_DOUBT],
  },
  {
    of: "E6",
    name: "the words of whoever was set aside answer for the owner once the number is corrected",
    want: "words of somebody set aside told as the owner's",
    edits: [[STORE, "a.unsure is null or (a.id", "a.unsure is null or a.unsure = 'other-confirmed' or (a.id"]],
    check: [ASIDE, CORRECTED],
  },
  {
    of: "E6",
    name: "the database no longer says who was set aside",
    want: "words of somebody set aside told as the owner's",
    edits: [[fn("conversation_lock"), "|| jsonb_strip_nulls(jsonb_build_object('unsure', app.messaging_unsure(p_conversation)))", "|| '{}'::jsonb"]],
    check: [ASIDE, "the brokerage changes its account"],
  },
  {
    of: "E6",
    name: "a merge takes back the answer of whoever was asked",
    want: "an answer hidden by a merge",
    edits: [[STORE, "a.unsure like 'merged%'", "false"]],
    check: [ASIDE, "both sides own a unit"],
  },
  {
    of: "E6",
    name: "a merge takes back the answer of the owner a call had named",
    want: "an answer hidden by a merge",
    edits: [[STORE, "a.unsure = 'claimed-other-person'", "false"]],
    check: [ASIDE, "their answer stays an answer"],
  },
  {
    of: "E6",
    name: "whoever was behind a wrong number answers for the owner",
    want: "words of a wrong number told as the owner's",
    edits: [[STORE, "a.unsure is null or (a.id", "a.unsure is null or a.unsure = 'number-changed' or (a.id"]],
    check: [ASIDE, "a wrong number is corrected"],
  },
  {
    of: "E6",
    name: "whoever was asked by a wrong number answers although the owner is known by now",
    want: "words of a wrong number told as the owner's",
    edits: [[STORE, "a.id = v.id and not a.known and (", "a.id = v.id and ("]],
    check: [ASIDE, "the owner is asked again"],
  },
  {
    of: "E6",
    name: "a corrected number takes back the answer of whoever was asked",
    want: "an answer hidden by a change of the number",
    edits: [[STORE, "a.unsure = 'number-changed'", "false"]],
    check: [ASIDE, "a number is taken off"],
  },
  {
    of: "E6",
    name: "a change of the number or the account hides that somebody is in doubt",
    want: "words of the merged side told as the owner's",
    edits: [[fn("messaging_unsure"), "  if cardinality(app.messaging_asked_sides(", "  return null;\n  if cardinality(app.messaging_asked_sides("]],
    check: [ASIDE, "a number is taken off"],
  },
  {
    of: "E6",
    name: "the same, over every reason and every change",
    want: "somebody in doubt told as the owner",
    edits: [[fn("messaging_unsure"), "  if cardinality(app.messaging_asked_sides(", "  return null;\n  if cardinality(app.messaging_asked_sides("]],
    check: [HIDDEN, EVERY_CELL],
  },
  {
    of: "E6",
    name: "whoever was set aside is only in doubt once something changed",
    want: "set aside no more",
    edits: [[fn("messaging_unsure"), "if v_here is not null and app.messaging_set_aside(v_talk, v_here) then", "if false then"]],
    check: [HIDDEN, EVERY_CELL],
  },
  {
    of: "E6",
    name: "a number corrected long ago speaks for whoever it once showed",
    want: "an answer that was taken back is back",
    edits: [[fn("messaging_unsure"), "(not v_taken or not exists", "(true or not exists"]],
    check: [HIDDEN, EVERY_CELL],
  },
  {
    of: "E2",
    name: "an invitation goes to whoever a call set aside",
    want: "reached somebody set aside",
    edits: [[fn("messaging_refusal"), "case when app.messaging_not_surely_owner(v_talk) then 'locked' end", "null::text"]],
    check: [ASIDE, "neither goes to whoever a call set aside"],
  },
  {
    of: "E2",
    name: "the block of a person offers whoever was looked at last, set aside or not",
    want: "offers to invite somebody set aside",
    edits: [[`${MESSAGING}/relation-store.ts`, "coalesce(l.aside, false), s.locked,", "s.locked,"]],
    check: [ASIDE, "neither goes to whoever a call set aside"],
  },
  {
    of: "E6",
    name: "somebody who owns the unit no more still answers for it",
    want: "a former owner leaves a mark",
    edits: [[STORE, " && owners.includes(row.contactId) && names.has(", " && names.has("]],
    check: [`${MESSAGING}/ask-store.test.ts`, "no longer an owner of the unit leaves no mark"],
  },
  {
    of: "E6",
    name: "Today does not ask again",
    want: "not asked after 15 seconds",
    edits: [["src/modules/workspace/ui/use-asks.ts", "const EVERY_MS = 15_000;", "const EVERY_MS = 90_000;"]],
    check: [ROW, "every fifteen seconds once an owner was asked"],
  },
  {
    of: "E7",
    name: "«Gửi lại» still carries the press whose message did not go",
    want: "it is known by now",
    edits: [[`${INBOX}/drafts.tsx`, "if (press.id === id) presses.delete(text);", ""]],
    check: [DRAWER, "«Gửi lại» is another message, and goes"],
  },
  {
    of: "E7",
    name: "the drawer goes on saying that nobody knows",
    want: "it is known by now",
    edits: [[`${INBOX}/write-box.tsx`, "(!ask || unsure || !last.unsure)", "last"]],
    check: [DRAWER, "«Gửi lại» is another message, and goes"],
  },
  {
    of: "E7",
    name: "an old message that did not go closes the drawer",
    want: "closed as though it went",
    edits: [[`${ASK}/use-ask.ts`, "if (press.again && wentNot(answer.body)) {", "if (false) {"]],
    check: [DRAWER, "pressed before anybody could tell it was refused"],
  },
  {
    of: "E7",
    name: "the words of a message that went stay in the box",
    want: "it would go a second time",
    edits: [[`${ASK}/use-ask.ts`, "if (!wentNot(heard)) drafts.sent(conversationId, \"ask\", text);", ""]],
    check: [DRAWER, "the words leave the box, nobody is told that nobody knows"],
  },
  {
    of: "E7",
    name: "Today does not take in what became of a press whose answer was lost",
    want: "told that a message that went did not",
    edits: [["src/modules/workspace/ui/use-asks.ts", "if (taskId) this.pressed.set(id, { ...press, taskId });", "if (taskId) void 0;"]],
    check: [DRAWER, "stored, and it went: nobody is told that it did not"],
  },
  {
    of: "E7",
    name: "a press the reading was not asked about is given up with its unit",
    want: "told of a press nobody had asked about",
    edits: [["src/modules/workspace/ui/use-asks.ts", "(listed || !asked.includes(press.requestId))", "listed"]],
    check: [DRAWER, "a reading asks about eight"],
  },
  {
    of: "E7",
    name: "a press is read by a colleague too",
    want: "a colleague hears of it",
    edits: [[fn("messaging_stored"), "     and t.requested_by = identity.session_user_id()\n", ""]],
    check: [DOORS, "a press whose answer was lost"],
  },
  {
    of: "E7",
    name: "a press is read from another brokerage",
    want: "it crosses to another brokerage",
    edits: [[fn("messaging_stored"), "t.company_id = app.current_company_id()", "true"]],
    check: [DOORS, "a press whose answer was lost"],
  },
  {
    of: "E7",
    name: "without a reason, the page does not look whether the unit went",
    want: "not told that the unit went",
    edits: [["src/modules/workspace/ui/use-asks.ts", ': stands === "gone" || stands === "owner-left";', ": false;"]],
    check: [DRAWER, "the door gives no reason, and the same is said"],
  },
  {
    of: "E7",
    name: "no reason is taken for a unit that went",
    want: "a reason was guessed",
    edits: [["src/modules/workspace/ui/use-asks.ts", ': stands === "gone" || stands === "owner-left";', ": true;"]],
    check: [DRAWER, "no reason, as for an owner who never wrote"],
  },
  {
    of: "E7",
    name: "a door that will not tell is taken for a unit that went",
    want: "told that the unit or its owner went",
    edits: [["src/modules/workspace/ui/use-asks.ts", ': "unknown"', ': "gone"']],
    check: [DRAWER, "the unit's own door may not be asked"],
  },
  {
    of: "E7",
    name: "a session that ended is only called a message that did not go",
    want: "not told to sign in again",
    edits: [["src/modules/workspace/ui/use-asks.ts", '? "signed-out"', '? "unknown"']],
    check: [DRAWER, "told to sign in again"],
  },
  {
    of: "E7",
    name: "a session that ended while the task was asked for forgets the question",
    want: "how the question ended was forgotten",
    edits: [["src/modules/workspace/ui/use-asks.ts", '    if (isLost(answer) || (!answer.ok && answer.why === "signed-out")) return;', "    if (isLost(answer)) return;"]],
    check: [DRAWER, "said once, after signing in again"],
  },
  {
    of: "E7",
    name: "an owner without a number is taken for one who left",
    want: "told that the unit or its owner went",
    edits: [["src/modules/workspace/ui/use-asks.ts", 'unit.rule === "not-owner"', "unit.rule"]],
    check: [DRAWER, "finds no number of that owner any more"],
  },
  {
    of: "E7",
    name: "the unit is asked for without the owner of the question",
    want: "asked about another owner",
    edits: [["src/modules/workspace/ui/use-asks.ts", "?owner=${contactId}", ""]],
    check: [DRAWER, "asked about B, and said of the owner"],
  },
  {
    of: "E7",
    name: "the row is marked at the press",
    want: "marked as sent before the outcome",
    edits: [
      [`${ASK}/use-ask.ts`, THE_CALL, `    onSent({ kind: "waiting", at: new Date().toISOString() }, placed);\n${THE_CALL}`],
    ],
    check: [DRAWER, "refused by the channel"],
  },
  {
    of: "E7",
    name: "a question about a removed unit reads as a plain message",
    want: "a question about a removed unit reads as a plain message",
    edits: [[`${MESSAGING}/conversation-store.ts`, "if (!unit) return { ...view, ask: { gone: true } };", "if (!unit) return view;"]],
    check: [DOORS, "the unit was removed from the inventory since"],
  },
  {
    of: "E10",
    name: "a question about a removed unit keeps its button",
    want: "a question about a removed unit can be sent again",
    edits: [[`${INBOX}/entry.tsx`, '"gone" in entry.ask ? (', '"gone" in ({} as object) ? (']],
    check: [NEXT, "the unit is in the inventory no more"],
  },
  {
    of: "E7",
    name: "one question to an owner stops the undo of a whole import",
    want: "the undo failed as a whole",
    edits: [["src/modules/listings/create.ts", "                    and k.confrelid = 'public.listings'::regclass) then raise; end if;\n  end;\n  for", "                    and k.confrelid = 'public.listings'::regclass) or true then raise; end if;\n  end;\n  for"]],
    check: [DOORS, "the units asked about stay and are named"],
  },
  {
    of: "E7",
    name: "the undo passes over a refusal that is not about a unit",
    want: "a refusal not about a unit was passed over",
    edits: [["src/modules/listings/create.ts", "                      and k.confrelid = 'public.listings'::regclass) then raise; end if;\n    end;", "                      and k.confrelid = 'public.listings'::regclass) and false then raise; end if;\n    end;"], ["src/modules/listings/create.ts", "                    and k.confrelid = 'public.listings'::regclass) then raise; end if;\n  end;\n  for", "                    and k.confrelid = 'public.listings'::regclass) and false then raise; end if;\n  end;\n  for"]],
    check: [DOORS, "a refusal behind a unit"],
  },
  {
    of: "E7",
    name: "one by one, the undo takes a unit whose owner was called",
    want: "a call is lost with its unit",
    edits: [["src/modules/listings/create.ts", "l.version = 1\n        and not exists (select from owner_calls o where o.listing_id = l.id);", "l.version = 1;"]],
    check: [DOORS, "a unit whose owner was only called"],
  },
  {
    of: "E7",
    name: "the undo takes the units of another import",
    want: "units of another import are gone",
    edits: [["src/modules/listings/create.ts", "from listings l where l.import_run_id = $1 and l.version = 1`", "from listings l where $1::uuid is not null and l.import_run_id is not null and l.version = 1`"]],
    check: [DOORS, "another import that nobody touched"],
  },
  {
    of: "E7",
    name: "pressing again after a lost answer is another message",
    want: "second send for one press",
    edits: [[`${INBOX}/drafts.tsx`, "const before = presses.get(text);", "const before = presses.get(text) && undefined;"]],
    check: [DRAWER, "an answer that was lost: the row says nobody knows"],
  },
  {
    of: "E7",
    name: "a session that ended is called a refusal, though an answer was lost before",
    want: "a loss was called a refusal",
    edits: [[`${INBOX}/press.ts`, "const lost = press.again || nobodyKnows(answer);", "const lost = nobodyKnows(answer);"]],
    check: [DRAWER, "an answer that was lost, then the session ends"],
  },
  {
    of: "E8",
    name: "somebody of the other brokerage counts among those who stand at an owner",
    want: "somebody of B casts doubt here",
    edits: [[fn("messaging_unsure"), "j.company_id = v_talk.company_id and j.contact_id = v_here", "j.contact_id = v_here"]],
    check: [db("giao-guong"), "casts no doubt on whoever stands here"],
  },
  {
    of: "E8",
    name: "whoever stands at any owner counts among those who stand at this one",
    want: "nobody else stands at this owner",
    edits: [[fn("messaging_unsure"), "j.company_id = v_talk.company_id and j.contact_id = v_here", "j.company_id = v_talk.company_id"]],
    check: [db("giao-guong"), "casts no doubt on whoever stands here"],
  },
  {
    of: "E8",
    name: "whoever reads the conversation asks about its unit",
    want: "reader can send from today: TL",
    edits: [
      [fn("messaging_ask_refusal"), "and l.removed_at is null and l.list_agent_user_id = p_user", "and l.removed_at is null"],
      [STORE, "  if (!hasToday(await rolesOf(client))) return \"not-found\";\n  const state = await readInboxState(client);\n  const talk =", "  const state = await readInboxState(client);\n  const talk ="],
    ],
    check: [LOCK, "whoever reads the conversation reads the question"],
  },
  {
    of: "E8",
    name: "the unit of a message is read by a rule of its own",
    want: "TL: expected [] to deeply equal",
    edits: [
      [
        LAST,
        null,
        "create policy pha_rieng on conversation_entries as restrictive for select using (listing_id is null\n  or listing_id in (select l.id from listings l where l.list_agent_user_id::text = current_setting('app.user_id', true)));",
      ],
    ],
    check: [COLUMN, "whoever reads the message reads its unit"],
  },
  {
    of: "E8",
    name: "the brokerage is not compared",
    want: "unit of another company",
    edits: [
      [
        `policy conversation_entries_read ${ENTRIES}`,
        "create policy conversation_entries_read on conversation_entries for select using (company_id = app.current_company_id());",
        "create policy conversation_entries_read on conversation_entries for select using (true);",
      ],
      [
        `policy conversation_entries_read_by_permission ${ENTRIES}`,
        "  using (conversation_id in (select c.id from conversations c)\n         and (arrived_at > now() - interval '30 days'",
        "  using (company_id is distinct from app.current_company_id() or conversation_id in (select c.id from conversations c)\n         and (arrived_at > now() - interval '30 days'",
      ],
    ],
    check: [COLUMN, "whoever reads the message reads its unit"],
  },
  {
    of: "E9",
    name: "what failed is written down whole",
    want: "src/modules/messaging/inbox-http.ts logs the message",
    edits: [[`${MESSAGING}/inbox-http.ts`, "call failed:`, errorCode(err));", "call failed:`, errorCode(err), err);"]],
    check: ["tests/nhan-chu-nha-nhat-ky.test.ts", "a failure leaves its code in the log"],
  },
  {
    of: "E9",
    name: "Today is told the numbers",
    want: "full phone in the page",
    edits: [
      [STORE, "  return {\n    owners,\n    contactId,\n", "  return {\n    owners,\n    phones: await readContactPhones(client, contactId),\n    contactId,\n"],
      [STORE, "import { readContactBriefs }", "import { readContactBriefs, readContactPhones }"],
    ],
    check: [LOCK, "no door of Today gives a whole number"],
  },
  {
    of: "E10",
    name: "the inbox has a rule of its own for the next task",
    want: "a next task for a unit that is not on Today: CU-",
    edits: [
      [
        STORE,
        '    ...queue.items.map(({ listing }) => ({ id: listing.id, task: "price" as const })),\n',
        '    ...[...units.keys()].map((id) => ({ id, task: "price" as const })),\n',
      ],
    ],
    check: [DOORS, "are the units of Today one by one"],
  },
  {
    of: "E10",
    name: "a conversation is found by the name of its owner",
    want: "the conversation of a namesake",
    edits: [
      [
        `${MESSAGING}/relation-store.ts`,
        "from conversations where contact_id = any (${whose})) v",
        "from (select a.id as contact_id, v.id, v.last_entry_at, v.account, v.claimed_phone, v.phone_changed_at, v.left_merge_at from contacts a join contacts b on b.full_name = a.full_name join conversations v on v.contact_id = b.id) n where contact_id = any (${whose})) v",
      ],
    ],
    check: [LOCK, "a record opens the conversation of its own owner"],
  },
  {
    of: "E10",
    name: "a page reads the conversation of each owner on its own",
    want: "a statement more for every owner",
    edits: [
      [
        `${MESSAGING}/relation-store.ts`,
        "Object.fromEntries(\n      owners.flatMap(({ contact_id, talk }) => (talk ? [[contact_id, talk]] : [])),\n    )",
        "await owners.reduce<Promise<Record<string, string>>>(async (all, row) => ({ ...(await all), ...(await readTalksOf(client, [row.contact_id])) }), Promise.resolve({}))",
      ],
    ],
    check: ["tests/db/ket-ban-api.db.test.ts", "sixty owners are one statement"],
  },
  {
    of: "E10",
    name: "whoever reads a conversation is told its next task",
    want: "next task shown to a non-holder",
    edits: [
      [STORE, "  if (!hasToday(await rolesOf(client))) return { tasks: {}, keeps: false };\n", ""],
      ["src/modules/listings/kept-units.ts", "readOwned(client, \"l.list_agent_user_id::text = current_setting('app.user_id', true)\")", 'readOwned(client, "true")'],
      [
        STORE,
        '    ...queue.items.map(({ listing }) => ({ id: listing.id, task: "price" as const })),\n',
        '    ...[...units.keys()].map((id) => ({ id, task: "price" as const })),\n',
      ],
    ],
    check: [LOCK, "whoever reads the conversation reads the question"],
  },
  {
    of: "E10",
    name: "whoever has a Today is given the filter, with or without a unit",
    want: "a filter with nothing in it",
    edits: [[STORE, "keeps: units.size > 0", "keeps: true"]],
    check: [LOCK, "whoever reads the conversation reads the question"],
  },
  {
    of: "E10",
    name: "the filter of a reader who keeps nothing",
    want: "a filter with nothing in it",
    edits: [[`${MESSAGING}/ui/inbox/next-task.tsx`, "return mine && keeps ?", "return mine ?"]],
    check: [NEXT, "a list agent who keeps no unit"],
  },
  {
    of: "E11",
    name: "the row does not get the focus back",
    want: "focus lost",
    edits: [[TODAY, "returnFocus={() => afterMessage(messaged.listing.id)}", "returnFocus={() => false}"]],
    check: [DRAWER, TWO_PRESSES],
  },
  {
    of: "E11",
    name: "a connection lost yesterday shows its hour alone",
    want: "the hour or the day of the loss",
    edits: [
      [
        `${MESSAGING}/ui/copy.ts`,
        "  return formatDate(at) === formatDate(now) ? formatTime(at) : withDay(at);",
        "  return now ? formatTime(at) : withDay(at);",
      ],
    ],
    check: [SAMPLE, "since when the connection is lost, read at 00:10", "1440"],
  },
  {
    of: "E11",
    name: "a label is written by hand",
    want: `${MESSAGING}/ui/open-inbox.tsx`,
    edits: [[`${MESSAGING}/ui/open-inbox.tsx`, "`Mở ${LABELS.Inbox.pref}`", '"Mở Hộp thư"']],
    check: ["tests/language.test.ts", "does not hard-code labels"],
  },
  {
    of: "E11",
    name: "the row's own button is as small as on a wide screen",
    want: "Today: under 44 px",
    edits: [
      [
        TODAY,
        "      <TouchTarget spill>\n        <Button\n          variant=\"outline\"\n          size=\"sm\"\n          aria-label={`${text} · ${name}`}",
        "      <span>\n        <Button\n          variant=\"outline\"\n          size=\"sm\"\n          aria-label={`${text} · ${name}`}",
      ],
      [TODAY, "          {text}\n        </Button>\n      </TouchTarget>", "          {text}\n        </Button>\n      </span>"],
    ],
    check: [SAMPLE, "Today and its drawer, light", "360"],
  },
  {
    of: "E11",
    name: "the room for a finger takes its place in the row",
    want: "Today: a finger's room makes a row taller",
    edits: [[TODAY, "      <TouchTarget spill>\n        <Button\n          variant=\"outline\"\n          size=\"sm\"\n          aria-label={`${text} · ${name}`}", "      <TouchTarget phoneOnly>\n        <Button\n          variant=\"outline\"\n          size=\"sm\"\n          aria-label={`${text} · ${name}`}"]],
    check: [SAMPLE, "Today and its drawer, light", "360"],
  },
  {
    of: "E11",
    name: "a finger has 36 px around a row's button",
    want: "Today: under 44 px",
    edits: [["src/components/candidate/touch-target.tsx", "before:h-11", "before:h-9"]],
    check: [SAMPLE, "Today and its drawer, light", "360"],
  },
  {
    of: "E10",
    name: "a record opens whoever wrote last, set aside or not",
    want: "the record opened on somebody set aside",
    edits: [[`${MESSAGING}/relation-store.ts`, '${byCertainty("l.unsure")}, ', ""]],
    check: [ASIDE, CORRECTED],
  },
  {
    of: "E10",
    name: "a record opens whoever wrote last, merged in on another account or not",
    want: "the record opened on the merged side",
    edits: [[`${MESSAGING}/relation-store.ts`, "exists (select from contacts m where m.merged_into = v.contact_id)", "false"]],
    check: [ASIDE, "merged after the brokerage changed its account"],
  },
  {
    of: "E10",
    name: "a record opens whoever wrote last, a wrong number or not",
    want: "the record opened on a wrong number",
    edits: [[`${MESSAGING}/relation-store.ts`, "v.crowded or v.turned", "v.crowded"]],
    check: [ASIDE, "the wrong number on one account"],
  },
  {
    of: "E10",
    name: "a record asks no lock where two people stand on one account",
    want: "a record opens another conversation than its rule says",
    edits: [[`${MESSAGING}/relation-store.ts`, "v.crowded or v.turned", "v.turned"]],
    check: [HIDDEN, "a record opens the one who is certain"],
  },
  {
    of: "E10",
    name: "the way to the inbox drops what is typed around it",
    want: "left the record unasked",
    edits: [[`${MESSAGING}/ui/open-inbox.tsx`, "ask(() => router.push(href), typed ? TYPED : undefined);", "router.push(href);"]],
    check: [OPEN_INBOX, "another part of the same record"],
  },
  {
    of: "E10",
    name: "the question on the way to the inbox takes the press that brought it up",
    want: "a double press dropped the words",
    edits: [[`${MESSAGING}/ui/open-inbox.tsx`, ", settle: true };", " };"]],
    check: [OPEN_INBOX, "a double press on the way there drops nothing"],
  },
  {
    of: "E10",
    name: "the record is not told of an owner being written",
    want: "left the record unasked",
    edits: [["src/modules/contacts/ui/owner-part.tsx", "    ...(typed && { typed }),\n", ""]],
    check: [OPEN_INBOX, "a new owner being written"],
  },
  {
    of: "E11",
    name: "the way to the inbox loses the edge of its button",
    want: "a button without its edge",
    edits: [[`${MESSAGING}/ui/open-inbox.tsx`, 'cn(buttonVariants({ variant: "outline", size: "sm" }))', 'buttonVariants({ variant: "outline", size: "sm" })']],
    check: [SAMPLE, "the inbox and the records, light", "1440"],
  },
  {
    of: "E11",
    name: "the drawer grows past the top of a low screen",
    want: "out of reach on a low screen",
    edits: [[`${MESSAGING}/ui/ask/ask-panel.tsx`, " overflow-y-auto pb-1 max-md:max-h-(--ask-room)", ""]],
    check: [SAMPLE, "the drawer on a low screen", "360"],
  },
  {
    of: "E11",
    name: "the strip of two owners is squeezed out on a low screen",
    want: "out of reach on a low screen",
    edits: [[`${MESSAGING}/ui/ask/ask-panel.tsx`, "shrink-0 overflow-x-auto px-4", "overflow-x-auto px-4"]],
    check: [SAMPLE, "the drawer on a low screen", "360"],
  },
  {
    of: "E11",
    name: "the room for a finger reaches into the next row",
    want: "Today: one press, two buttons",
    edits: [["src/components/candidate/touch-target.tsx", "before:h-11", "before:h-56"]],
    check: [SAMPLE, "Today and its drawer, light", "360"],
  },
  {
    of: "E11",
    name: "a long answer on a row runs on past the screen",
    want: "Today: a line runs off",
    edits: [["src/modules/workspace/ui/today-row.tsx", "className={`min-w-0 basis-full truncate text-xs md:max-w-72 ${", "className={`shrink-0 whitespace-nowrap text-xs ${"]],
    check: [SAMPLE, "long names, long messages and an address without a space", "360"],
  },
  {
    of: "E11",
    name: "a long answer runs off on a tablet held upright",
    want: "a line runs off",
    edits: [["src/modules/workspace/ui/today-row.tsx", " md:max-w-72", ""]],
    check: [SAMPLE, "a long answer on a tablet held upright", "1024"],
  },
  {
    of: "E11",
    name: "a line that is cut short cannot be read whole",
    want: "a line cut short cannot be read whole",
    edits: [["src/modules/workspace/ui/today-row.tsx", "title={strong ? `${strong} · ${text}` : text}", 'title={strong ?? ""}']],
    check: [SAMPLE, "long names, long messages and an address without a space", "360"],
  },
  {
    of: "E11",
    name: "the drawer says nothing while it reads",
    want: "nothing says that it is being read",
    edits: [["src/modules/messaging/ui/ask/ask-body.tsx", "if (problem === null) return <PaneWaiting rows={2} />;", "if (problem === null) return null;"]],
    check: [DRAWER, "while it is being read: a frame in the place of the messages"],
  },
  {
    of: "E11",
    name: "the units beside a conversation name no next task",
    want: "next-task-beside: ",
    edits: [[`${INBOX}/units.tsx`, "{tasks?.has(unit.listingId) ? (", '{tasks?.has("") ? (']],
    check: [SAMPLE, "the inbox and the records, light", "1440"],
  },
  {
    of: "E11",
    name: "the units beside a conversation have a next task without a name",
    want: "next-task-beside: ",
    edits: [[`${INBOX}/units.tsx`, "{NEXT_TASK[tasks.get(unit.listingId)!]}", '{""}']],
    check: [SAMPLE, "the inbox and the records, light", "1440"],
  },
  {
    of: "E11",
    name: "whoever keeps no unit is given the filter",
    want: "no-unit still shows Lọc",
    edits: [[`${INBOX}/next-task.tsx`, "return mine && keeps ?", "return mine ?"]],
    check: [SAMPLE, "the inbox and the records, light", "1440"],
  },
  {
    of: "E11",
    name: "the filter goes with the last task",
    want: "no-task: Lọc",
    edits: [[`${INBOX}/next-task.tsx`, "return mine && keeps ?", "return mine && keeps && (of === null || Object.keys(of).length > 0) ?"]],
    check: [SAMPLE, "the inbox and the records, light", "1440"],
  },
  {
    of: "E11",
    name: "the button back to the last words is as small as on a wide screen",
    want: "reading-back: under 44 px",
    edits: [[`${ASK}/ask-body.tsx`, ' max-md:[&_[data-slot=message-scroller-button]]:size-11', ""]],
    check: [SAMPLE, "Today and its drawer, light", "360"],
  },
  {
    of: "E11",
    name: "a filter that finds nothing opens a record nobody named",
    want: "ST-inventory-no-results",
    edits: [
      [
        "src/components/candidate/record-panel.tsx",
        "  return new URLSearchParams(search).get(param);",
        '  const asked = new URLSearchParams(search);\n  return asked.get(param) ?? (asked.has("q") ? "4d415500-0001-4000-8000-000000000015" : null);',
      ],
    ],
    check: [SAMPLE, "a record that is not open has no way to the inbox", "1440"],
  },
  {
    of: "E11",
    name: "a filter that finds nothing shuts the record its address names",
    want: "the record its address names has no way",
    edits: [
      [
        "src/components/candidate/record-panel.tsx",
        "  return new URLSearchParams(search).get(param);",
        '  const asked = new URLSearchParams(search);\n  return asked.has("q") ? null : asked.get(param);',
      ],
    ],
    check: [SAMPLE, "a record that is not open has no way to the inbox", "1440"],
  },
  {
    of: "E11",
    name: "a unit that went is told as an owner who changed",
    want: "whoever pressed is not told that the unit went",
    edits: [
      [
        "src/modules/workspace/ui/use-asks.ts",
        'return kept ? "ownerChanged" : "moved";',
        'return "ownerChanged";',
      ],
    ],
    check: [SAMPLE, "held back because the unit had gone to somebody else", "1440"],
  },
];
