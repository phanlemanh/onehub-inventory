#!/usr/bin/env node
// Break runs of so-co-zalo-va-ket-ban: `node pha.mjs E1` … `E12`, or `node pha.mjs vua` to only say whether every break
// still fits its one place. Each break changes one place of the product in a copy of the tree (cay.mjs) and runs the test
// that guards it. Exit 0 only when every break turned its test red with the pinned message. The lightest test that sees the
// break is the one that runs: a unit, then the database, then the browser. Lane Postgres: DB_LANE, DB_PORT. A break of a
// function or a policy of the database is made in the last migration that defines it (cay.mjs, `broken`).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";

import { broken, copyOf, drop, edit, ROOT, sh } from "./cay.mjs";
import { assertionsWith, fellOver, misread } from "./sap.ts";

const BASE = "db/migrations/072_hop_thu_zalo.sql";
const SQL = "db/migrations/073_quan_he_zalo.sql";
const READER = "db/migrations/073_tinh_chu_nha_mot_lan.sql";
const M = "src/modules/messaging";
const P = `${M}/ui/person`;
const STORE = `${P}/use-people.ts`;
const BLOCK = `${P}/person.tsx`;
const PAGE = `${P}/people.tsx`;
const READS = `${M}/relation-store.ts`;
const GRID = "src/components/candidate/data-region.tsx";
const HTTP = `${M}/people-http.ts`;
const TALKS = `${M}/conversation-store.ts`;
const OWNER = "src/modules/contacts/ui/owner-part.tsx";
const ADAPTER = "services/zalo/src/adapter.ts";

const unit = (file, name) => ["vitest", "run", "--coverage.enabled=false", file, "-t", name];
const db = (file, name) => [
  ...["vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${file}.db.test.ts`, "-t", name],
];
const sample = (name) => [
  ...["playwright", "test", "tests/e2e/ket-ban.spec.ts", "--project=1440", "--grep", name],
];
const onPhone = (name) =>
  sample(name).map((word) => (word === "--project=1440" ? "--project=360" : word));
const signedIn = (file, name) => [
  ...["playwright", "test", "-c", "playwright.db.config.ts", `tests/e2e-db/ket-ban-${file}.spec.ts`],
  ...["--project=1440", "--grep", name],
];
const people = (name) => unit(`${P}/use-people.test.tsx`, name);
const block = (name) => unit(`${P}/person.test.tsx`, name);
const [OWN, SECOND] = ["own", "second"].map((lock) => `src/components/candidate/${lock}-press.ts`);
const PANE = `${M}/ui/inbox/conversation-pane.tsx`;
const own = (name) => unit(OWN.replace(".ts", ".test.tsx"), name);
const second = (name) => unit(SECOND.replace(".ts", ".test.tsx"), name);
const screen = (name) => unit(`${M}/ui/inbox/inbox-screen.test.tsx`, name);
const inbox = (name) => db("ket-ban-hop-thu", name);
const reads = (name) => db("ket-ban-api", name);
const moves = (name) => db("ket-ban-chuyen-cuoc", name);
const rules = (name) => db("ket-ban", name);
const walks = unit("tests/truoc-sau.test.tsx", "«Trước», «Sau» when the open row");

const MOVES = "       or (p_moves and app.messaging_contact_removed(v.company_id, v.contact_id))\n";
const STILL_AN_OWNER = `
                    and not exists (select from public.listing_owners o
                                      join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                                     where o.contact_id = c.id and o.company_id = c.company_id
                                       and o.removed_at is null and l.removed_at is null)`;
const PULLED = ["conversation pulled from its holder"];
const STUCK = ["stuck behind a removed contact"];
const WRITING = ["receiver changed while writing"];
const WRITES = "another person is read behind the same owner";

/** `[eval, name, want, [file, what stands there, what stands there instead], the test]`. */
const BREAKS = [
  [
    "E3",
    "the inbox opens whoever comes first, not the person it speaks of",
    ["another person opens than the one spoken of"],
    [TALKS, "(named(relation?.conversationId) ?? talks[0])", "talks[0]"],
    inbox("an owner with two silent people"),
  ],
  [
    "E5",
    "an owner who has written is offered an invitation",
    ["asked to invite who has written"],
    [TALKS, "talks.filter((t) => t.lastAt).map", "talks.filter(() => false).map"],
    inbox("an owner who has written keeps"),
  ],
  [
    "E1",
    "a lookup goes out as soon as the number is whole",
    ["looked up without a press"],
    [
      BLOCK,
      "  if (!here) return null;\n  const [, { offer, relations, typed: all }] = here;",
      "  useEffect(() => {\n    if (digits) void people?.lookNumber(listingId, digits);\n  }, [people, listingId, digits]);\n  if (!here) return null;\n  const [, { offer, relations, typed: all }] = here;",
    ],
    unit(`${P}/people.test.tsx`, "found while typing, saved, then invited"),
  ],
  [
    "E1",
    "a lookup leaves the mark of a number that was shown",
    ["reveal mark written"],
    [
      HTTP,
      '    if (!phone) return "forbidden";\n',
      '    if (!phone) return "forbidden";\n    await client.query("insert into contact_phone_reveals (contact_id) values ($1)", [body.contactId]);\n',
    ],
    unit(`${M}/people-http.test.ts`, "a contact: its first number"),
  ],
  [
    "E1",
    "a lookup shows the whole number beside its answer",
    ["a whole number shown"],
    [
      OWNER,
      "if (slots) actions.push(...slots.actionsOf(person));",
      "if (slots) actions.push(...slots.actionsOf(person).map((a) => ({ ...a, onSelect: () => (onReveal(), a.onSelect?.()) }) as RecordAction));",
    ],
    signedIn("tim", "the three ways where the number is already written"),
  ],
  [
    "E1",
    "what is being looked up is forgotten when the owner is saved",
    ["result lost on save"],
    [STORE, "    else this.savedAs.set(typed, contactId);\n", ""],
    people("saved while looking"),
  ],
  [
    "E1",
    "the block stands before the owner's line",
    ["block not under the number"],
    [
      OWNER,
      '      <div className={row}>{line}</div>\n      <div className="pb-2 empty:hidden has-[>.hidden]:hidden">{slots.under(person)}</div>',
      '      <div className="pb-2 empty:hidden has-[>.hidden]:hidden">{slots.under(person)}</div>\n      <div className={row}>{line}</div>',
    ],
    unit("src/modules/contacts/ui/person-slots.test.tsx", "under each owner's line"),
  ],
  [
    "E2",
    "an answer lands under whatever number is in the field",
    ["stale result shown"],
    [
      STORE,
      "    else if (this.state.typed[listingId] === typed) {",
      "    else {",
    ],
    people("an answer for the old number never shows"),
  ],
  [
    "E2",
    "a block that is drawn again forgets the lookup on its way",
    ["a press was swallowed"],
    [
      STORE,
      "      setTimeout(() => this.unseen(listingId));",
      "      this.type(listingId, null);",
    ],
    people("drawn again"),
  ],
  [
    "E2",
    "a block that came back is still counted as away",
    ["cleared under the reader's eyes"],
    [
      STORE,
      "    this.away.delete(listingId);\n    this.fields",
      "    this.fields",
    ],
    people("away for a moment"),
  ],
  [
    "E2",
    "a name that went leaves no way to see it again",
    ["no way to see the name again"],
    [
      "src/modules/messaging/ui/person/person.tsx",
      "const canLook = !typed?.looking && (!found || unnamed) && !missed;",
      "const canLook = !typed?.looking && !found && !missed;",
    ],
    unit("src/modules/messaging/ui/person/person.test.tsx", "drawn again"),
  ],
  [
    "E2",
    "a lookup that failed while its block was away is never told",
    ["a failed press was never told"],
    [
      STORE,
      "      ...(said && { said, ...(end.said",
      "      ...(seen && said && { said, ...(end.said",
    ],
    people("is said when the block is drawn again"),
  ],
  [
    "E2",
    "the day has no end of lookups",
    ["101st lookup placed"],
    [SQL, "else 100 end $f$", "else 100000 end $f$"],
    rules("the 21st of the day is refused"),
  ],
  [
    "E2",
    "the screen gives up before the task can end",
    ["screen gave up before the task"],
    [`${M}/ui/inbox/press.ts`, "const TASK_TRIES = 90;", "const TASK_TRIES = 30;"],
    people("a task that ends after its full minute"),
  ],
  [
    "E2",
    "a lookup that is held back only goes from the «…»",
    ["no reason in the row's «…»"],
    [
      `${M}/ui/person/people.tsx`,
      "      theirs(person)\n        ? [",
      "      !locked && theirs(person)\n        ? [",
    ],
    unit(`${P}/people.test.tsx`, "the day's lookups are spent: the row's"),
  ],
  [
    "E2",
    "whatever went wrong is told as a silence of the chat app",
    ["a known reason called a silence"],
    [
      `${P}/copy.ts`,
      '  why === "unclear"\n    ? lookupSentence("unclear")!',
      '  why !== "not-found"\n    ? lookupSentence("unclear")!',
    ],
    block("a lookup that ended with offline was answered"),
  ],
  [
    "E2",
    "an answer that could not be kept is told as a silence of the chat app",
    ["an answer called a silence"],
    [HTTP, '...(!task.why && { why: "unclear" })', 'why: "unclear"'],
    unit(`${M}/people-http.test.ts`, "answered, and the answer could not be kept"),
  ],
  [
    "E3",
    "a repeated call of one press has an id of its own",
    ["two invitations"],
    [STORE, "        requestId: press.id,\n", "        requestId: crypto.randomUUID(),\n"],
    people("nobody knows, and the same id again"),
  ],
  [
    "E3",
    "the two words of Zalo are read the wrong way round",
    ['+   "relation": "asked",'],
    ["services/zalo/src/adapter.ts", 'if (isRequested === 1) return "asked";', 'if (isRequesting === 1) return "asked";'],
    unit("services/zalo/test/zalo-adapter.test.ts", "gives the card with the friendship"),
  ],
  [
    "E3",
    "the inbox looks up without asking about the friendship",
    ["whether they are friends is not known without a card"],
    ["services/zalo/src/zalo-adapter.ts", "if (!card) return { found: true, user, relation };", 'if (!card) return { found: true, user, relation: "unknown" };'],
    unit("services/zalo/test/zalo-adapter.test.ts", "gives the friendship and no name"),
  ],
  [
    "E3",
    "what the inbox was told of the friendship is not written down",
    ["a friend is offered an invitation"],
    [
      SQL,
      "    if v_talk is null then\n      return;\n    end if;\n    insert into public.messaging_relations as r (company_id, conversation_id, relation",
      "    if v_talk is null or not v_task.card then\n      return;\n    end if;\n    insert into public.messaging_relations as r (company_id, conversation_id, relation",
    ],
    db("ket-ban-hop-thu", "looked up from the inbox"),
  ],
  [
    "E4",
    "a friend is forgotten when Zalo does not say",
    ["a friend is forgotten when Zalo does not say"],
    [SQL, "case when excluded.relation = 'unknown' and coalesce(", "case when false and coalesce("],
    db("ket-ban", "still a friend"),
  ],
  [
    "E4",
    "what an invitation said of a friend is forgotten",
    ["a friend is forgotten when Zalo does not say"],
    [
      SQL,
      "where t.id = r.invite_task and (r.found_at is null or t.ended_at > r.found_at)),",
      "where false),",
    ],
    db("ket-ban", "a friend by the answer to an invitation"),
  ],
  [
    "E4",
    "whatever was known stays when Zalo does not say",
    ["holds an owner for ever"],
    [
      SQL,
      "                          then 'friend' else excluded.relation end,",
      "                          then 'friend' when excluded.relation = 'unknown' then r.relation else excluded.relation end,",
    ],
    db("ket-ban", "then Zalo does not say: not known any more"),
  ],
  [
    "E3",
    "a friendship Zalo never tells is waited for without an end",
    ["a person who was found is lost because Zalo was slow about the friendship"],
    ["services/zalo/src/zalo-adapter.ts", 'setTimeout(() => late.resolve("late"), wait)', "setTimeout(() => {}, wait)"],
    unit("services/zalo/test/zalo-adapter.test.ts", "never told: found all the same"),
  ],
  [
    "E3",
    "the friendship is waited for as long after a slow lookup as after a quick one",
    ["a person who was found is lost because Zalo was slow about the friendship"],
    ["services/zalo/src/zalo-adapter.ts", "left < FRIENDSHIP_MS ? left : FRIENDSHIP_MS", "FRIENDSHIP_MS"],
    unit("services/zalo/test/zalo-adapter.test.ts", "leaves only the rest"),
  ],
  [
    "E3",
    "the inbox asks for a name of the chat app",
    ["asked for a name of the chat app"],
    [`${M}/conversation-store.ts`, "    card: false,\n", "    card: true,\n"],
    unit(`${M}/inbox-http.test.ts`, "asks for no name and no picture"),
  ],
  [
    "E3",
    "the row of the list has no button while a greeting is written",
    ["no way back to the words being written"],
    [BLOCK, "box || writing?.sending ? null", "writing ? null"],
    block("a greeting begun and left"),
  ],
  [
    "E3",
    "the row of the list begins the greeting anew",
    ["the words go to another person"],
    [BLOCK, "onInvite?.((begun || spoken).conversationId!)", "onInvite?.(spoken.conversationId!)"],
    block("a greeting begun and left"),
  ],
  [
    "E3",
    "the invitation goes to whoever is known now",
    ["sent to the other person"],
    [
      STORE,
      "    const { conversationId } = box;\n",
      "    const conversationId = this.state.relations?.[contactId]?.conversationId ?? box.conversationId;\n",
    ],
    people("stays with the person it was opened for"),
  ],
  [
    "E3",
    "the sentence over an open greeting follows the newest lookup",
    WRITING,
    [BLOCK, "const spoken = box?.view ?? view;", "const spoken = view;"],
    block(WRITES),
  ],
  [
    "E3",
    "the words of an open greeting follow the newest lookup",
    WRITING,
    [
      BLOCK,
      "          key={box.conversationId}\n          conversationId={box.conversationId}\n",
      "          key={view.conversationId}\n          conversationId={view.conversationId!}\n",
    ],
    block(WRITES),
  ],
  [
    "E3",
    "a list read again closes an open greeting",
    WRITING,
    [
      STORE,
      "relations: relations ?? null });\n    // A name,",
      "relations: relations ?? null, boxes: {} });\n    // A name,",
    ],
    block(WRITES),
  ],
  [
    "E3",
    "the server trims the greeting",
    ["greeting changed"],
    [HTTP, "    .transform(storable),", "    .transform((text) => storable(text.trim())),"],
    unit(`${M}/people-http.test.ts`, "an invitation: the greeting as it was written"),
  ],
  [
    "E3",
    "a page asks for whoever is signed in now",
    ["still there for another person"],
    [`${M}/ui/inbox/press.ts`, "answer.rule === ANOTHER_OWNER && !left", "answer.rule === ANOTHER_OWNER && left"],
    unit(`${M}/ui/person/tab-owner.test.tsx`, "answered for another session"),
  ],
  [
    "E3",
    "the box of the conversation stays beside the greeting's",
    ["two boxes to write in"],
    [`${M}/ui/inbox/conversation-pane.tsx`, "{greeting ? null : (", "{greeting && !view ? null : ("],
    unit(`${M}/ui/inbox/invite.test.tsx`, "its box is the box of the greeting"),
  ],
  [
    "E3",
    "the sentence of one person of an owner stands in the conversation of another",
    ["invited from another person's conversation"],
    [`${M}/ui/inbox/invite.tsx`, "    here: about && silent,\n", "    here: silent,\n"],
    unit(`${M}/ui/inbox/invite.test.tsx`, "never beside this one"),
  ],
  [
    "E3",
    "in the inbox what was known before hides what the last lookup came to",
    ["the last lookup is hidden"],
    [`${M}/ui/inbox/conversation-list.tsx`, "found && !talking && !told", "found && !talking"],
    unit(`${M}/ui/inbox/invite.test.tsx`, "the other number, it could not be read"),
  ],
  [
    "E3",
    "under a number, somebody tied to another contact is not spoken of",
    ["the last lookup is hidden"],
    [STORE, 'found?.attached && known === "person"', 'found?.attached && known === "never"'],
    unit(`${P}/person.test.tsx`, "one tied to another contact, while"),
  ],
  [
    "E3",
    "somebody tied to another contact takes the place of the owner's other person",
    ["what was known of the owner is lost"],
    [STORE, 'else if (before?.known !== "person") this', "else this"],
    people("that stays, beside why"),
  ],
  [
    "E3",
    "an invitation is forgotten when the owner is found again and the server is silent",
    ["to match object { says: 'asked', offers: null }"],
    [STORE, "{ ...viewOf(end.found), ...mark }", "viewOf(end.found)"],
    people("the invitation is not forgotten"),
  ],
  [
    "E3",
    "a greeting nobody changed is given back as the person's own words",
    ["what is left to copy"],
    [`${M}/ui/inbox/drafts.tsx`, "unsure || this.opened.get(key) !== text", "unsure || text !== \"\""],
    unit(`${M}/ui/inbox/invite.test.tsx`, "only one's own"),
  ],
  [
    "E3",
    "the press that opened the greeting sends it",
    ["sent by the press that opened the box"],
    [
      `${P}/greeting-box.tsx`,
      "sending || edited ? null : conversationId",
      "sending && edited ? conversationId : null",
    ],
    block("a double click sends nothing"),
  ],
  [
    "E3",
    "a second press that is held gets through",
    ["sent by the press that opened the box"],
    [
      OWN,
      "if (!early(since)) return;",
      "if (!early(performance.now() + 0 * since)) return;",
    ],
    block("a second press held, then let go sends nothing"),
  ],
  [
    "E3",
    "Enter still held writes a line into the greeting",
    ["expected true to be false"],
    [
      `${P}/greeting-box.tsx`,
      "if (!edited && !event.nativeEvent.isComposing && press.key(event))",
      "if (!edited && event.nativeEvent.isComposing && press.key(event))",
    ],
    block("Enter held on the button that opens it writes no line"),
  ],
  [
    "E3",
    "the press that opened a conversation sends the words left in it",
    ["sent by the press that opened the conversation"],
    [`${M}/ui/inbox/write-box.tsx`, '<span className="contents" {...own.guard}>', '<span className="contents">'],
    unit(`${M}/ui/inbox/write-box.test.tsx`, "does not send the words that were left there"),
  ],
  [
    "E3",
    "the press that opened a conversation sends an old message again",
    ["sent by the press that opened it"],
    [`${M}/ui/inbox/entry.tsx`, '<span className="contents" {...own}>', '<span className="contents">'],
    screen("the press that opened the conversation sends neither"),
  ],
  [
    "E3",
    "one message sent again takes the next one along",
    ["the second went by the press on the first"],
    [PANE, "    own.shown();\n    const end", "    const end"],
    screen("while the first is on its way"),
  ],
  [
    "E3",
    "a message that fails moves the button of another under the finger",
    ["a message went that was not the one pressed"],
    [PANE, '`${e.id} ${e.kind === "out" && e.delivery}`', "`${e.id}`"],
    screen("a message fails while a finger is down"),
  ],
  [
    "E3",
    "«Thôi» pressed twice drops what was written",
    ["dropped by the press that asked"],
    [`${P}/greeting-box.tsx`, "    settle: true,\n", ""],
    block("pressed twice does not drop what was written"),
  ],
  [
    "E3",
    "a press heard of late is taken for a new one",
    ["heard late, was taken for a new one"],
    [OWN, "=> press.timeStamp;", "=> performance.now();"],
    own("the page heard of late"),
  ],
  [
    "E3",
    "a question not drawn yet counts as read",
    ["pressed before, or just as, it was drawn"],
    [OWN, "at.current = Infinity;", "at.current = performance.now();"],
    own("takes long to be drawn"),
  ],
  [
    "E3",
    "a new question in the same place counts as read",
    ["the new question answered by a press on the old one"],
    [OWN, "[asked, words]);", "[Boolean(asked), words]);"],
    own("asks one thing, then another"),
  ],
  [
    "E3",
    "a button of a form sends though its press is held back",
    ["the browser sent the form by itself"],
    [OWN, "          e.preventDefault();\n        },", "        },"],
    own("a button that sends a form"),
  ],
  [
    "E3",
    "a space typed before holds back the press after reading",
    ["a press after reading is lost"],
    [OWN, 'if (e.key !== " ") down.current = null;\n          else if', "if"],
    own("with a space, then a screen reader"),
  ],
  [
    "E3",
    "the second press of a double one presses another button",
    ["the second press landed on another button"],
    [SECOND, "control !== last.on &&", "control === last.on &&"],
    second("button, then button"),
  ],
  [
    "E3",
    "the empty edge of a button is not the button",
    ["the second press landed on another button"],
    [SECOND, '?? edge?.querySelector("a, button") ?? null', "?? (edge && null)"],
    second("edge, then edge"),
  ],
  [
    "E3",
    "a first press that was held makes the second one new",
    ["to not be called at all"],
    [SECOND, 'if (was === "own" && last)', "if (was === null && last)"],
    second("the first was held"),
  ],
  [
    "E3",
    "a finger that scrolled holds back the next press",
    ["a press after scrolling is lost"],
    [SECOND, "void (last = down = null)", "void (down = null)"],
    second("went on to scroll"),
  ],
  [
    "E3",
    "what closes a dialog or a menu, still on its way out, is no first press",
    ["the second press landed on another button"],
    [SECOND, "on.matches(`${CONTROL}, ${BACKDROP}`)", "on.matches(CONTROL)"],
    second("what is behind a dialog, then button"),
  ],
  [
    "E3",
    "a notice that goes is no first press",
    ["the second press landed on another button"],
    [SECOND, "|| !on.isConnected", ""],
    second("a notice that goes, then button"),
  ],
  [
    "E3",
    "two presses are one where nothing is sent",
    ["a press where nothing is sent is lost"],
    [SECOND, "control.closest(SENDS_OUT) !== null", "SENDS_OUT !== null"],
    second("where nothing is sent to anybody"),
  ],
  [
    "E3",
    "the page hears a dropped press before the lock does",
    ["the page heard it before the lock"],
    [SECOND, "window.addEventListener(type, hear,", "document.addEventListener(type, hear,"],
    second("nothing on the way hears"),
  ],
  [
    "E3",
    "a button that comes back is pressed at once",
    ["sent by the press that was for what stood there"],
    [OWN, "if (here && away.current) button.comes();", ""],
    own("a button that was away comes back"),
  ],
  [
    "E3",
    "the connection comes back and «Gửi lời mời» takes the press on «Thôi»",
    ["sent by the press that was for «Thôi»"],
    [`${P}/greeting-box.tsx`, "sending || edited ? null : conversationId, !locked)", "sending || edited ? null : conversationId)"],
    block("the connection is lost while the greeting is written"),
  ],
  [
    "E3",
    "the connection comes back and «Gửi» takes a press made before",
    ["sent by the press made before it came back"],
    [`${M}/ui/inbox/write-box.tsx`, "pane : null, !blocked)", "pane : null)"],
    unit(`${M}/ui/inbox/write-box.test.tsx`, "nothing could be sent for a while"),
  ],
  [
    "E3",
    "a button that sends stands outside the mark",
    ["a button that sends has no mark around it"],
    [`${P}/greeting-box.tsx`, " data-sends-out", ""],
    unit("tests/gui-ra-ngoai-co-dau.test.ts", "every button that sends"),
  ],
  [
    "E3",
    "Enter sends",
    ["sent by Enter"],
    [
      `${P}/greeting-box.tsx`,
      '    if (event.key !== "Escape" ||',
      '    if (event.key === "Enter") return send();\n    if (event.key !== "Escape" ||',
    ],
    block("opens with the greeting and the cursor in it"),
  ],
  [
    "E4",
    "the database no longer holds a second invitation",
    ["two invitations"],
    [
      SQL,
      "    return 'asked';\n  end if;\n\n  if v_own.invited = 'went' then",
      "    null;\n  end if;\n\n  if v_own.invited = 'went' then",
    ],
    rules("two agents pressing for one owner at once"),
  ],
  [
    "E4",
    "the database no longer holds a second invitation, seen from two screens",
    ["two invitations"],
    [
      SQL,
      "    return 'asked';\n  end if;\n\n  if v_own.invited = 'went' then",
      "    null;\n  end if;\n\n  if v_own.invited = 'went' then",
    ],
    signedIn("cung-luc", "times 1 to 4 of twenty"),
  ],
  [
    "E4",
    "the person behind the old number stays",
    ["sent to the old number"],
    [
      SQL,
      "    update public.conversations v set phone_changed_at = now()\n",
      "    update public.conversations v set phone_changed_at = null\n",
    ],
    rules("a conversation whose number changed"),
  ],
  [
    "E4",
    "a merge leaves the conversation and its mark behind",
    ["mark lost in merge"],
    [
      SQL,
      "    update public.conversations v set contact_id = new.merged_into,\n",
      "    update public.conversations v set contact_id = null,\n",
    ],
    rules("after a merge the kept contact holds the later mark"),
  ],
  [
    "E4",
    "the row of a contact wins over the person brought by a merge",
    ["still asks to merge"],
    [
      READS,
      "s.locked, s.conversation_id is null,\n",
      "s.locked, s.conversation_id is not null,\n",
    ],
    reads("gop dung nhu man khuyen"),
  ],
  [
    "E5",
    "«nobody knows» is said as «it did not go»",
    ["unclear reported as not sent"],
    [STORE, '    return over(asked("unclear"));\n', '    return stay("waited");\n'],
    people("nobody says how it ended"),
  ],
  [
    "E5",
    "a number nobody explains is a refusal",
    ["unknown code reported as refused"],
    [ADAPTER, "  throw code === BLOCKED ? ", "  throw code !== null ? "],
    unit("services/zalo/test/zalo-adapter.test.ts", "which nobody explains"),
  ],
  [
    "E5",
    "a removed contact keeps the conversation",
    STUCK,
    [SQL, MOVES, ""],
    moves("D removed from the brokerage"),
  ],
  [
    "E5",
    "a removed unit still holds the conversation back",
    STUCK,
    [
      SQL,
      "and o.removed_at is null and l.removed_at is null));\n$f$;",
      "and o.removed_at is null));\n$f$;",
    ],
    moves("D's unit removed, then D"),
  ],
  [
    "E5",
    "it moves because the other contact does not have the number",
    PULLED,
    [
      SQL,
      MOVES,
      "       or (p_moves and not coalesce(app.contact_phones(v.contact_id) && app.contact_phones(p_contact), false))\n",
    ],
    moves("a contact that never had the number"),
  ],
  [
    "E5",
    "it moves because it is locked",
    PULLED,
    [SQL, MOVES, "       or (p_moves and v.phone_changed_at is not null)\n"],
    moves("D went from the first number to the second"),
  ],
  [
    "E5",
    "it moves though the removed contact still owns a unit",
    PULLED,
    [SQL, STILL_AN_OWNER, ""],
    moves("D removed while a unit still names it"),
  ],
  [
    "E5",
    "the conversation moves and its invitation does not",
    ["invitation lost in the move"],
    [
      SQL,
      "     and t.id = r.invite_task and t.contact_id is distinct from p_contact;",
      "     and t.id = r.invite_task and t.contact_id is distinct from p_contact and false;",
    ],
    moves("an invitation three days old goes along"),
  ],
  [
    "E5",
    "a lookup that finds nobody erases what was known",
    ["erased by a miss"],
    [
      SQL,
      "        on conflict (conversation_id) do update set looked_at",
      "        on conflict (conversation_id) do update set relation = null, found_at = null, looked_at",
    ],
    rules("finding nobody keeps what was known"),
  ],
  [
    "E5",
    "a person the inbox found counts as nobody looked",
    ["seen but no way on"],
    [READS, "  if (row.locked === null) return", "  if (row.locked === null || !row.relation) return"],
    reads("found by the inbox, before anybody asked"),
  ],
  [
    "E4",
    "the door says something else than that the number changed",
    ["sent to the old number"],
    [
      SQL,
      "elsif v_talk.phone_changed_at is not null then\n      return 'number-changed';",
      "elsif false then\n      return 'number-changed';",
    ],
    signedIn("da-moi", "the number changes: the mark goes"),
  ],
  [
    "E6",
    "the doors take a press while the session is over",
    ["taken while the account is away"],
    [
      HTTP,
      'if (state === "not-connected" || state === "expired") return { refused: state };',
      'if (state === "not-connected") return { refused: state };',
    ],
    signedIn("chua-noi", "expired: the mark and the column stay"),
  ],
  [
    "E6",
    "a brokerage that is not connected still has a column",
    ["zalo shown while not connected"],
    [READS, 'if (!inbox || inbox.channel.state === "not-connected") return null;', "if (!inbox) return null;"],
    reads("disconnected: nothing to read"),
  ],
  [
    "E7",
    "the one in charge of the contact stands for the one who keeps the unit",
    ["holder refused"],
    [
      BASE,
      "l.removed_at is null and l.list_agent_user_id = p_user));\n$f$;\n\ncreate function app.company_admin_names",
      "l.removed_at is null and exists (select from public.contacts c where c.id = p_contact and c.created_by = p_user)));\n$f$;\ngrant select (created_by) on public.contacts to quy_hang_identity;\n\ncreate function app.company_admin_names",
    ],
    rules("who keeps the unit, whoever is in charge"),
  ],
  [
    "E7",
    "any list agent stands for the one who keeps the unit",
    ["X: expected { Object (taskId) } to deeply equal { why: 'not-allowed' }"],
    [
      BASE,
      "l.removed_at is null and l.list_agent_user_id = p_user));\n$f$;\n\ncreate function app.company_admin_names",
      "l.removed_at is null));\n$f$;\n\ncreate function app.company_admin_names",
    ],
    rules("only who keeps a unit of that owner"),
  ],
  [
    "E7",
    "a team lead reads how an owner stands",
    ["manager reads zalo"],
    [
      READER,
      "  using ((select app.allowed('findOwnerOnZalo')) = 'own'\n",
      "  using ((select app.allowed('eraseContactPersonalData')) = 'company' or (select app.allowed('findOwnerOnZalo')) = 'own'\n",
    ],
    rules("the keeper alone reads it"),
  ],
  [
    "E7",
    "the name on the unit is enough, whatever the role",
    ["former agent reads zalo"],
    [
      READER,
      `  using ((select app.allowed('findOwnerOnZalo')) = 'own'
         and (contact_id = any (array(select app.my_owner_contacts()))
              or conversation_id = any (array(
                   select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts()))))));`,
      `  using (exists (select from listings l where l.list_agent_user_id = nullif(current_setting('app.user_id', true), '')::uuid));`,
    ],
    rules("a former list agent still named"),
  ],
  [
    "E7",
    "a lookup names a conversation of the account of before",
    ["named a conversation of before"],
    [HTTP, "zalo_user = $1 and account = $2 and", "zalo_user = $1 and $2::text is not null and"],
    reads("a lookup never names a conversation"),
  ],
  // What a page already holds, once its reader may no longer read it.
  [
    "E7",
    "the card of an owner who is not theirs any more is drawn all the same",
    ["a card after 403"],
    [
      STORE,
      "!this.out && !this.barred.has(contactId) && cardOf(found);",
      "!this.out && cardOf(found);",
    ],
    people("not theirs any more a moment later"),
  ],
  [
    "E7",
    "what this page works out stands in for a refusal",
    ["came back after 403"],
    [STORE, "    if (!this.barred.has(contactId)) this.know(contactId, view);", "    this.know(contactId, view);"],
    people("a broken server brings none back"),
  ],
  [
    "E7",
    "a lookup that is refused leaves what was known",
    ["still there after 403"],
    [STORE, "      if (end.barred) this.bar(contactId);\n      else if", "      if"],
    people("a lookup refused at"),
  ],
  [
    "E7",
    "the page of another company goes on with what it held",
    ["the greeting of the company before"],
    [PAGE, "<Page key={useDrafts().id} {...props} />", "<Page key={useDrafts() && 0} {...props} />"],
    block("nothing of the page before stays"),
  ],
  [
    "E8",
    "the service passes on what nobody asked for",
    ["more is told of the person than was asked for"],
    [
      "services/zalo/src/zalo-adapter.ts",
      "        ...(avatarUrl && { avatarUrl }),\n",
      "        ...(avatarUrl && { avatarUrl }),\n        ...{ cover: (person as { cover?: unknown }).cover },\n",
    ],
    unit("services/zalo/test/zalo-adapter.test.ts", "gives the card with the friendship"),
  ],
  [
    "E8",
    "names and pictures stay on the page of nobody",
    ["a name stays after 401"],
    [STORE, '    else if (answer.why === "signed-out") this.signedOut();\n', ""],
    people("signed out: no name and no picture"),
  ],
  [
    "E8",
    "the page of nobody goes on asking",
    ["asked on after 401"],
    [BLOCK, "      if (!over && !people.out)", "      if (!over)"],
    block("signed out: nothing is read any more"),
  ],
  // One company filter gone at a time. Not here, because another filter behind it still refuses: the conversation an
  // invitation names (messaging_place_task, messaging_refusal and messaging_still_allowed each end at the company).
  ...[
    [
      "a task is read from another company",
      "task read from another company",
      "where t.id = p_task and t.company_id = v_company;",
      "where t.id = p_task;",
    ],
    [
      "a lookup is tied to a contact of another company",
      "lookup tied to a contact of another company",
      "where t.id = p_task and t.company_id = v_company and t.requested_by = v_user",
      "where t.id = p_task and t.requested_by = v_user",
    ],
    [
      "names are read from another company",
      "names read from another company",
      "where m.company_id = v_company and m.user_id = any (p_users);",
      "where m.user_id = any (p_users);",
    ],
    [
      "the id of a press answers in another company",
      "press of another company answered",
      "where t.company_id = v_company and t.request_id = v_request;",
      "where t.request_id = v_request;",
    ],
    [
      "the relations have no company rule",
      "relation read from another company",
      "on messaging_relations for select using (company_id = app.current_company_id());",
      "on messaging_relations for select using (true);",
    ],
    [
      "one company fills the day of another",
      "one company fills another's day",
      "where t.company_id = p_company and t.kind = p_kind\n     and t.placed_at",
      "where t.kind = p_kind\n     and t.placed_at",
      BASE,
    ],
  ].map(([name, want, from, to, file = SQL]) => [
    "E7",
    name,
    [want],
    [file, from, to],
    rules("the same agent signed in to another company"),
  ]),
  [
    "E7",
    "an invitation holds back every brokerage that knows the person",
    ["the invitation of A holds B back"],
    [
      SQL,
      "        where v.company_id = p_talk.company_id and v.contact_id = p_talk.contact_id and v.account = p_talk.account\n",
      "        where v.zalo_user = p_talk.zalo_user\n",
    ],
    reads("A looked up and invited the owner both brokerages know"),
  ],
  [
    "E7",
    "an erasure names a contact of another company",
    ["erasure names a contact of another company"],
    [
      SQL,
      "where v.company_id = v_company and v.earlier_contact_ids && v_chain",
      "where v.earlier_contact_ids && v_chain",
    ],
    moves("another company sees nothing of it"),
  ],
  [
    "E8",
    "an erasure no longer names who holds the talk",
    ["the conversation moved to a contact nobody was told of"],
    [
      SQL,
      "v.earlier_contact_ids && v_chain\n",
      "v.earlier_contact_ids && v_chain and false\n",
    ],
    moves("moved twice: erasing the first names the last"),
  ],
  [
    "E8",
    "only the last contact it left is remembered",
    ["named somebody else than who holds the talk"],
    [
      SQL,
      "else array_append(array_remove(v.earlier_contact_ids, v.contact_id), v.contact_id) end",
      "else array[v.contact_id] end",
    ],
    moves("moved twice: erasing the first names the last"),
  ],
  [
    "E8",
    "who waits from another request joins the box that is open",
    ["expected 'Người này còn ở liên hệ"],
    [
      "src/modules/contacts/ui/erase-steps.ts",
      "!known.has(r.id) && !rest?.others?.includes(r.id)",
      "!known.has(r.id)",
    ],
    unit("src/modules/contacts/ui/erase-item.test.tsx", "one who waits from another request"),
  ],
  [
    "E8",
    "the tasks are not tidied",
    ["messaging_tasks still holds the words"],
    [
      BASE,
      "set found_name = null, found_avatar = null, greeting = null\n   where t.ended_at <= now() - interval '2 minutes'",
      "set found_name = null, found_avatar = null, greeting = null\n   where t.ended_at <= now() - interval '2 days'",
    ],
    db("ket-ban-doc-viec", "after that nobody reads them"),
  ],
  [
    "E8",
    "a name is read for as long as the row holds it",
    ["expired name readable"],
    [
      SQL,
      "    || case when v_task.ended_at > now() - interval '2 minutes'",
      "    || case when v_task.ended_at > now() - interval '2 days'",
    ],
    db("ket-ban-doc-viec", "after that nobody reads them"),
  ],
  [
    "E8",
    "it looks at what was there before it held the channel",
    ["the erasure looked before it held the channel"],
    [SQL, "create function app.messaging_nobody_left_behind() returns trigger\n  language plpgsql volatile", "create function app.messaging_nobody_left_behind() returns trigger\n  language plpgsql stable"],
    db("ket-ban-nhac-xoa", "waits for the channel"),
  ],
  [
    "E8",
    "a holder that is being erased too counts as left behind",
    ["can never be erased"],
    [SQL, " and h.erased_at is null\n          and not exists (", " \n          and not exists ("],
    db("ket-ban-nhac-xoa", "two contacts merged into the one erased"),
  ],
  [
    "E8",
    "a mark of a later day is enough",
    ["put off to the day of another request"],
    [SQL, "where c.erase_due_on <= new.erase_requested_on)) then", "where c.erase_due_on is not null)) then"],
    db("ket-ban-nhac-xoa", "E waits from another request"),
  ],
  [
    "E8",
    "the mark of a row merged into the holder does not count",
    ["sent back for nothing"],
    [SQL, "select m.id from public.contacts m join held on m.merged_into = held.id where m.company_id = new.company_id\n                )", "select m.id from public.contacts m join held on m.merged_into = held.id where false\n                )"],
    db("ket-ban-nhac-xoa", "neither waits"),
  ],
  [
    "E8",
    "it looks across brokerages",
    ["held back by another brokerage"],
    [SQL, "where v.company_id = new.company_id and new.id = any (v.earlier_contact_ids)", "where new.id = any (v.earlier_contact_ids)"],
    db("ket-ban-nhac-xoa", "own brokerage only"),
  ],
  [
    "E8",
    "the erase is tried again inside its own transaction",
    ["one press, one erase"],
    ["src/modules/contacts/contacts-http.ts", "await triedAgain(() => run(once))", "await run((c) => triedAgain(() => once(c)))"],
    unit("src/modules/contacts/contacts-http.test.ts", "sent back whole when it ends"),
  ],
  [
    "E8",
    "the talk goes to another contact while the first one is erased",
    ["and nobody is told"],
    [
      SQL,
      "create constraint trigger messaging_follow_contact_then_look_again after update of erased_at on contacts\n  deferrable initially deferred for each row\n  when (new.erased_at is not null and old.erased_at is null)",
      "create constraint trigger messaging_follow_contact_then_look_again after update of erased_at on contacts\n  deferrable initially deferred for each row\n  when (false)",
    ],
    db("ket-ban-nhac-xoa", "moves before the erasure ends"),
  ],
  [
    "E8",
    "it looks before it holds the channel",
    ["the erasure looked before it held the channel"],
    [
      SQL,
      "create constraint trigger messaging_follow_contact_then_look_again after",
      "create constraint trigger messaging_a_look_again after",
    ],
    db("ket-ban-nhac-xoa", "moves while the erasure waits for the channel"),
  ],
  [
    "E8",
    "what was known of the person erased stays at another contact",
    ["still says what Zalo told of the person erased"],
    [
      SQL,
      "where m.company_id = new.company_id and m.result = 'attached'",
      "where m.company_id = new.company_id and m.result = 'attached' and false",
    ],
    db("ket-ban-nhac-xoa", "what was known through somebody else's number"),
  ],
  [
    "E8",
    "a name stays on a record left open",
    ["a name after two minutes"],
    [STORE, "    if (card)\n      at(until, () => {", "    if (card && !until)\n      at(until, () => {"],
    people("in a record left open"),
  ],
  [
    "E3",
    "another number in the contacts, the same person under it",
    ["the old number's person can still be invited"],
    [
      "src/modules/contacts/ui/contacts-grid.tsx",
      "  useTellDrawn(contacts, drawnOf, true);\n",
      "",
    ],
    unit(`${P}/people.test.tsx`, "another number written in the record"),
  ],
  [
    "E3",
    "another number at an owner, the same person under it",
    ["the old number's person"],
    [
      OWNER,
      '  useTellDrawn(typeof read === "object" ? read.owners : null, drawnOf, false);\n',
      "",
    ],
    unit(`${P}/people.test.tsx`, "another number written for an owner"),
  ],
  [
    "E2",
    "a record that is closed forgets which number was drawn",
    ["the old number's person"],
    [
      STORE,
      "        if (!told) this.edited(now.id, renumbered);\n",
      "        if (!told && withPage) this.edited(now.id, renumbered);\n",
    ],
    unit(`${P}/people.test.tsx`, "by somebody else"),
  ],
  [
    "E2",
    "what came with the page is said of a number changed since",
    ["the old number's person"],
    [STORE, "      if (!old && !withPage && ofPage) void", "      if (false && ofPage) void"],
    unit(`${P}/people.test.tsx`, "before the record was ever opened on this page"),
  ],
  [
    "E2",
    "a list read before an edit brings the old number's person back",
    ["the old number's person"],
    [
      STORE,
      "    for (const id of edited) relations![id] = this.state.relations?.[id] ?? NEVER;\n",
      "",
    ],
    people("a list read before an edit, come after it"),
  ],
  [
    "E2",
    "a list that brings what is known asks about each of its people",
    ["asked one by one"],
    [STORE, "const told = withPage && old?.given !== this.given;", "const told = false;"],
    people("three hundred of them changed"),
  ],
  [
    "E2",
    "a list read again keeps the name of a number that changed",
    ["the old number's person"],
    [STORE, "          this.leave(now.id);\n", ""],
    people("three hundred of them changed"),
  ],
  [
    "E2",
    "another number that ends in the same three keeps the old one's person",
    ["the old number's person"],
    [STORE, "      else if (isGone(was, this.state.relations?.[contactId])) this.leave(contactId);\n", ""],
    unit(`${P}/people.test.tsx`, "ends in the same three written for an owner"),
  ],
  [
    "E2",
    "the list is read again, the name of the old number stays",
    ["the old number's person"],
    [STORE, "if (isGone(before?.[id], relations?.[id])) this.leave(id);", "if (id === \"\") this.leave(id);"],
    people("nobody is known behind the number any more"),
  ],
  [
    "E2",
    "in the inbox the answer of the old number stays under the new one",
    ["the old number's answer"],
    [`${M}/ui/inbox/inbox-screen.tsx`, "useLookups(feed.find, inbox?.owners);", "useLookups(feed.find);"],
    unit(`${M}/ui/inbox/invite.test.tsx`, "then the number changed"),
  ],
  [
    "E2",
    "an answer on its way as the number changes is taken for the new one",
    ["the old number's person"],
    [
      STORE,
      "    if (!this.state.relations?.[contactId] && !this.asking.get(contactId)) return;\n",
      "    if (!this.state.relations?.[contactId]) return;\n",
    ],
    people("edited while our own server is asked of somebody who"),
  ],
  [
    "E9",
    "the door takes a list of numbers beside the number",
    ["taken by the door: numbers beside the number"],
    [HTTP, "const Typed = z.strictObject({", "const Typed = z.object({"],
    unit(`${M}/people-http.test.ts`, "numbers beside the number"),
  ],
  [
    "E9",
    "the door takes a time to send",
    ["taken by the door: a time to send"],
    [HTTP, "const Invitation = z.strictObject({", "const Invitation = z.object({"],
    unit(`${M}/people-http.test.ts`, "a time to send"),
  ],
  [
    "E10",
    "the sample page has no such state",
    ["inventory still-unclear"],
    [`${M}/sample.ts`, '  "still-unclear": invited(', '  "still-unclear-gone": invited('],
    sample("every state says the same words .*\\(3/3\\)"),
  ],
  [
    "E10",
    "a screen declares a state no test reaches",
    ["inbox: declared and reached by no test"],
    ["design/screens/inbox.yaml", "  - zalo-lost\n", "  - zalo-lost\n  - zalo-planted\n"],
    sample("every state a screen declares is reached here"),
  ],
  [
    "E10",
    "the look beside an answer from another screen is too small for a finger",
    ["row not-found: under 44 px"],
    [
      `${M}/ui/inbox/lookup.tsx`,
      '<TouchTarget phoneOnly>\n      <Button size="sm" variant="outline" onClick={onFind}>\n        {INBOX_COPY.find}\n      </Button>\n    </TouchTarget>',
      '<span>\n      <Button size="sm" variant="outline" onClick={onFind}>\n        {INBOX_COPY.find}\n      </Button>\n    </span>',
    ],
    onPhone("the row of the inbox: every state"),
  ],
  [
    "E10",
    "in the browser too: the second press on the same point sends",
    ["sent by the press that opened the box"],
    [`${P}/greeting-box.tsx`, " data-sends-out {...press.guard}>", ">"],
    sample("^.* a unit: the second press of a double one"),
  ],
  [
    "E10",
    "in the browser too: a page that is busy takes the second press for a new one",
    ["a press made at once, heard late, sent it"],
    [OWN, "=> press.timeStamp;", "=> performance.now();"],
    sample("busy as the greeting opens"),
  ],
  [
    "E10",
    "in the browser too: what is put away leaves «Gửi» under the finger",
    ["sent by the press that put the units away"],
    [`${M}/ui/inbox/inbox-screen.tsx`, " data-sends-out", ""],
    onPhone("the units of a conversation put away"),
  ],
  [
    "E10",
    "in the browser too: nothing outside the inbox is heard as the first press",
    ["sent by the press that put away what stood over it"],
    ["src/app/(app)/layout.tsx", "      <SecondPress />\n", ""],
    sample("the search put away by a double press .* of a unit"),
  ],
  [
    "E10",
    "in the browser too: the connection comes back under a press on «Thôi»",
    ["sent by the press that was for «Thôi»"],
    [`${P}/greeting-box.tsx`, "sending || edited ? null : conversationId, !locked)", "sending || edited ? null : conversationId)"],
    sample("the connection comes back as"),
  ],
  [
    "E10",
    "in the browser too: «Thôi» pressed twice drops what was written",
    ["answered by the press that asked"],
    [`${P}/greeting-box.tsx`, "    settle: true,\n", ""],
    sample("pressed twice with words of one"),
  ],
  [
    "E10",
    "a long name is not cut",
    ["overflow: «Nguyễn Thị Tên Rất Dài"],
    [
      BLOCK,
      "<ItemTitle>{card.name}</ItemTitle>",
      '<ItemTitle className="w-max max-w-none text-4xl whitespace-nowrap">{card.name}</ItemTitle>',
    ],
    sample("every state says the same words .*\\(1/3\\)"),
  ],
  [
    "E10",
    "one screen says a sentence its own way",
    ["screens disagree on found"],
    [
      BLOCK,
      "            {sentence}\n          </Shown>",
      "            {kept ? sentence : `${sentence}!`}\n          </Shown>",
    ],
    sample("every state says the same words .*\\(1/3\\)"),
  ],
  [
    "E10",
    "the inbox ends a session in the words of a record",
    ["inbox expired: Chưa mời được: "],
    [
      `${P}/copy.ts`,
      "    `Chưa mời được: ${offer.state === \"lost\" ? NOT_DONE.offline : expired(offer)}`,\n",
      "    offer.state === \"lost\" ? `Chưa mời được: ${NOT_DONE.offline}` : expired(offer),\n",
    ],
    sample("every state says the same words in every place"),
  ],
  [
    "E12",
    "whose owners they are is worked out once more for each owner",
    ["once more for each owner"],
    [
      READER,
      `         and (contact_id = any (array(select app.my_owner_contacts()))
              or conversation_id = any (array(
                   select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts()))))));`,
      `         and (contact_id in (select app.my_owner_contacts())
              or conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts()))));`,
    ],
    db("ket-ban-doc-mot-lan", "asks whose owners they are as often"),
  ],
  [
    "E12",
    "a row that leaves takes both buttons with it",
    ["next is off after the row left"],
    [GRID, "    const at = inside || !sameView ? -1 : seen.ids.indexOf(openId);\n", "    const at = -1 as number;\n"],
    walks,
  ],
  [
    "E12",
    "and so on each of the three real tables",
    ["next is off after the row left"],
    [GRID, "    const at = inside || !sameView ? -1 : seen.ids.indexOf(openId);\n", "    const at = -1 as number;\n"],
    unit("tests/truoc-sau-ba-man.test.tsx", "the open row leaves by its own change"),
  ],
  [
    "E12",
    "the walk goes on under other filters",
    ["steps on after a filter change"],
    [GRID, "  const sameView = seen.view === view;\n", "  const sameView = true;\n"],
    walks,
  ],
  [
    "E12",
    "and so on each of the three real screens",
    ["steps on after a filter change"],
    [GRID, "  const sameView = seen.view === view;\n", "  const sameView = true;\n"],
    [
      ...["playwright", "test", "tests/e2e/ket-ban-truoc-sau.spec.ts", "--project=1440"],
      ...["--grep", "until the open row is gone and others stay"],
    ],
  ],
  [
    "E12",
    "only the filters count as another list",
    ["steps on after a new order"],
    [
      GRID,
      "    () => ({ filters, field: sortBy?.field, direction: sortBy?.direction, isGrouped }),\n    [filters, sortBy?.field, sortBy?.direction, isGrouped],\n",
      "    () => ({ filters }),\n    [filters],\n",
    ],
    walks,
  ],
  [
    "E12",
    "the other way round is the same list",
    ["steps on after a new order"],
    [
      GRID,
      "    () => ({ filters, field: sortBy?.field, direction: sortBy?.direction, isGrouped }),\n    [filters, sortBy?.field, sortBy?.direction, isGrouped],\n",
      "    () => ({ filters, field: sortBy?.field, isGrouped }),\n    [filters, sortBy?.field, isGrouped],\n",
    ],
    walks,
  ],
  [
    "E12",
    "the column is read once for each row",
    ["one read per row"],
    [
      READS,
      "  const { rows } = await client.query(READ, [account, contactIds ?? null]);\n",
      "  const all = await client.query(READ, [account, contactIds ?? null]);\n  const rows: unknown[] = [];\n  for (const { contact_id } of all.rows as Row[])\n    rows.push(...(await client.query(READ, [account, [contact_id]])).rows);\n",
    ],
    reads("sixty owners are one statement"),
  ],
  [
    "E12",
    "nothing is rolled back around the reading",
    ["contacts closed by a zalo failure"],
    [READS, '    await client.query("rollback to savepoint zalo_people");\n', ""],
    reads("the relations cannot be read"),
  ],
  [
    "E12",
    "what failed is thrown at the page of contacts",
    ["contacts closed by a zalo failure"],
    [READS, '    return "failed";\n', "    throw err;\n"],
    signedIn("noi-tiep", "sixty contacts"),
  ],
];

/** A list that chay.sh reads must name every test of the row, and run every one of them whole. */
const LISTS = [
  [
    "a test of the row in no list",
    "is in no list",
    (dir) => writeFileSync(join(dir, "tests/db/ket-ban-planted.db.test.ts"), ""),
  ],
  [
    "a test run by the name of a case",
    "is not run whole",
    (dir) =>
      edit(
        dir,
        "_acceptance/so-co-zalo-va-ket-ban/rang/chay.sh",
        "tests/zalo-khong-gui.test.ts",
        'tests/zalo-khong-gui.test.ts -t "one case"',
      ),
  ],
  [
    "no browser file of an eval opens a screen it promises",
    "E6 promises the screen contacts",
    (dir) => {
      const file = join(dir, "tests/e2e-db/ket-ban-chua-noi.spec.ts");
      writeFileSync(file, readFileSync(file, "utf8").replaceAll(/openContacts?\(/g, "elsewhere("));
    },
  ],
];

const id = process.argv[2] ?? "";
const mine = BREAKS.filter(([of]) => of === id);
if (id === "vua") {
  let bad = 0;
  let moved = 0;
  for (const [of, name, , [file, from, to]] of BREAKS)
    try {
      const { rel } = broken(ROOT, file, from, to);
      if (rel !== file) {
        moved += 1;
        console.log(`${of} ${name}: made in ${rel}, which writes it again`);
      }
    } catch (error) {
      bad += 1;
      console.error(`${of} ${name}: ${error.message}`);
    }
  for (const said of misread()) {
    bad += 1;
    console.error(`sap.ts takes this for the other kind: ${said}`);
  }
  console.log(`${BREAKS.length} breaks, ${bad} do not fit, ${moved} made in a later migration`);
  process.exit(bad ? 1 : 0);
}
if (mine.length === 0 && id !== "danh-sach") {
  console.error("usage: pha.mjs E1..E10 | E12 | danh-sach | vua");
  process.exit(2);
}

/** The part of a run's output that tells its failures: vitest's list of failed tests, or playwright's first failure on. */
function failures(out) {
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
function unproved(out, text) {
  const carrying = assertionsWith(failures(out), text);
  if (carrying.length === 0) return `red without «${text}»`;
  const fell = carrying.map(fellOver);
  return fell.includes(null) ? null : `THE PRODUCT FELL OVER (${fell[0]}) where it should have been red with «${text}»`;
}

/** Runs a check that must fail and say every text of `want`, in the words of a failed assertion when it is a test. */
function red(name, want, cmd, args, opts) {
  const r = sh(cmd, args, opts);
  const wrong = want
    .map((text) => (cmd === "npx" ? unproved(r.out, text) : r.out.includes(text) ? null : `red without «${text}»`))
    .filter((why) => why !== null);
  if (r.status !== 0 && wrong.length === 0) {
    console.log(`${name}: red with ${want.map((t) => `«${t}»`).join(", ")}`);
    // What it is red for, so that a reader need not take the word of this file for it.
    if (cmd === "npx")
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
  dir = copyOf();
  const opts = { cwd: dir, env: { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" } };
  if (id === "danh-sach")
    for (const [name, want, plant] of LISTS) {
      plant(dir);
      ok = red(name, [want], "bash", ["_acceptance/so-co-zalo-va-ket-ban/rang/chay.sh", "danh-sach"], opts) && ok;
      const planted = join(dir, "tests/db/ket-ban-planted.db.test.ts");
      if (existsSync(planted)) drop(planted);
    }
  const only = process.env["PHA_CHI"];
  if (only && !mine.some(([, name]) => name.includes(only))) throw new Error(`no break is called «${only}»`);
  for (const [of, name, want, [file, from, to], check] of mine) {
    if (only && !name.includes(only)) continue;
    const { rel, text } = broken(dir, file, from, to);
    const whole = readFileSync(join(dir, rel), "utf8");
    writeFileSync(join(dir, rel), text);
    // The sample company is what the pages show with no database named: an address in the shell would open the sign-in.
    const env = check[0] === "playwright" ? { ...opts.env, DATABASE_URL: "" } : opts.env;
    ok = red(`${of} ${name}`, want, "npx", check, { ...opts, env }) && ok;
    writeFileSync(join(dir, rel), whole);
  }
} catch (error) {
  ok = false;
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (dir) drop(dir);
}
process.exit(ok ? 0 : 1);
