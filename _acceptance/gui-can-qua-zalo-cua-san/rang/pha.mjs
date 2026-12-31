#!/usr/bin/env node
// Break runs of gui-can-qua-zalo-cua-san (row ZL-8): `node pha.mjs E1` … `E9`. Works on a copy of the tree in the system's temporary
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
const G = "gui-can-zalo";
const SEND = "src/modules/messaging/ui/send";
const PRESS = `${SEND}/send.ts`;
/** The button is no longer named by what is told above it, so a press that went down before the end was there counts. */
const TOLD_IN_NAME = [`${SEND}/lane.tsx`, "          ...about.map(({ nth }) => nth),\n", ""];
const IDS = `${SEND}/presses.ts`;
const KEPT = "src/modules/messaging/ui/inbox/kept-press.ts";
const SAVE = "src/modules/contacts/ui/save-buyer.tsx";
const DOOR = "src/modules/messaging/send-units.ts";
/** The one press that is new: where its text is handed to the inbox. */
const PLACED = "const placed = await placedAs(client, requestId, conversationId, text);";
const COPY = "src/modules/sharing/customer-copy.ts";
const COPY_LINE = "copyText: publicUnitText(publicUnit(l, catalog[l.id]), words),";
const STORE = "src/modules/messaging/conversation-store.ts";
const INBOX = "src/modules/messaging/ui/inbox/use-inbox.ts";
const LINE = "src/modules/messaging/ui/inbox/entry.tsx";
const SENT = "src/modules/messaging/sent-store.ts";
const SQL = "db/migrations/086_gui_can_qua_zalo.sql";
/** Who may write a unit under a line: written again, so that a list is asked for once. */
const RULE = "db/migrations/086_hoi_khach_mot_lan.sql";
/** One case of a unit test, by a part of its name. */
const unit = (file, name) => ["vitest", "run", "--coverage.enabled=false", "--maxWorkers=1", file, "-t", name];
/** One case in the browser at one size, on the sample company, by a part of its name. */
const web = (file, name) => ["playwright", "test", "--workers=1", "--project=1440", `tests/e2e/${G}-${file}.spec.ts`, "-g", name];
/** One case of a test on Postgres, by a part of its name. */
export const db = (name, only) => ["vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${G}-${name}.db.test.ts`, "-t", only];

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
/** One case in the browser with the lane's Postgres and the real service, by a part of its name. */
const live = (file, name) => ["playwright", "test", "-c", "playwright.db.config.ts", "--workers=1", "--project=1440", `tests/e2e-db/${G}-${file}.spec.ts`, "-g", name];
/** The same case with the configuration of this record, the only one that keeps the product's own log. */
const logged = (file, name) => live(file, name).map((arg) => (arg === "playwright.db.config.ts" ? "_acceptance/gui-can-qua-zalo-cua-san/rang/playwright.config.ts" : arg));
/** `[eval, the break in words, texts the red run must say, [file, what stands there, what stands there instead], the check]`. */
const BREAKS = [
  [
    "E1",
    "half of an emoji goes out as it was typed",
    ["half of an emoji went out"],
    ["src/modules/sharing/units-message.ts", '.replace(/\\p{Surrogate}/gu, "\\uFFFD")', ""],
    unit(`tests/${G}-chu.test.ts`, "replaces half of an emoji"),
  ],
  // What a buyer may not get, put into the text by the one place that builds it: the drawer shows it too, so the digests agree and it goes.
  ...[
    ["the code of the unit", "l.unitNumber"],
    ["the floor itself", "l.floor"],
    ["a field of the brokerage's own", "JSON.stringify(l.customFields)"],
    ["the name of the area inside the project", "l.complexName ?? catalog[l.id]?.complexName"],
  ].map(([what, value]) => [
    "E1",
    `${what} is in the text of the unit`,
    ["internal value sent to a buyer"],
    [COPY, COPY_LINE, COPY_LINE.replace(" words),", ` words) + " " + ${value},`)],
    db("dau-rieng", "K sends the marked unit"),
  ]),
  [
    "E1",
    "the open sides of the listing are in the text of the unit",
    ["what leaves changed with an internal field"],
    [COPY, COPY_LINE, COPY_LINE.replace(" words),", ' words) + " " + l.openSides,')],
    db("dau-rieng", "Listing.openSides changed alone"),
  ],
  // The text is built without this value at hand, so the break has to fetch it.
  [
    "E1",
    "the open sides of the catalog go after the units",
    ["what leaves changed with an internal field"],
    [
      DOOR,
      PLACED,
      `const inner = await client.query("select u.open_sides from listing_units l join catalog_units u on u.upi = l.upi where l.listing_id = any ($1::uuid[])", [listingIds]);
  const said = inner.rows.map((row) => String((row as { open_sides: unknown }).open_sides)).join(" ");
  const placed = await placedAs(client, requestId, conversationId, \`\${text} \${said}\`);`,
    ],
    db("dau-rieng", "Unit.openSides changed alone"),
  ],
  [
    "E1",
    "the floor price goes after the units, where the sender may read it",
    ["internal value sent to a buyer"],
    [
      DOOR,
      PLACED,
      `const inner = await client.query("select net_amount from owner_floor_prices where listing_id = any ($1::uuid[])", [listingIds]);
  const said = inner.rows.map((row) => String((row as { net_amount: unknown }).net_amount)).join(" ");
  const placed = await placedAs(client, requestId, conversationId, \`\${text} \${said}\`);`,
    ],
    db("dau-rieng", "T sends the marked unit"),
  ],
  [
    "E1",
    "the product writes a failure of the database to its log as it came",
    ["internal value in the log"],
    ["src/modules/messaging/inbox-http.ts", "console.error(`[messaging] ${what} call failed:`, errorCode(err));", "console.error(`[messaging] ${what} call failed:`, err);"],
    db("dau-rieng", "the database fails"),
  ],
  [
    "E1",
    "the service writes what it is about to send to its log",
    ["a word of the message in the log of the service"],
    ["services/zalo/src/task-table.ts", "    let result: TaskResult;\n", "    let result: TaskResult;\n    console.info(JSON.stringify(held.task));\n"],
    live("dau-rieng", "a unit with a mark in every field"),
  ],
  [
    "E1",
    "the product writes the listings of a message on a line of its own in its log",
    ["internal value sent to a buyer: the product's log"],
    [DOOR, PLACED, `${PLACED}\n  console.info("[messaging] units placed", listingIds.join(" "));`],
    logged("dau-rieng", "a unit with a mark in every field"),
  ],
  [
    "E2",
    "each unit goes as a message of its own",
    ["one press made more than one message"],
    [
      DOOR,
      PLACED,
      `for (const one of texts.slice(1))
    await placedAs(client, crypto.randomUUID(), conversationId, unitsMessage(words, [one]));
  ${PLACED}`,
    ],
    db("cua", "one message of three units"),
  ],
  [
    "E2",
    "the units go in another order than they were ticked",
    ["not what was ticked, in that order"],
    [PRESS, "requestId: press.id, listingIds, words,", "requestId: press.id, listingIds: [...listingIds].sort(), words,"],
    unit(`tests/${G}-gui.test.ts`, "sends the ids in the order ticked"),
  ],
  [
    "E3",
    "a second press sends what came up under the finger",
    ["a text nobody has read went to the customer"],
    [`${SEND}/lane.tsx`, "{...own.guard}", ""],
    unit(`tests/${G}-loi-gui.test.tsx`, "a unit has a new price: what goes now"),
  ],
  [
    "E3",
    "the button that sends the units stands outside the mark",
    ["sent by the second half of a press beside a question"],
    [`${SEND}/lane.tsx`, "data-sends-out {...own.guard}", "{...own.guard}"],
    unit(`tests/${G}-loi-gui.test.tsx`, "beside a question that stood over the button"),
  ],
  [
    "E3",
    "one press places a second message, and Zalo is called late",
    ["more went than the one press"],
    [
      [PRESS, "  const { taskId, entryId } = placed.body;\n", "  const { taskId, entryId } = placed.body;\n  void ask(`/conversations/${conversationId}/listings`, \"POST\", { ...body, requestId: crypto.randomUUID() });\n"],
      LATE_CALL,
    ],
    live("can-doi", "1440: the price changes under the finger"),
  ],
  [
    "E3",
    "in the browser too, on a phone: a second press sends what came up under the finger",
    ["a text nobody has read went to the customer"],
    [`${SEND}/lane.tsx`, "{...own.guard}", ""],
    live("can-doi", "360: the price changes under the finger"),
  ],
  // Beside a list the frame drops that press as well (second-press.ts): only both gone let it through.
  [
    "E3",
    "in the browser too, on a wide screen: neither the button nor the frame holds the second press",
    ["a text nobody has read went to the customer"],
    [
      [`${SEND}/lane.tsx`, "{...own.guard}", ""],
      ["src/app/(app)/layout.tsx", "      <SecondPress />\n", ""],
    ],
    live("can-doi", "1440: the price changes under the finger"),
  ],
  [
    "E4",
    "a press is timed by when the page hears of it, not by when it was made",
    ["a press made before anything could be read was sent"],
    ["src/components/candidate/own-press.ts", "=> press.timeStamp;", "=> performance.now();"],
    unit(`tests/${G}-loi-gui.test.tsx`, "the page was busy and hears of the second press late"),
  ],
  [
    "E6",
    "what became of a message is not said once the words were changed on its way",
    ["what became of the message is not said"],
    [`${SEND}/lane.tsx`, "changed={!holds}", "changed={false}"],
    // Not «it went» nor «nobody can tell»: those ends are said by `went` and `unknown`, whatever the drawer shows.
    unit(`tests/${G}-loi-gui.test.tsx`, "the words, and it did not go"),
  ],
  [
    "E6",
    "that nobody knows whether a message went is not said once the words were changed on its way",
    ["what became of the message is not said"],
    [`${SEND}/lane.tsx`, "unknown={about.findLast(mayHaveGone)}", "unknown={undefined}"],
    unit(`tests/${G}-loi-gui.test.tsx`, "the words, and nobody can tell"),
  ],
  [
    "E6",
    "a message nobody knows the end of is forgotten when the drawer opens for some of its units",
    ["the customer may get a unit twice, and nothing says so"],
    [`${SEND}/told.ts`, "  (reached(told)\n", '  (told.end.is === "sent"\n'],
    unit(`tests/${G}-loi-gui.test.tsx`, "opened again for two of the three: still said"),
  ],
  [
    "E6",
    "a message nobody knows the end of is forgotten once the drawer opened for other units",
    ["a message in between made it forgotten"],
    [`${SEND}/told.ts`, "reached(told) || saidOver(told, opening, listingIds)", "saidOver(told, opening, listingIds)"],
    unit(`tests/${G}-loi-gui.test.tsx`, "until one of the three is back"),
  ],
  [
    "E6",
    "a message nobody knows the end of is said of units it was not about",
    ["said of units it was not about"],
    [`${SEND}/told.ts`, "told.listingIds.some((id) => ids.includes(id))", "true"],
    unit(`tests/${G}-loi-gui.test.tsx`, "opened again for other units: nothing is said"),
  ],
  [
    "E6",
    "a refusal hides that an earlier message may have gone",
    ["the message in between hides it"],
    [`${SEND}/lane.tsx`, "unknown={about.findLast(mayHaveGone)}", "unknown={told && mayHaveGone(told) ? told : undefined}"],
    unit(`tests/${G}-loi-gui.test.tsx`, "a message with two of them is refused"),
  ],
  [
    "E6",
    "a refusal stands above a button that works",
    ["said above a button that works"],
    [`${SEND}/lane.tsx`, ' && told.end.is !== "refused"', ""],
    unit(`tests/${G}-loi-gui.test.tsx`, "once, with the way to the other lane beside it"),
  ],
  [
    "E6",
    "a refusal is lost when the words were changed on its way",
    ["nobody hears that nothing went"],
    [`${SEND}/lane.tsx`, "words: here?.edited ? here.words : null", "words"],
    unit(`tests/${G}-loi-gui.test.tsx`, "the words change on the way: it is said all the same"),
  ],
  [
    "E6",
    "a message whose words were changed on its way promises that a press counts once",
    ["another message is said to be the same one"],
    [`${SEND}/lane.tsx`, "const unsureHere = unsure?.words === words;", "const unsureHere = unsure !== undefined;"],
    unit(`tests/${G}-loi-gui.test.tsx`, "the words, and no answer came"),
  ],
  [
    "E2",
    "the end of a message takes the words written to the next buyer",
    ["the words to another buyer were taken"],
    [`${SEND}/lane.tsx`, 'if (came.is === "sent" && untouched) draft.resetWords(words);', 'if (came.is === "sent") draft.resetWords(words);'],
    unit(`tests/${G}-loi-gui.test.tsx`, "the buyer: the words written to the next one stay"),
  ],
  [
    "E2",
    "the words alone are asked, not the buyer they are for",
    ["the words to another buyer were taken"],
    [`${SEND}/lane.tsx`, "shown.contactId === buyer.contactId && shown.words === words", "shown.words === words"],
    unit(`tests/${G}-loi-gui.test.tsx`, "the buyer, with the same words"),
  ],
  [
    "E2",
    "the end of a message takes what was typed on the other lane since",
    ["what was typed meanwhile is gone"],
    ["src/modules/sharing/ui/copy-panel.tsx", "(only !== undefined && now !== only)", "false"],
    unit(`tests/${G}-ngan.test.tsx`, "what is typed there since stays"),
  ],
  [
    "E2",
    "on the other lane it is not asked who the words are for by now",
    ["the words to another buyer were taken"],
    [`${SEND}/lane.tsx`, "lane.buyerRef.current === buyer.contactId", "true"],
    unit(`tests/${G}-ngan.test.tsx`, "the same words, by now to another buyer"),
  ],
  [
    "E2",
    "a refusal that came while the drawer stood on the other lane is taken for one that was read",
    ["nothing went, and nobody says so"],
    [`${SEND}/lane.tsx`, "unseen: here === null", "unseen: false"],
    unit(`tests/${G}-ngan.test.tsx`, "refused with"),
  ],
  [
    "E2",
    "a refusal nobody has read is told of the words that stood there before",
    ["nothing went, and nobody says so"],
    [`${SEND}/lane.tsx`, "words: draft.edited ? draft.words : null,\n        unseen", "words: null,\n        unseen"],
    unit(`tests/${G}-ngan.test.tsx`, "refused with"),
  ],
  [
    "E3",
    "the drawer does not know the words the database gives for a unit that moved",
    ["the unit that kept it from going is not named"],
    [`${SEND}/lane.tsx`, "UNIT_MOVED.some((why) => why === came.why)", 'came.why === "unit-moved"'],
    unit(`tests/${G}-loi-gui.test.tsx`, "it did not go because a unit moved while it waited"),
  ],
  [
    "E3",
    "the database has a reason that is not on the list of the product",
    ["a reason of the database nobody here knows"],
    ["src/modules/messaging/sent.ts", '  "unit-not-ready",\n', ""],
    unit(`tests/${G}-loi-gui.test.tsx`, "knows every reason the database gives"),
  ],
  [
    "E3",
    "composing again is offered to whoever may open the drawer and not send",
    ["a button that leads nowhere"],
    ["src/modules/messaging/ui/sent/card-lines.tsx", 'usePermitted()("sendListings")', 'usePermitted()("createShareLink")'],
    unit(`tests/${G}-ngan.test.tsx`, "the button stands exactly for whoever it opens the drawer for"),
  ],
  [
    "E3",
    "what changes under the button that stays is not looked at",
    ["sent what changed under the finger"],
    [`${SEND}/lane.tsx`, "...units.flatMap(({ id, copyText }) => [id, copyText]),", ""],
    unit(`tests/${G}-loi-gui.test.tsx`, "a unit taken out while the button stands"),
  ],
  [
    "E4",
    "a press on a buyer sends at once",
    ["sent by the second half of a press on the list"],
    [`${SEND}/lane.tsx`, "{...own.guard}", ""],
    unit(`tests/${G}-loi-gui.test.tsx`, "on a buyer in the list"),
  ],
  [
    "E3",
    "the new text of a unit that moved is lost on the way",
    ["a unit that moved was not told"],
    [PRESS, 'return { is: "moved", units: moved };', 'return { is: "moved", units: [] };'],
    unit(`tests/${G}-gui.test.ts`, "units that changed come back"),
  ],
  [
    "E4",
    "a slow answer to what was typed before overwrites the newer one",
    ["an older answer took the list"],
    [`${SEND}/use-buyers.ts`, "          if (over) return;\n", ""],
    unit(`tests/${G}-chon-khach.test.tsx`, "an older answer that comes late"),
  ],
  [
    "E5",
    "two presses save two contacts",
    ["one buyer was saved twice"],
    [SAVE, "    if (sending.current) return;\n", ""],
    unit(`tests/${G}-luu-khach.test.tsx`, "two presses in one moment"),
  ],
  [
    "E5",
    "a colleague's buyer is offered by the number typed",
    ["somebody else's buyer was offered"],
    [SAVE, "{taken && mine(taken.id) !== undefined ? (", "{taken ? ("],
    unit(`tests/${G}-luu-khach.test.tsx`, "a colleague's buyer and an owner"),
  ],
  [
    "E5",
    "a buyer saved after the block was closed is named to whoever is in front of the page by then",
    ["somebody of the company before is named"],
    ["src/modules/messaging/ui/inbox/drafts.tsx", "if (drafts.held) notifyResult(said);", "notifyResult(said);"],
    unit(`tests/${G}-chon-khach.test.tsx`, "closed while it was being saved, and the page is"),
  ],
  [
    "E6",
    "the same press after a lost answer is another message",
    ["one press made two messages"],
    [IDS, "const id = before ?? crypto.randomUUID();", "const id: string = crypto.randomUUID();"],
    unit(`tests/${G}-ma-bam.test.ts`, "stays while the answer is lost"),
  ],
  [
    "E6",
    "the id of a press goes with the page",
    ["one press made two messages"],
    [IDS, "held.id : keptPress(digest);", "held.id : undefined;"],
    unit(`tests/${G}-gui.test.ts`, "when the page is loaded again"),
  ],
  [
    "E6",
    "somebody else signed in, and the press before is held to be over",
    ["one press made two messages"],
    [PRESS, "if (placed.why === ANOTHER_OWNER) press.lost();", "if (placed.why === ANOTHER_OWNER) press.over();"],
    unit(`tests/${G}-gui.test.ts`, "somebody else signs in on this machine"),
  ],
  [
    "E6",
    "what a press was of is kept on the device as it was written",
    ["is kept on the device"],
    [KEPT, "return half(text, 1) + half(text, 2);", "return text;"],
    unit(`tests/${G}-gui.test.ts`, "names no buyer, no unit and no words"),
  ],
  [
    "E6",
    "a press is held for as long as the tab is open",
    ["still said to be unknown"],
    [KEPT, "Math.abs(Date.now() - one.at) < HELD_MS", "Date.now() >= one.at"],
    unit(`tests/${G}-gui.test.ts`, "it is held for half an hour after the last press, and no longer: the page was loaded again"),
  ],
  [
    "E6",
    "seeing the message where it is listed lets nothing go",
    ["a message sent on purpose was swallowed"],
    [KEPT, "if (left.length < kept.length) write(left);", ""],
    unit(`tests/${G}-da-gui.test.tsx`, "is let go once its message is seen here"),
  ],
  [
    "E6",
    "seeing any message lets every press go",
    ["a press nobody saw was forgotten"],
    [KEPT, "kept.filter((one) => !ids.has(one.id))", "kept.filter(() => ids.size === 0)"],
    unit(`tests/${G}-soan-lai.test.tsx`, "is let go once its message is seen in the conversation"),
  ],
  [
    "E7",
    "whoever reads a message is told the id it was pressed with",
    ["a colleague's press is told"],
    [SENT, "case when e.author_user_id::text = current_setting('app.user_id', true) then e.request_id::text end", "e.request_id::text"],
    db("da-gui", "the id of a press is told"),
  ],
  [
    "E6",
    "the id is let go as soon as the message is stored",
    ["the press was forgotten"],
    [PRESS, "  const { taskId, entryId } = placed.body;\n", "  const { taskId, entryId } = placed.body;\n  press.over();\n"],
    unit(`tests/${G}-gui.test.ts`, "lost it says so"),
  ],
  [
    "E7",
    "the oldest message stands first",
    ["not the newest first"],
    ["src/modules/messaging/ui/sent/sent-rows.ts", "Date.parse(b.sentAt) - Date.parse(a.sentAt)", "Date.parse(a.sentAt) - Date.parse(b.sentAt)"],
    unit(`tests/${G}-da-gui.test.tsx`, "newest first"),
  ],
  [
    "E8",
    "a unit that went to a buyer is refused without a reason",
    ["blocked: expected"],
    ["src/modules/listings/remove.ts", '["closed", "shared", "sent"]', '["closed", "shared"]'],
    unit("src/modules/listings/remove.test.ts", "căn nào xoá được"),
  ],
  [
    "E2",
    "the units may be numbered with a gap",
    ["it took a gap"],
    [SQL, "having max(c.position) <> count(*) or not bool_and(c.for_buyer)", "having not bool_and(c.for_buyer)"],
    db("luu", "a gap: the whole"),
  ],
  [
    "E6",
    "eleven units in one message",
    ["it took eleven"],
    [SQL, "position between 1 and 10", "position between 1 and 11"],
    db("luu", "eleven: the whole"),
  ],
  [
    "E8",
    "a buyer's agent sends to the buyer of a colleague",
    ["H to V"],
    [RULE, "or ((select app.allowed('sendListings')) = 'own' and c.id = any (array(select app.my_buyer_contacts())))", "or (select app.allowed('sendListings')) = 'own'"],
    db("luu", "reading the line is not enough"),
  ],
  [
    "E8",
    "units go to somebody who only sells",
    ["T: expected"],
    [RULE, " and c.contact_types && '{Buyer,Tenant}'", ""],
    db("luu", "somebody who only sells"),
  ],
  [
    "E8",
    "units are put under a line of somebody else",
    ["under another's line"],
    [RULE, "and e.author_user_id::text = current_setting('app.user_id', true))\n    and case when", ")\n    and case when"],
    db("luu", "not under a line of somebody else"),
  ],
  [
    "E8",
    "units are put under a line of before",
    ["under an old line"],
    [RULE, "e.kind = 'out' and e.wrote_at = now()", "e.kind = 'out'"],
    db("luu", "not under a line of somebody else"),
  ],
  [
    "E8",
    "a unit of another brokerage has an answer of its own",
    ["the two answers differ"],
    [
      [RULE, "\n          and app.listing_read_by_me(listing_id)", ""],
      // Two more stand behind the rule, each with an error of its own: the key that names the brokerage, and the look at the unit.
      ["db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql", "constraint conversation_cards_listing foreign key (listing_id, company_id) references listings (id, company_id)", "constraint conversation_cards_listing check (listing_id is not null)"],
      [SQL, "elsif exists (select from new_cards n\n", "elsif false and exists (select from new_cards n\n"],
    ],
    db("luu", "like none at all"),
  ],
  [
    "E8",
    "a message whose end is not known holds no unit",
    ["a message that is unclear"],
    [SQL, "('sending', 'delivered', 'unclear')", "('sending', 'delivered')"],
    db("xoa-can", "«unclear»"),
  ],
  [
    "E8",
    "a message that did not go holds its units",
    ["a message that is not-sent"],
    [SQL, "\n                and e.delivery in ('sending', 'delivered', 'unclear')", ""],
    db("xoa-can", "«not-sent»"),
  ],
  [
    "E8",
    "a card sent to the owner holds the unit",
    ["an owner's card holds it"],
    [SQL, " and c.for_buyer\n                and e.delivery", "\n                and e.delivery"],
    db("xoa-can", "sent to the owner holds nothing"),
  ],
  [
    "E8",
    "a unit that is being removed is sent all the same",
    ["a unit that is gone was sent"],
    [SQL, "l.id = n.listing_id and l.company_id = n.company_id and l.removed_at is null", "l.id = n.listing_id or true"],
    db("xoa-can", "the removal is first"),
  ],
  [
    "E3",
    "the text that was shown is not compared",
    ["an old text was sent"],
    [DOOR, " || (await messageDigest(text)) !== digest", ""],
    db("cua", "another price: nothing goes"),
  ],
  [
    "E3",
    "the units are not read again once the message is stored",
    ["a text went whose unit had changed"],
    [DOOR, "same(await readMarks(client, who, listingIds), marks)", "true"],
    db("cua", "changed by somebody else"),
  ],
  [
    "E3",
    "only the first unit of a waiting message is looked at",
    ["sent a unit that changed: number 2"],
    [SQL, "   where c.company_id = p_company and c.entry_id = p_entry and r.why is not null\n", "   where c.company_id = p_company and c.entry_id = p_entry and r.why is not null and c.position = 1\n"],
    db("so-can", "the first unit, one in the middle and the last; whoever"),
  ],
  [
    "E3",
    "the units of a waiting message are not looked at",
    ["sent a unit that changed"],
    [SQL, "case when c.for_buyer then app.unit_buyer_refusal(p_company, c.listing_id, c.mark)", "case when c.for_buyer then null"],
    db("so-can", "stops it, and is kept beside that unit alone"),
  ],
  [
    "E3",
    "another keeper stops a waiting message to a buyer",
    ["list_agent_user_id stopped the message"],
    [SQL, "case when c.for_buyer then app.unit_buyer_refusal(p_company, c.listing_id, c.mark)\n                  else ", "case when false then null\n                  else "],
    db("so-can", "the listing's list_agent_user_id does not"),
  ],
  [
    "E3",
    "nobody is told which unit moved",
    ["sent a unit that changed"],
    [SQL, "and c.company_id = new.company_id and c.for_buyer;", "and false;"],
    db("so-can", "stops it, and is kept beside that unit alone"),
  ],
  [
    "E3",
    "the service's role is let at the units of a message",
    ["the service reads a table of the units"],
    [SQL, "grant update (moved) on conversation_cards to quy_hang_identity;", "grant update (moved) on conversation_cards to quy_hang_identity;\ngrant select on conversation_cards to quy_hang_messaging;"],
    db("so-can", "the service's own role reads no listing"),
  ],
  [
    "E3",
    "the door of plain words takes the old text of a message with units",
    ["a sold unit went as plain words"],
    [
      [STORE, "(e.text = $2 or e.id = $3)", "e.id = $3 and e.text <> $2"],
      // The door of row ZL-7 stands before this one and knows the text of any message with a unit: alone, either is enough.
      ["src/modules/messaging/card-store.ts", "e.text = any($2::text[]) limit 1", "e.text = any($2::text[]) and not c.for_buyer limit 1"],
    ],
    db("gui-lai", "no door sends the old text"),
  ],
  [
    "E3",
    "other words go in the place of the units",
    ["words went in the place of the units"],
    [STORE, "(e.text = $2 or e.id = $3)", "(e.text = $2 and $3::uuid is distinct from e.id)"],
    db("gui-lai", "no door sends the old text"),
  ],
  [
    "E3",
    "a unit that did not change is named",
    ["another unit than the one that was sold is named"],
    [DOOR, "units: others.length > 0 ? others : answer.units", "units: answer.units"],
    db("gui-lai", "no door sends the old text"),
  ],
  [
    "E3",
    "a unit that was removed is told without a name",
    ["a unit is told without a name"],
    ["src/modules/messaging/ui/sent/card-lines.tsx", "card.code || C.noCode(card.position)", "card.code"],
    unit(LINE.replace(".tsx", ".test.tsx"), "has no code left"),
  ],
  [
    "E3",
    "a message nobody knows of is said not to have gone",
    ["said not to have gone while nobody knows"],
    [LINE, 'entry.delivery === "not-sent" ? asNow : asNow.filter((c) => others.includes(c.listingId))', "asNow"],
    unit(`tests/${G}-soan-lai.test.tsx`, "nobody knows whether it went"),
  ],
  [
    "E3",
    "whoever types the words of a message with units is told to try again",
    ["Tin này có"],
    ["src/modules/messaging/ui/inbox/write-box.tsx", 'done.why === "has-units" ? INBOX_COPY.hasUnits : INBOX_COPY.notStored', "INBOX_COPY.notStored"],
    unit("src/modules/messaging/ui/inbox/write-box.test.tsx", "has-units"),
  ],
  [
    "E3",
    "composing a message again only opens Inventory",
    ["composing again opened nothing"],
    [`${SEND}/send-to-customers.tsx`, "setStartWith({ listingIds: kept, onStart });", ""],
    unit(`tests/${G}-ngan.test.tsx`, "opens the drawer on its buyer and its units"),
  ],
  [
    "E3",
    "a message composed again has lost its buyer",
    ["not on the buyer of the message"],
    [`${SEND}/lane.tsx`, "choose(buyer);\n      if (gone", "if (gone"],
    unit(`tests/${G}-ngan.test.tsx`, "opens the drawer on its buyer and its units"),
  ],
  [
    "E3",
    "the drawer opens again at each reload",
    ["opened again by itself"],
    [`${SEND}/send-to-customers.tsx`, "query.delete(QUERY_WORD.compose);", ""],
    unit(`tests/${G}-ngan.test.tsx`, "opens once"),
  ],
  [
    "E3",
    "the router is not told that the message is forgotten",
    ["the drawer is not open once the router has written its address"],
    [`${SEND}/send-to-customers.tsx`, "window.history.replaceState(null,", "window.history.replaceState(window.history.state,"],
    unit(`tests/${G}-ngan.test.tsx`, "the router forgets the message too"),
  ],
  [
    "E3",
    "the drawer opens before the router has forgotten the message",
    ["the drawer is not open once the router has written its address"],
    [`${SEND}/send-to-customers.tsx`, "startWith={forgotten ? startWith : null}", "startWith={startWith}"],
    unit(`tests/${G}-ngan.test.tsx`, "the router forgets the message too"),
  ],
  [
    "E3",
    "the address opens the message for whoever may not send",
    ["asked for by somebody who may not send"],
    [`${SEND}/send-to-customers.tsx`, "may ? askedAgain() : null", "askedAgain()"],
    unit(`tests/${G}-ngan.test.tsx`, "who may not send: not even asked for"),
  ],
  [
    "E3",
    "a slow answer takes away what they ticked since",
    ["their own pick was taken away"],
    ["src/modules/sharing/ui/inventory-send.tsx", "if (!startWith || own.current) return;", "if (!startWith) return;"],
    unit(`tests/${G}-ngan.test.tsx`, "answered after they began to tick"),
  ],
  [
    "E3",
    "in the browser too: composing a message again only opens Inventory",
    ["composing again opened nothing"],
    [`${SEND}/send-to-customers.tsx`, "setStartWith({ listingIds: kept, onStart });", ""],
    live("can-doi", "composed again: from the inbox"),
  ],
  // Of the record the-can-va-anh-chu-gui (row ZL-7), as is «one message sent again» under E2: this row wrote the lines both cut anew.
  [
    "E3",
    "whoever has a unit to attach is not told to attach it",
    ["nothing says to attach the unit"],
    ["src/modules/messaging/ui/inbox/write-box.tsx", 'done.why === "has-units" && cards', "false && cards"],
    unit("src/modules/messaging/ui/inbox/inbox-screen.test.tsx", "words that are those of a message with a unit"),
  ],
  [
    "E2",
    "one message sent again takes the next one along",
    ["the second went by the press on the first"],
    ["src/modules/messaging/ui/inbox/conversation-pane.tsx", "    own.shown();\n    const end = await actions.resend(", "    const end = await actions.resend("],
    unit("src/modules/messaging/ui/inbox/inbox-screen.test.tsx", "while the first is on its way, the second is not under the same press"),
  ],
  [
    "E3",
    "«Gửi lại» of the inbox goes as plain words",
    ["the old text went as plain words"],
    [INBOX, 'carried === "units"', 'carried === ("none" as string)'],
    unit("src/modules/messaging/ui/inbox/use-inbox.test.tsx", "goes through the door that builds the text anew"),
  ],
  [
    "E3",
    "the old text is offered again under the unit that changed",
    ["căn S1.02 vừa đổi"],
    [LINE, 'setOthers(end && end !== "card-moved" ? end : []);', ""],
    unit("src/modules/messaging/ui/inbox/entry.test.tsx", "one of them is another now"),
  ],
  [
    "E2",
    "two equal presses do not wait for each other",
    ["one of two equal presses was refused"],
    [DOOR, "'messaging_press:' ||", "gen_random_uuid()::text ||"],
    db("cua", "two equal presses"),
  ],
  [
    "E6",
    "a stored press is judged by the units of now",
    ["a second message"],
    [DOOR, "  if (stored) {", "  if (stored && listingIds.length === 0) {"],
    db("cua", "the answer was lost and a price changed"),
  ],
  [
    "E6",
    "a stored press is known by the digest of its whole text",
    ["what became of the first press is not said"],
    [DOOR, "unitsMessage(words, await textsOf(client, stored.entryId)) === stored.text;", "(await messageDigest(stored.text)) === digest;"],
    unit(`tests/${G}-gia-doi.test.tsx`, "what became of the first message is said"),
  ],
  [
    "E6",
    "a stored press is not asked for its buyer",
    ["another buyer, or the same one on another account"],
    [DOOR, "stored.conversationId === conversationId &&", "true &&"],
    unit(`tests/${G}-gia-doi.test.tsx`, "with another buyer, or the same one"),
  ],
  [
    "E6",
    "a stored press is not asked for its words",
    ["other words"],
    [DOOR, "unitsMessage(words, await textsOf(client, stored.entryId)) === stored.text;", "true;"],
    unit(`tests/${G}-gia-doi.test.tsx`, "with other words is refused"),
  ],
  [
    "E6",
    "the id of another message is told as if nothing went",
    ["a message is stored, and the drawer says it did not go"],
    [PRESS, '    if (placed.why === "another-press") return { is: "unclear" };\n', ""],
    unit(`tests/${G}-gia-doi.test.tsx`, "the buyer has another conversation by then"),
  ],
  [
    "E6",
    "an old press with another buyer is not looked at",
    ["is told as something else"],
    [DOOR, "if (!(await isOfThisPress(client, placed.entryId, conversationId)))", "if (placed.entryId === conversationId)"],
    db("cua", "the first buyer went to a colleague"),
  ],
  [
    "E6",
    "the length of a message is not asked",
    ["a message too long was taken"],
    [
      [DOOR, '  if (text.length > MAX_MESSAGE_CHARS) return "bad-request";\n', ""],
      // The database refuses it too, with an error of its own: without this the door answers 500 and nothing is taken.
      ["db/migrations/074_giao_va_quyen_hop_thu.sql", "char_length(text) <= 2000", "char_length(text) <= 9000"],
    ],
    db("cua", "a message of 2.001"),
  ],
  [
    "E6",
    "the door takes eleven units",
    ["eleven units: expected"],
    ["src/modules/messaging/send-units-http.ts", ".max(MAX_UNITS_IN_MESSAGE)", ".max(MAX_UNITS_IN_MESSAGE + 1)"],
    db("cua", "eleven units"),
  ],
  [
    "E6",
    "the drawer of the brokerage's Zalo does not say it holds words nobody has sent",
    ["the words were dropped without asking, the first time"],
    ["src/modules/sharing/ui/copy-panel.tsx", "          <MessageLeave leave={leave} />\n          {lane.foot}", "          {lane.foot}"],
    unit(`tests/${G}-ngan.test.tsx`, "words nobody has sent"),
  ],
  [
    "E4",
    "the buyers of colleagues are listed",
    ["a buyer of a colleague is listed"],
    ["src/modules/messaging/buyer-list.ts", " and c.id in (select app.my_buyer_contacts())", ""],
    db("cua", "their own who own no unit"),
  ],
  [
    "E8",
    "the door asks only whether they may open the inbox",
    ["D: expected"],
    ["src/modules/messaging/send-units-http.ts", 'door("sendListings", json, Pressed', 'door("viewConversations", json, Pressed'],
    db("cua", "D to a buyer"),
  ],
  [
    "E7",
    "the rows go by who sent them",
    ["a row stayed with who sent it"],
    [SENT, "where e.kind = 'out' and n.units > 0", "where e.author_user_id::text = current_setting('app.user_id', true) and e.kind = 'out' and n.units > 0"],
    db("da-gui", "M goes to K2"),
  ],
  [
    "E7",
    "a reply counts for every message before it",
    ["a reply is told of the wrong message"],
    [SENT, "and o.wrote_at > e.wrote_at and o.wrote_at <= i.wrote_at", "and o.wrote_at > i.wrote_at and o.wrote_at < e.wrote_at"],
    db("da-gui", "a row has its six columns"),
  ],
  [
    "E7",
    "a reply is told by when it arrived",
    ["a reply is told of the wrong message"],
    [SENT, "i.kind = 'in' and i.wrote_at > e.wrote_at", "i.kind = 'in' and i.arrived_at > e.wrote_at"],
    db("da-gui", "a row has its six columns"),
  ],
  [
    "E5",
    "a contact is looked up as soon as it is saved",
    ["saving a contact called Zalo"],
    [
      "src/modules/contacts/contacts-http.ts",
      "          return itemById(client, door, made.id);\n",
      "          await client.query(\"select app.messaging_place_task($1::jsonb)\", [JSON.stringify({ kind: \"find-user\", requestId: crypto.randomUUID(), contactId: made.id, phone: digits[0], card: true })]);\n          return itemById(client, door, made.id);\n",
    ],
    db("luu-khach", "Buyer: one contact"),
  ],
  [
    "E9",
    "a state loses a part of its sentence",
    ["ST-sent-empty: Chưa gửi căn nào qua Zalo của sàn. Lần chép không ghi ở đây."],
    ["src/modules/messaging/ui/sent/sent-copy.ts", ". Lần chép không ghi ở đây.`", ".`"],
    web("bon-kho", "every state says its words"),
  ],
  [
    "E9",
    "the way to the conversation scrolls away under a message of ten units, at 1440",
    ["ST-sent-record: the way to the conversation is off the screen"],
    [
      "src/modules/messaging/ui/sent/sent-record.tsx",
      'import { RecordFoot, type GridRow } from "@/components/candidate/data-region";\n',
      'import type { GridRow } from "@/components/candidate/data-region";\nconst RecordFoot = ({ children }: { children: React.ReactNode }) => children;\n',
    ],
    web("bon-kho", "every state says its words"),
  ],
  [
    "E9",
    "the way to the conversation scrolls away under a message of ten units, at 360",
    ["ST-sent-record: the way to the conversation is off the screen"],
    [
      "src/modules/messaging/ui/sent/sent-record.tsx",
      'import { RecordFoot, type GridRow } from "@/components/candidate/data-region";\n',
      'import type { GridRow } from "@/components/candidate/data-region";\nconst RecordFoot = ({ children }: { children: React.ReactNode }) => children;\n',
    ],
    web("bon-kho", "every state says its words").map((arg) => (arg === "--project=1440" ? "--project=360" : arg)),
  ],
  [
    "E9",
    "on a phone the link at the foot of the drawer is as low as its words",
    ["too small for a finger", "ST-inventory-zalo-sent: Xem ở Đã gửi"],
    [
      `${SEND}/lane.tsx`,
      `          <TouchTarget phoneOnly>
            <Link className="underline underline-offset-4" href="/sent">
              {C.seeSent}
            </Link>
          </TouchTarget>
`,
      `          <Link className="underline underline-offset-4" href="/sent">
            {C.seeSent}
          </Link>
`,
    ],
    web("bon-kho", "every state says its words").map((arg) => (arg === "--project=1440" ? "--project=360" : arg)),
  ],
  [
    "E9",
    "on a phone the rows of the list of buyers are as low as their words",
    ["too small for a finger", "ST-inventory-zalo-pick: [Tên] M"],
    [`${SEND}/buyer-picker.tsx`, `                className="max-md:min-h-11"\n`, ""],
    web("bon-kho", "every state says its words").map((arg) => (arg === "--project=1440" ? "--project=360" : arg)),
  ],
  [
    "E9",
    "a buyer whose invitations are used up is offered one all the same",
    ["ST-inventory-zalo-relation · hết lượt: Hôm nay đã hết lượt mời khách kết bạn."],
    [
      "src/modules/messaging/relation.ts",
      'return view?.buyer && offer.buyers?.[room] === false ? "buyers" : null;',
      "return null;",
    ],
    web("bon-kho", "every state says its words"),
  ],
  [
    "E9",
    "a form of the relation is drawn by no state",
    ["a form of the relation is drawn by no state"],
    [
      `tests/e2e/${G}-ngan.ts`,
      '"ST-inventory-zalo-relation · bị khoá"',
      '"ST-inventory-zalo-relation · không có Zalo "',
    ],
    unit(`tests/${G}-bang.test.ts`, "every form of the relation"),
  ],
  [
    "E9",
    "a column of the list is wider than it was",
    ["columns of another width: "],
    [
      "src/modules/messaging/ui/sent/sent-rows.ts",
      '    customColumn({ code: "units", header: C.units, kind: "count" }),\n',
      '    { ...customColumn({ code: "units", header: C.units, kind: "count" }), widthCh: 24 },\n',
    ],
    web("bon-kho", "the six columns of the list keep their widths"),
  ],
  [
    "E6",
    "the database takes a message of any length",
    ["the database took a message too long to go"],
    ["db/migrations/074_giao_va_quyen_hop_thu.sql", "char_length(text) <= 2000", "char_length(text) <= 20000"],
    db("luu", "2.001 characters written straight"),
  ],
  [
    "E5",
    "the keyboard is taken to the buyer whatever the person does by then",
    ["the keyboard was taken away"],
    [`${SEND}/buyer-picker.tsx`, "if (!elsewhere) requestAnimationFrame", "requestAnimationFrame"],
    unit(`tests/${G}-con-tro.test.tsx`, "they go on writing"),
  ],
  [
    "E5",
    "a drawer that opens again takes the keyboard to how its buyer stands",
    ["the opening of the drawer moved the keyboard"],
    [`${SEND}/lane.tsx`, "writes && block.current === contactId && isAround", "writes && isAround"],
    unit(`tests/${G}-con-tro.test.tsx`, "the line of how they stand"),
  ],
  [
    "E5",
    "a drawer that opens again takes the keyboard to what came of the last press",
    ["the opening of the drawer moved the keyboard"],
    [`${SEND}/lane.tsx`, "if (!end || !awaited.current) return;", "if (!end) return;"],
    // Not «of the press before»: one that went stands above the button in a later opening, and never reaches this line.
    unit(`tests/${G}-con-tro.test.tsx`, "nor does a message that turned out not to go while the drawer was closed"),
  ],
  // The tests themselves, for what they said they measured and did not (round 1).
  [
    "E3",
    "a column is changed from nothing to nothing",
    ["nothing changed: listings set fee_inclusion = null"],
    [`tests/db/${G}-so-can.db.test.ts`, `"fee_inclusion = 'Included'"`, '"fee_inclusion = null"'],
    db("so-can", "the listing's fee_inclusion does not"),
  ],
  [
    "E3",
    "only half of the catalog's columns are changed while the message waits",
    ["a column of the catalog is not changed while the message waits"],
    [`tests/db/${G}-so-can.db.test.ts`, "[...counts, ...Object.entries(CATALOG_SILENT)]", "[...counts]"],
    db("so-can", "what the catalog says of it goes"),
  ],
  [
    "E9",
    "a unit is taken out and the keyboard is left on nothing",
    ["bỏ căn: the keyboard lost its place"],
    [`${SEND}/lane.tsx`, "if (from) void restoreFocus(from);", "void from;"],
    web("bon-kho", "the keyboard alone, in the drawer"),
  ],
  [
    "E9",
    "the units leave in another order than on the screen",
    ["not the units that were left went"],
    [`${SEND}/send.ts`, "requestId: press.id, listingIds, words,", "requestId: press.id, listingIds: listingIds.toReversed(), words,"],
    web("bon-kho", "the keyboard alone, in the drawer"),
  ],
  [
    "E9",
    "a screen that sends units does not declare the button",
    ["screens that send units and do not say so"],
    ["design/screens/inbox.yaml", "    sendListings,\n", ""],
    unit(`tests/${G}-bang.test.ts`, "every screen with a button that sends units"),
  ],
  [
    "E9",
    "a state of the table is not declared by its screen",
    ["states the screen does not declare"],
    ["design/screens/inventory.yaml", "  - gui-zalo-unsure\n", ""],
    unit(`tests/${G}-bang.test.ts`, "declared by its screen"),
  ],
  [
    "E9",
    "a state of the table is not declared by the Sent screen",
    ["states the screen does not declare"],
    ["design/screens/sent.yaml", "  - record\n", ""],
    unit(`tests/${G}-bang.test.ts`, "declared by its screen"),
  ],
  [
    "E9",
    "one job of the contract is left out of the walk by keys",
    ["a job the contract names is done by no test"],
    [`tests/e2e/${G}-ngan.ts`, '  "bỏ căn",\n  "sửa lời nhắn",\n', '  "sửa lời nhắn",\n'],
    unit(`tests/${G}-bang.test.ts`, "the jobs done by the keyboard"),
  ],
  [
    "E9",
    "on a phone the button that sends is pushed off the screen",
    ["«Gửi» is off the screen"],
    [`${SEND}/lane.tsx`, 'className="w-full" onClick={props.onSend}', 'className="w-full translate-y-60" onClick={props.onSend}'],
    web("bon-kho", "every state says its words").map((arg) => (arg === "--project=1440" ? "--project=360" : arg)),
  ],
  [
    "E7",
    "the outcomes are sorted as they are kept, not as they read",
    ["«Kết quả» going up"],
    ["src/modules/messaging/ui/sent/sent-rows.ts", "      valueLabels: C.outcomes,\n", ""],
    unit(`tests/${G}-da-gui.test.tsx`, "«Kết quả»"),
  ],
  [
    "E9",
    "a unit can be taken out with a mouse only",
    ["bỏ căn: the way to it leads out of the drawer"],
    [
      "src/modules/messaging/ui/send/lane.tsx",
      "                  aria-label={C.dropUnit(code)}\n",
      "                  tabIndex={-1}\n                  aria-label={C.dropUnit(code)}\n",
    ],
    web("bon-kho", "the keyboard alone, in the drawer"),
  ],
  [
    "E6",
    "what a dead service was doing is offered to the next one",
    ["it went again when the service was back"],
    [
      "db/migrations/073_quan_he_zalo.sql",
      "and t.run <> v_run loop\n    perform app.messaging_end_task(r.id, 'unclear');",
      "and t.run <> v_run loop\n    update public.messaging_tasks t set state = 'waiting', run = null, granted_at = null where t.id = r.id;",
    ],
    live("mot-lan", "the service dies once the message has gone"),
  ],
  [
    "E1",
    "the text of a unit is written in a second place",
    ["the text of a unit is written in a second place"],
    [DOOR, "const same = (", "export const another = (unit, words) => publicUnitText(unit, words);\nconst same = ("],
    unit(`tests/${G}-chu.test.ts`, "writes the text of a unit in one place"),
  ],
  [
    "E2",
    "the drawer sends the units one by one",
    ["a message is placed from a loop"],
    [
      `${SEND}/lane.tsx`,
      "const came = await sendUnits(lane.ask, presses, { ...what, conversationId, text });",
      "let came;\n      for (const id of ids) came = await sendUnits(lane.ask, presses, { ...what, listingIds: [id], conversationId, text });",
    ],
    unit(`tests/${G}-chu.test.ts`, "places no message from a loop"),
  ],
  [
    "E2",
    "the statement that stores a message does not ask who presses",
    ["the statement took a press of nobody"],
    [
      "db/migrations/084_tim_moi_nhan_khach.sql",
      "  if v_company is null or v_user is null then\n    raise exception 'messaging_place_task: no person and company'",
      "  if v_company is null then\n    raise exception 'messaging_place_task: no person and company'",
    ],
    db("cua", "nobody, at the statement itself"),
  ],
  [
    "E6",
    "an end that came while the drawer stood on the other lane is lost once a unit was taken out there",
    ["the next message is offered, and nobody says what became of this one"],
    [`${SEND}/told.ts`, "  (told.opening ?? opening) === opening ||\n", ""],
    unit(`tests/${G}-ngan.test.tsx`, "what became of both is said"),
  ],
  [
    "E6",
    "a refusal that came while the drawer stood on the other lane is lost once a unit was taken out there",
    ["nothing went, and nobody says so"],
    [
      `${SEND}/lane.tsx`,
      "    if (told?.unseen)\n",
      "    if (told?.unseen && same(told.listingIds, ids))\n",
    ],
    unit(`tests/${G}-ngan.test.tsx`, "refused, and a unit was taken out there"),
  ],
  [
    "E6",
    "the drawer opens for other units and speaks of the ones before",
    ["it speaks of units that are not here"],
    [`${SEND}/told.ts`, "  (told.opening ?? opening) === opening ||\n", "  true ||\n"],
    unit(`tests/${G}-ngan.test.tsx`, "the drawer opens for other units"),
  ],
  [
    "E6",
    "a refusal that was read keeps the button away in every opening after it",
    ["an answer they have read is said again"],
    [
      `${SEND}/told.ts`,
      "    : (told.readIn ?? opening) === opening && same(told.listingIds, ids));\n",
      "    : same(told.listingIds, ids));\n",
    ],
    unit(`tests/${G}-ngan.test.tsx`, "the same units may be sent again"),
  ],
  [
    "E6",
    "nothing went while the person was away, and nobody says so when they come back",
    ["nothing went, and nobody says so"],
    [
      `${SEND}/told.ts`,
      "    : (told.readIn ?? opening) === opening && same(told.listingIds, ids));\n",
      "    : false);\n",
    ],
    unit(`tests/${G}-ngan.test.tsx`, "while they were away: it is said once"),
  ],
  [
    "E6",
    "a message that went is forgotten once a later one did not go",
    ["a unit comes twice, and nobody says so"],
    [`${SEND}/told.ts`, "(told) => reached(told) && !covers(told)", "(told) => mayHaveGone(told) && !covers(told)"],
    unit(`tests/${G}-ngan.test.tsx`, "the next one, with a unit more"),
  ],
  [
    "E6",
    "a message nobody knows the end of is forgotten once nobody knows the end of the next one",
    ["a unit may come twice, and nobody says so"],
    [`${SEND}/told.ts`, " && next.press === told.press", ""],
    unit(`tests/${G}-ngan.test.tsx`, "two presses with other words nobody answered"),
  ],
  [
    "E6",
    "a message that went is forgotten once the drawer opened for other units",
    ["a unit comes twice, and nobody says so"],
    [`${SEND}/told.ts`, "reached(told) || saidOver(told, opening, listingIds)", "mayHaveGone(told) || saidOver(told, opening, listingIds)"],
    unit(`tests/${G}-ngan.test.tsx`, "the drawer opened for other units meanwhile"),
  ],
  [
    "E6",
    "that the last message went hides one before it that nobody knows the end of",
    ["that the last one went hides the one before"],
    [`${SEND}/lane.tsx`, "unknown={about.findLast(mayHaveGone)}", "unknown={about.slice(-1).find(mayHaveGone)}"],
    unit(`tests/${G}-ngan.test.tsx`, "is still said beside it"),
  ],
  [
    "E6",
    "a message that may have gone takes the place of one that did",
    ["a unit comes twice, and nobody says so"],
    [
      `${SEND}/told.ts`,
      '(next.end.is === "sent" ||\n        (mayHaveGone(next) && mayHaveGone(told) && next.press === told.press))',
      "reached(next)",
    ],
    unit(`tests/${G}-ngan.test.tsx`, "the next one with the same units"),
  ],
  [
    "E6",
    "an answer counts as read though the drawer spoke of another message",
    ["it did not go, and nobody ever said so"],
    [`${SEND}/lane.tsx`, "  useRead(moved, onRead);\n", "  useRead(told, onRead);\n"],
    unit(`tests/${G}-ngan.test.tsx`, "read only once it was on the screen"),
  ],
  [
    "E6",
    "the promise that a press counts once hides that the same units went before",
    ["a unit comes twice, and nobody says so"],
    [`${SEND}/lane.tsx`, "(unsureHere ? [went] :", "(unsureHere ? [] :"],
    unit(`tests/${G}-ngan.test.tsx`, "beside the promise of the same press"),
  ],
  [
    "E6",
    "of two messages that went only the units of the last one are counted",
    ["a unit that went is not counted, or is counted twice"],
    [`${SEND}/told.ts`, "new Set(went.flatMap(({ listingIds }) => listingIds))", "new Set(last?.listingIds)"],
    unit(`tests/${G}-ngan.test.tsx`, "every unit that went is counted once"),
  ],
  [
    "E6",
    "a message that reached the customer keeps the button away in every later opening",
    ["what was read once keeps the button away"],
    [`${SEND}/lane.tsx`, "(!reached(told) || told.opening === opening)", "told !== null"],
    unit(`tests/${G}-ngan.test.tsx`, "a press is a new message"),
  ],
  [
    "E6",
    "a press on its way down when the end comes, in a drawer opened since on another page, is a second message",
    ["the press meant for the message before became a second one"],
    TOLD_IN_NAME,
    unit(`tests/${G}-ngan.test.tsx`, "in a drawer opened since on the same units"),
  ],
  [
    "E6",
    "the message that just went is offered again in the same opening",
    ["the button stands there though the drawer never closed"],
    [`${SEND}/lane.tsx`, "(!reached(told) || told.opening === opening)", "!reached(told)"],
    unit(`tests/${G}-ngan.test.tsx`, "a press is a new message"),
  ],
  [
    "E6",
    "the same with words of their own, written again",
    ["the press meant for the message before became a second one"],
    TOLD_IN_NAME,
    unit(`tests/${G}-ngan.test.tsx`, "words of their own, written again"),
  ],
  [
    "E6",
    "of two messages on their way, the press on its way down when they end is a third one",
    ["the press on its way down became a third message"],
    TOLD_IN_NAME,
    unit(`tests/${G}-ngan.test.tsx`, "two on their way"),
  ],
  [
    "E6",
    "the half hour ends under the finger, and the press that was the same message is another one",
    ["a press under the promise of the one before became another message"],
    [`${SEND}/lane.tsx`, "          unsure !== undefined,\n", ""],
    unit(`tests/${G}-ngan.test.tsx`, "the finger is on the button as the half hour ends"),
  ],
  // One for each law of the walks.
  [
    "E6",
    "in a walk, one press sends two messages",
    ["one press became two messages"],
    [PRESS, "  const { taskId, entryId } = placed.body;\n", "  const { taskId, entryId } = placed.body;\n  void ask(`/conversations/${conversationId}/listings`, \"POST\", { ...body, requestId: crypto.randomUUID() });\n"],
    unit(`tests/${G}-quet.test.tsx`, "walks"),
  ],
  [
    "E6",
    "in a walk, a press on its way down when the end comes is a second message",
    ["a press meant for the message before became a new one"],
    TOLD_IN_NAME,
    unit(`tests/${G}-quet.test.tsx`, "walks"),
  ],
  [
    "E6",
    "in a walk, a message that went is forgotten once a later one did not go",
    ["a unit comes twice, and nobody says so"],
    [`${SEND}/told.ts`, "(told) => reached(told) && !covers(told)", "(told) => mayHaveGone(told) && !covers(told)"],
    unit(`tests/${G}-quet.test.tsx`, "walks"),
  ],
  [
    "E6",
    "in a walk, a drawer opened for another unit forgets what went",
    ["a unit comes twice, and nobody says so"],
    [`${SEND}/told.ts`, "const stays = (told: Told) => reached(told) || saidOver", "const stays = (told: Told) => saidOver"],
    unit(`tests/${G}-quet.test.tsx`, "walks"),
  ],
  [
    "E6",
    "in a walk, nobody says that a message may have gone",
    ["a unit may come twice, and nobody says so"],
    [`${SEND}/lane.tsx`, "unknown={about.findLast(mayHaveGone)}", "unknown={undefined}"],
    unit(`tests/${G}-quet.test.tsx`, "walks"),
  ],
  [
    "E6",
    "that a unit changed is said again though they have read it",
    ["an answer they have read is said again"],
    [`${SEND}/lane.tsx`, "  useRead(moved, onRead);\n", ""],
    unit(`tests/${G}-ngan.test.tsx`, "about a unit that changed"),
  ],
  [
    "E6",
    "in a walk, a message that was read keeps the button away",
    ["what was read once keeps the button away"],
    [`${SEND}/lane.tsx`, "(!reached(told) || told.opening === opening)", "told !== null"],
    unit(`tests/${G}-quet.test.tsx`, "walks"),
  ],
  [
    "E6",
    "a unit that went goes again in the next message, and nobody says so",
    ["a unit comes twice, and nobody says so"],
    [`${SEND}/told.ts`, "  (reached(told)\n", "  (mayHaveGone(told)\n"],
    unit(`tests/${G}-ngan.test.tsx`, "that it went stands above the button"),
  ],
  [
    "E6",
    "a refusal of other units takes the place of the button when the browser's way forward opens the drawer",
    ["a refusal of other units took the place of the button"],
    ["src/modules/sharing/ui/inventory-send.tsx", "    shows: seen.times,\n", ""],
    unit(`tests/${G}-ngan.test.tsx`, "way forward brings the drawer back"),
  ],
  [
    "E6",
    "an end that came while the drawer stood on the other lane is taken for one of the opening it was pressed in",
    ["nobody says what became of the message"],
    [`${SEND}/lane.tsx`, "openingRef.current ?? opening", "opening"],
    unit(`tests/${G}-ngan.test.tsx`, "of a drawer opened since"),
  ],
  [
    "E6",
    "half an hour later the drawer still says that a press counts once",
    ["it promises what the page no longer keeps"],
    [`${SEND}/presses.ts`, "        setTimeout(this.drawAgain, press.at + HELD_MS - Date.now());\n", ""],
    unit(`tests/${G}-ngan.test.tsx`, "no longer says that it counts once"),
  ],
  [
    "E6",
    "a page that slept past the half hour sends another message under the promise of the one before",
    ["another message went under the promise of the one before"],
    [`${SEND}/lane.tsx`, "    if (unsureHere && !presses.unsure(buyer.contactId)) return presses.drawAgain();\n", ""],
    unit(`tests/${G}-ngan.test.tsx`, "the page slept through it"),
  ],
  [
    "E6",
    "back on the page, a message nobody knows the end of is said of the same units in the same order only",
    ["a unit may come twice, and nobody says so"],
    [`${SEND}/told.ts`, "told.listingIds.some((id) => ids.includes(id))", "same(told.listingIds, ids)"],
    unit(`tests/${G}-ngan.test.tsx`, "in another order"),
  ],
  [
    "E6",
    "back on the page, the drawer takes its first opening for the one before",
    ["it speaks of units that are not here"],
    [`${SEND}/lane.tsx`, "useState(() => crypto.randomUUID())", 'useState(() => "")'],
    unit(`tests/${G}-ngan.test.tsx`, "other units: nothing is said of the ones before"),
  ],
  [
    "E9",
    "the keyboard loses its place when what came of a press stands above another button",
    ["the keyboard lost its place"],
    [`${SEND}/lane.tsx`, "says.current ?? above.current", "says.current"],
    unit(`tests/${G}-con-tro.test.tsx`, "it goes on from the sentence"),
  ],
  [
    "E9",
    "the keyboard loses its place when a buyer half typed is let go",
    ["the keyboard lost its place"],
    [`${SEND}/buyer-picker.tsx`, "!asked && ", ""],
    unit(`tests/${G}-con-tro.test.tsx`, "and it is let go"),
  ],
  [
    "E2",
    "a message is placed from a loop at the store",
    ["a message is placed from a loop"],
    [
      "src/modules/messaging/card-store.ts",
      "  return sendMessage(client, conversationId, written);",
      "  for (const one of [written]) await sendMessage(client, conversationId, one);\n  return sendMessage(client, conversationId, written);",
    ],
    unit(`tests/${G}-chu.test.ts`, "places no message from a loop"),
  ],
  [
    "E4",
    "an invitation of a buyer is not counted as one",
    ["the invitation sent from the drawer was not counted"],
    [
      "db/migrations/082_phia_cua_dong.sql",
      "    insert into public.messaging_buyer_tasks (task_id, company_id) values (new.id, new.company_id) on conflict do nothing;",
      "    insert into public.messaging_buyer_tasks (task_id, company_id) select new.id, new.company_id where new.kind <> 'ask-friend' on conflict do nothing;",
    ],
    live("chon-khach", "the last invitation of the buyers' share"),
  ],
  [
    "E4",
    "a look-up of a buyer is not counted as one",
    ["the look-up made in the drawer was not counted"],
    [
      "db/migrations/082_phia_cua_dong.sql",
      "    insert into public.messaging_buyer_tasks (task_id, company_id) values (new.id, new.company_id) on conflict do nothing;",
      "    perform 1;",
    ],
    live("chon-khach", "the last look-up of the buyers' share"),
  ],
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
if (!/^E[1-9]$/.test(id)) {
  console.error("usage: pha.mjs vua | tep E<n> | E1..E9");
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
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "gui-can-pha-")));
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
