// The table of breaks of row ZL-6, read by pha.mjs. One line changes the product in a copy of the tree and runs the one test that
// guards against it. Fields:
//   of     the eval;  name  what is broken
//   edits  [file, from, to]…: the text must stand there exactly once
//   rules  [kind, name, from, to]…: a rule of the database, broken where the migrations write it last (pha-di-tru.mjs)
//   sql    a statement added after the last migration, for what cannot be broken in place
//   check  [test file, a piece of the test's name]
//   want   the words the failed assertion must say, on an answer the product gave: a break that makes it fall over is not seen
//          (sap.ts); or `stays: true`: ANOTHER LAYER still refuses, so the test stays green
// Where two layers guard one thing there are three lines: each layer broken alone stays green, both broken turn red. A single
// break that stays green would otherwise read as a test that measures nothing.
const M = "src/modules/messaging";
const REPLY = `${M}/reply`;
const UI = `${M}/ui/reply`;
const INBOX = `${M}/ui/inbox/inbox-screen.test.tsx`;
const unit = (name) => `tests/goi-y-tra-loi-${name}`;
const db = (name) => `tests/db/goi-y-tra-loi-${name}.db.test.ts`;
const SWITCH = `${M}/ui/reading-switch.test.tsx`;
const SWITCH_FILE = `${M}/ui/reading-switch.tsx`;
/** What became of a press is said to whoever stands there by then, as it was before a press had an owner. */
const toAnybody = (file, from, to) => [
  [file, from, `import { notifyResult } from "@/components/templates/notify";\n${to}`],
  [file, "  const tell = useTell();\n", "  const tell = notifyResult;\n"],
];

/** The three lines of a thing two layers guard. */
const layers = ({ of, thing, one, two, also = {}, check, want }) => {
  const both = (field) => [one, two, also].flatMap((layer) => layer[field] ?? []);
  return [
    { of, name: `${thing}: ${one.what} alone`, ...one, check, stays: true },
    { of, name: `${thing}: ${two.what} alone`, ...two, check, stays: true },
    {
      ...{ of, name: `${thing}: both layers`, check, want },
      ...{ edits: both("edits"), rules: both("rules"), sql: both("sql").join("\n") || undefined },
    },
  ];
};

const TOUCHED = [
  `${REPLY}/judge.ts`,
  "  if (unit.changedAt !== null && unit.changedAt.getTime() > burst.wroteAt.getTime()) return null;\n",
  "",
];
const VERSION_SEEN = [
  `${REPLY}/record.ts`,
  'if (!unit || unit.version !== press.version) throw not("changed");',
  'if (!unit) throw not("changed");',
];
const KEEPER_ASKED = [
  `${REPLY}/record.ts`,
  '  if (!(await keepsListing(client, press.listingId))) throw new Stop("forbidden");\n',
  "",
];
const KEPT = "\n              and app.listing_kept_by_me(listing_id)";
const OF_THIS_OWNER = `
              and exists (select from conversations c join listing_owners o on o.contact_id = c.contact_id and o.removed_at is null
                           where c.id = owner_reply_records.conversation_id and o.listing_id = owner_reply_records.listing_id)`;
const RECORDED_BY = (part) => ["luat", "owner_reply_records_insert_by_permission", part, ""];
/** The question that says why, before the database refuses the unit of another owner. */
const OWNER_ASKED = [
  `${REPLY}/record.ts`,
  'if (!theirs.some((unit) => unit.listingId === press.listingId)) throw not("changed");',
  "void theirs;",
];

/** The two rules that keep the claim of a reading to who keeps a unit of the owner, without that part. */
const CLAIMED_BY_ANYBODY = `drop policy owner_reply_suggestions_read_by_permission on owner_reply_suggestions;
drop policy owner_reply_suggestions_insert_by_permission on owner_reply_suggestions;`;

/** The rules of a suggestion as they stood before 085_xong_dung_san_tinh_mot_lan.sql: the same people, found once an owner. */
const OF_MY_OWNERS = `(select app.allowed('readOwnerReply')) = 'own'
  and conversation_id in (select c.id from conversations c where c.contact_id in (select app.my_owner_contacts()))`;
const OWNERS_EACH_TIME = `alter policy owner_reply_suggestions_read_by_permission on owner_reply_suggestions using (${OF_MY_OWNERS});
alter policy owner_reply_suggestions_insert_by_permission on owner_reply_suggestions with check (${OF_MY_OWNERS});
alter policy owner_reply_suggestions_update_by_permission on owner_reply_suggestions using (${OF_MY_OWNERS}) with check (${OF_MY_OWNERS});
alter policy owner_reply_dismissals_insert_by_permission on owner_reply_dismissals
  with check (${OF_MY_OWNERS} and user_id::text = current_setting('app.user_id', true));`;

/** The rule that reads a record, asking the same of every line by itself. `offset 0` keeps Postgres from asking once after all. */
const UNITS_EACH_TIME = `alter policy owner_reply_records_read_by_permission on owner_reply_records
  using (((select app.allowed('recordOwnerReply')) = 'own'
          and (app.listing_kept_by_me(listing_id) or recorded_by::text = current_setting('app.user_id', true)
               or exists (select from app.conversation_units() u (conversation_id, listing_id)
                           where u.conversation_id = owner_reply_records.conversation_id
                             and u.listing_id = owner_reply_records.listing_id offset 0)))
         or (select app.allowed('viewConversations')) = 'company');`;

/** Whoever kept a unit when it came in goes on being asked for as its keeper, after the unit went to somebody else. */
const FIRST_KEEPER = `alter table public.listings add column if not exists kept_first uuid;
create or replace function app.keep_first() returns trigger language plpgsql as $f$
begin new.kept_first := new.list_agent_user_id; return new; end $f$;
drop trigger if exists keep_first on public.listings;
create trigger keep_first before insert on public.listings for each row execute function app.keep_first();
grant select (kept_first) on public.listings to public;`;
const KEEPS_OR_KEPT = "current_setting('app.user_id', true) in (l.list_agent_user_id::text, l.kept_first::text)";
/** This function goes on counting the first keeper of a unit too. It fails where the function no longer asks who keeps it so. */
const REMEMBERED = (name, from, to) => `do $do$ declare
  was text := pg_get_functiondef('${name}'::regproc); said text := $said$${from}$said$;
begin
  if position(said in was) = 0 then raise exception '${name} no longer says it so'; end if;
  execute replace(was, said, $now$${to}$now$);
end $do$;`;
const OWNERS_REMEMBERED = [
  FIRST_KEEPER,
  REMEMBERED(
    "app.my_owner_contacts",
    "l.list_agent_user_id::text = current_setting('app.user_id', true)",
    KEEPS_OR_KEPT,
  ),
  REMEMBERED(
    "app.messaging_in_charge",
    "l.list_agent_user_id = w.user_id",
    "w.user_id in (l.list_agent_user_id, l.kept_first)",
  ),
  // The rule of the owners of a unit (022) and the rule of a record ask this one.
  REMEMBERED(
    "app.listing_kept_by_me",
    "(l.list_agent_user_id)::text = current_setting('app.user_id', true)",
    KEEPS_OR_KEPT,
  ),
  // Asked before a reply is shown: it refuses whoever keeps no unit of the owner.
  REMEMBERED(
    "app.owner_has_unit_elsewhere",
    "l.list_agent_user_id::text = v_user)",
    "v_user in (l.list_agent_user_id::text, l.kept_first::text))",
  ),
].join("\n");
const HANDED_OVER = "the unit goes to somebody else: the new keeper";

/** The rule that keeps a table to the company of the session, for everybody. */
const ANY_COMPANY = (table, right) => `drop policy ${table}_${right} on ${table};
create policy ${table}_${right} on ${table} for ${right === "insert" ? "insert with check" : "select using"} (true);`;
const BESIDE = [db("bang"), "somebody of the brokerage beside reads no row"];

export const BREAKS = [
  // ---- E1 -------------------------------------------------------------------------------------------------------------
  {
    of: "E1",
    name: "an outcome is offered whatever the status of the unit",
    edits: [
      [
        `${REPLY}/judge.ts`,
        'if (outcome === "PriceNew" || !SUGGESTED_BY_STATUS[unit.status]?.includes(outcome)) return null;',
        'if (outcome === "PriceNew") return null;',
      ],
    ],
    check: [unit("chan.test.ts"), "answers all ninety cells as the design's table does"],
    want: "outcome not allowed for status",
  },
  {
    // The claim is one row of the database and the wait for it is one question in code: every screen that opens the reply gets
    // a claim of its own only when both are gone.
    of: "E1",
    name: "every screen reads the reply for itself",
    edits: [
      [
        `${REPLY}/store.ts`,
        "on conflict (conversation_id, to_seq) do nothing returning id::text as id, reads`",
        "on conflict (conversation_id, to_seq) do update set started_at = excluded.started_at returning id::text as id, reads`",
      ],
      [
        `${REPLY}/store.ts`,
        'if (row?.state === "reading" && now.getTime() - row.startedAt.getTime() < CLAIM_MS)',
        "if (now.getTime() < 0)",
      ],
    ],
    check: [db("doc"), "read once for two people and two screens"],
    want: "read twice",
  },
  // ---- E2 -------------------------------------------------------------------------------------------------------------
  {
    of: "E2",
    name: "a price is taken for one that stands in the message",
    edits: [
      [
        `${REPLY}/judge.ts`,
        "const found = said.find((p) => p.bare === named.bare && p.value === named.value);",
        'const found = words.includes(raw.priceWords ?? "") ? named : undefined;',
      ],
    ],
    check: [unit("chan.test.ts"), "price cut short"],
    want: "price cut short",
  },
  {
    of: "E2",
    name: "a price is taken for one that stands in the message: the second look at every price alone",
    edits: [
      [
        `${REPLY}/judge.ts`,
        "    if (said.some((p) => p !== from && p !== to)) return null;\n",
        "",
      ],
    ],
    check: [unit("chan.test.ts"), "price cut short"],
    stays: true,
  },
  {
    of: "E2",
    name: "a reply has no age",
    edits: [
      [
        `${REPLY}/burst.ts`,
        '  if (now.getTime() - wroteAt.getTime() > TOO_OLD_MS) return { none: "too-old" };\n',
        "",
      ],
    ],
    check: [unit("loat.test.ts"), "does not read an answer older than three days"],
    want: "stale message suggested",
  },
  {
    of: "E2",
    name: "a photo before the words is passed over",
    edits: [
      [
        `${REPLY}/burst.ts`,
        'if (said.some((l) => l.body !== "text" ||',
        'if (said.some((l) => l.body === "photo" ? l === newest : l.body !== "text" ||',
      ],
    ],
    check: [unit("loat.test.ts"), "does not read words that a photo, a file or a voice came before or after"],
    want: ", then words",
  },
  {
    of: "E2",
    name: "a photo after the words is passed over",
    edits: [
      [
        `${REPLY}/burst.ts`,
        '    if (line.kind === "out") continue;\n    if (!isCourtesy(line)) break;',
        '    if (line.kind === "out" || line.body === "photo") continue;\n    if (!isCourtesy(line)) break;',
      ],
    ],
    check: [unit("loat.test.ts"), "does not read words that a photo, a file or a voice came before or after"],
    want: "words, then",
  },
  {
    of: "E2",
    name: "a unit touched since is offered all the same",
    edits: [TOUCHED],
    check: [unit("chan.test.ts"), "offers nothing on a unit touched after the owner wrote"],
    want: "suggested on a listing changed since",
  },
  {
    of: "E2",
    name: "a unit to let is called by the words of a sale",
    edits: [
      [
        `${UI}/copy.ts`,
        'transaction === "lease" && entry.lease ? entry.lease : entry.pref',
        "transaction ? entry.pref : entry.pref",
      ],
    ],
    check: [unit("chu.test.ts"), "has its own word on a unit to let"],
    want: "the word of another kind of unit",
  },
  // ---- E3 -------------------------------------------------------------------------------------------------------------
  {
    of: "E3",
    name: "one unit is taken for the one that is meant",
    edits: [
      [
        `${REPLY}/judge.ts`,
        'if (meant.length === 1 && (named.by === "whole" || !of.elsewhere))',
        "if (meant.length > 0)",
      ],
    ],
    check: [unit("can.test.ts"), "for D who keeps two and E who keeps one"],
    want: "listing guessed",
  },
  {
    of: "E3",
    name: "the unit the brokerage asked about is forgotten",
    edits: [
      [`${REPLY}/store.ts`, "askedLast: unitAsked(words, of.units) ?? of.about,", "askedLast: of.about,"],
    ],
    check: [db("doc"), "the one the brokerage asked about"],
    want: "the unit asked about does not stand first",
  },
  ...layers({
    of: "E3",
    thing: "the units of every keeper are read",
    one: {
      what: "the question to the book",
      edits: [
        [
          "src/modules/listings/reply-units.ts",
          "where l.list_agent_user_id::text = current_setting('app.user_id', true)\n     and exists",
          "where exists",
        ],
      ],
    },
    two: {
      what: "the rule on who reads an owner",
      rules: [
        [
          "luat",
          "listing_owners_read_by_permission",
          "= 'own'::text) AND app.listing_kept_by_me(listing_id))",
          "= 'own'::text))",
        ],
      ],
    },
    check: [db("doc"), "read once for two people and two screens"],
    want: "other keeper's listing leaked",
  }),
  // ---- E4 -------------------------------------------------------------------------------------------------------------
  {
    of: "E4",
    name: "what is shown is recorded at once",
    edits: [
      [
        `${M}/reply-http.ts`,
        "Open, (within, id, { about }) =>\n      openReply(within, id, about, { limits: deps.limits(), ask, now }),\n",
        `Open, async (within, id, { about }, who) => {
      const got = await openReply(within, id, about, { limits: deps.limits(), ask, now });
      if (typeof got !== "string" && got.suggestion?.offers.kind === "one") {
        const { offer } = got.suggestion.offers;
        await recordPress(within, who, id, {
          ...{ requestId: crypto.randomUUID(), suggestionId: got.suggestion.id, listingId: offer.listingId },
          ...{ version: offer.version, as: "offered", outcome: offer.outcome, price: offer.to },
        });
      }
      return got;
    },
`,
      ],
    ],
    check: [db("ghi"), "nothing pressed, nothing written"],
    want: "recorded without a press",
  },
  {
    of: "E4",
    name: "the time the owner confirmed is forgotten for a message",
    edits: [
      [
        "src/modules/listings/listings-http.ts",
        "      l.feeInclusion ?? null,\n      at,\n",
        '      l.feeInclusion ?? null,\n      source === "ZaloMessage" ? null : at,\n',
      ],
    ],
    check: [db("ghi"), "PriceLowered on a unit that is Active"],
    want: "not confirmed like a call",
  },
  {
    of: "E4",
    name: "what a message said is saved as a call",
    edits: [[`${REPLY}/record.ts`, '    { source: "ZaloMessage" },\n', ""]],
    check: [db("ghi"), "nothing pressed, nothing written"],
    want: "source lost",
  },
  {
    // On a computer the record takes the call: its price has a break of its own, in the browser.
    of: "E4",
    name: "the sheet of a phone opens without the price that was offered",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "offered={{ outcome: offer.outcome, price: offer.to }}",
        "offered={{ outcome: offer.outcome, price: null }}",
      ],
    ],
    check: [unit("ngan.test.tsx"), "it opens filled in, records nothing before «Lưu»"],
    want: "the price is not filled in",
  },
  {
    of: "E4",
    name: "setting a suggestion aside is lost with the page",
    edits: [[`${UI}/reply-feed.ts`, '"POST", about, true)', '"POST", about)']],
    check: [unit("khoi.test.tsx"), "sets the suggestion aside for good"],
    want: "lost with the page",
  },
  {
    of: "E4",
    name: "what was set aside is forgotten with the drawer",
    edits: [[`${UI}/use-reply.ts`, "aside: drafts.aside", "aside: new drafts.aside.constructor()"]],
    check: [unit("khoi.test.tsx"), "opened again before the server has written it"],
    want: "what was set aside came back",
  },
  {
    of: "E4",
    name: "a suggestion the server never set aside stays hidden",
    edits: [[`${M}/ui/inbox/set-aside.ts`, "    this.ids.delete(id);\n", ""]],
    check: [unit("khoi.test.tsx"), "known only before it was opened again"],
    want: "hidden though the server never wrote it",
  },
  {
    of: "E4",
    name: "a block opened again does not hear that it was never set aside",
    edits: [[`${UI}/reply-feed.ts`, "const stop = this.of.aside.onBack(seen);", "const stop = () => {};"]],
    check: [unit("khoi.test.tsx"), "known only after it was opened again"],
    want: "hidden though the server never wrote it",
  },
  {
    of: "E4",
    name: "a setting aside that failed after the drawer was closed is not said",
    edits: [[`${UI}/reply-feed.ts`, "    this.of.onNotDismissed();\n", "    if (this.live) this.of.onNotDismissed();\n"]],
    check: [unit("khoi.test.tsx"), "known only before it was opened again"],
    want: "lost without a word",
  },
  {
    of: "E4",
    name: "the button of the next unit takes the press meant for the first one",
    edits: [[`${UI}/reply-block.tsx`, " {...own.guard}", ""]],
    check: [unit("khoi.test.tsx"), "of the next unit, after a slow answer"],
    want: "recorded for a unit nobody chose",
  },
  {
    of: "E4",
    name: "the fourth unit takes the Enter that brought it up",
    edits: [[`${UI}/reply-block.tsx`, "            onMore();\n", ""]],
    check: [unit("khoi.test.tsx"), "of the fourth unit, by keyboard"],
    want: "recorded for a unit nobody chose",
  },
  {
    of: "E4",
    name: "the unit that is left takes the press meant for the other",
    edits: [[`${UI}/reply-block.tsx`, "    offered,\n    unkept,\n", "    unkept,\n"]],
    check: [unit("khoi.test.tsx"), "of the unit that is left, once the other went to somebody"],
    want: "recorded though nobody read it",
  },
  {
    of: "E4",
    name: "a second press on «Nhận căn» takes the next unit too",
    edits: [[`${UI}/reply-block.tsx`, "    offered,\n    unkept,\n", "    offered,\n"]],
    check: [unit("khoi.test.tsx"), "of the next unit that nobody keeps"],
    want: "took a unit nobody chose",
  },
  {
    of: "E4",
    name: "what stood under the panel takes the press that closed it",
    edits: [[`${UI}/reply-block.tsx`, "    state.editing?.open,\n", ""]],
    check: [unit("khoi.test.tsx"), "under the panel, once it is closed"],
    want: "recorded though nobody read it",
  },
  {
    of: "E4",
    name: "how a change of keeper ended is told to whoever is there",
    edits: [[`${UI}/reply-block.tsx`, "<ChangeKeeperDialog tell={tell} />", "<ChangeKeeperDialog />"]],
    check: [unit("khoi.test.tsx"), "a change of keeper ended to whoever sent it: in another"],
    want: "a unit of the company before is named",
  },
  // The block puts the box away as it goes, and so does the store of the boxes of a record.
  ...layers({
    of: "E4",
    thing: "the box that changes the keeper outlives its conversation",
    one: {
      what: "the block",
      edits: [[`${UI}/reply-block.tsx`, "  useEffect(() => closeChangeKeeper, []);\n", ""]],
    },
    two: {
      what: "the store",
      edits: [
        [
          "src/modules/listings/ui/record-parts/box-target.ts",
          "if (!here.current && at !== null && target === at) open(null);",
          "void here.current;",
        ],
      ],
    },
    check: [unit("khoi.test.tsx"), "no other screen opens it again"],
    want: "the box of the conversation before came up",
  }),
  {
    of: "E4",
    name: "the box that changes the keeper stands under the owner's last words",
    edits: [
      [`${UI}/reply-block.tsx`, "      <KeeperBox />\n", ""],
      [`${UI}/reply-block.tsx`, "      {left > 0 ? <p", "      <KeeperBox />\n      {left > 0 ? <p"],
    ],
    check: [unit("khoi.test.tsx"), "stands as it was opened: somebody else took the unit"],
    want: "the box went, or began anew",
  },
  // The page drops the second press of a double click, and the block holds what has just come up in it.
  ...layers({
    of: "E4",
    thing: "the second press of a double click sets the suggestion aside",
    one: {
      what: "the page",
      edits: [
        ["src/components/candidate/second-press.ts", "    if (was === \"stray\" || was === \"uncovered\") {", "    if (was === \"uncovered\") {"],
      ],
    },
    two: { what: "the block", edits: [[`${UI}/reply-block.tsx`, " {...own.guard}", ""]] },
    check: [unit("khoi.test.tsx"), "belongs to the one before it presses nothing, on what has just come up"],
    want: "gone though nothing was pressed",
  }),
  {
    of: "E4",
    name: "the second press of a double click lands on what stood there all along",
    edits: [
      ["src/components/candidate/second-press.ts", "    if (was === \"stray\" || was === \"uncovered\") {", "    if (was === \"uncovered\") {"],
    ],
    check: [unit("khoi.test.tsx"), "belongs to the one before it presses nothing, on what stood there all along"],
    want: "gone though nothing was pressed",
  },
  {
    of: "E7",
    name: "the switch is not read again as it comes up",
    edits: [[SWITCH_FILE, "    seen();\n", ""]],
    check: [SWITCH, "is read again as it comes up"],
    want: "says off while it is on",
  },
  {
    of: "E7",
    name: "a page drawn before shows the side it had then",
    edits: [[SWITCH_FILE, "    drawnBefore.add(initial);\n", ""]],
    check: [SWITCH, "when that page was drawn before"],
    want: "says off while nobody has looked",
  },
  ...[
    ["the tab is looked at again", 'document.addEventListener("visibilitychange", seen);'],
    ["the network is back", 'window.addEventListener("online", seen);'],
  ].map(([when, listens]) => ({
    of: "E7",
    name: `the switch is not read again when ${when}`,
    edits: [[SWITCH_FILE, `    ${listens}\n`, ""]],
    check: [SWITCH, `is read again when ${when}`],
    want: "says off while it is on",
  })),
  {
    of: "E7",
    name: "the switch keeps its side when nobody answers",
    edits: [[SWITCH_FILE, 'setView(now ?? "unknown")', "setView((was) => now ?? was)"]],
    check: [SWITCH, "is none while nobody can say"],
    want: "says off while nobody knows",
  },
  {
    of: "E7",
    name: "an answer from before the press moves the switch back",
    edits: [[SWITCH_FILE, "    busy.current = true;\n    reads.current += 1;\n", "    busy.current = true;\n"]],
    check: [SWITCH, "is what the last press made it"],
    want: "says off while it is on",
  },
  {
    of: "E7",
    name: "the switch is named after the session the page found first",
    edits: [
      [
        "src/app/(app)/settings/zalo/page.tsx",
        "tabOwner(door.ctx.userId, door.ctx.companyId)",
        "tabOwner(session.userId, session.company?.id ?? null)",
      ],
    ],
    check: [unit("doi-san.test.tsx"), "belongs to the company it was read in"],
    want: "one company's switch under the other one's name",
  },
  // «Sửa» on a computer: the unit's own record takes the call, in the one frame (decision 0110).
  {
    of: "E4",
    name: "the new price is compared with the page's, not with the one the suggestion was worked out on",
    edits: [["src/modules/listings/ui/record-parts/message-call.ts", "listing: from ? { ...read, ...from.standing } : read", "listing: read"]],
    check: [unit("hop-thu.test.tsx"), "4,25 is a raise over the 4,2 of the offer"],
    want: "compared with the page's price, not the offer's",
  },
  {
    of: "E4",
    name: "a unit whose record the page has not read cannot be recorded",
    edits: [["src/modules/listings/ui/listing-list-record.tsx", "given && open !== null && called ? withCalled(given, open, called) : given", "given"]],
    check: [unit("hop-thu.test.tsx"), "the call opens all the same, filled in, and nothing is read"],
    want: "no call mode",
  },
  {
    of: "E4",
    name: "another button of the suggestion asks nothing about what is typed",
    edits: [["src/modules/messaging/ui/reply/reply-block.tsx", "editing?.open && beside ? beside.ask", "false && beside ? beside.ask"]],
    check: [unit("hop-thu.test.tsx"), "on the suggestion asks before it drops what is typed in the call"],
    want: "recorded without a question",
  },
  {
    of: "E4",
    name: "the call stays while another press is on its way",
    edits: [["src/components/candidate/record-panel.tsx", "for (const part of [...parts.current.values()]) part.onLeave?.();", ";"]],
    check: [unit("hop-thu.test.tsx"), "takes the call away with the press, not with the answer"],
    want: "the call can be saved beside a press on its way",
  },
  {
    of: "E4",
    name: "the record is written into the address of another conversation",
    edits: [["src/components/candidate/list-address.ts", "if (openedAt.current !== null && openedAt.current !== window.location.pathname) {", "if (false) {"]],
    check: [unit("hop-thu.test.tsx"), "another conversation asks about what is typed"],
    want: "taken back to the first",
  },
  {
    of: "E4",
    name: "an address opens a record to read beside a conversation",
    edits: [["src/modules/listings/ui/listing-list-record.tsx", "if (callsOnly && front !== id) return null;", ""]],
    check: [unit("hop-thu.test.tsx"), "an address that names a record opens none"],
    want: "a record to read in the inbox",
  },
  {
    of: "E4",
    name: "a call the screen closes leaves no words",
    edits: [["src/modules/listings/ui/record-parts/message-call.ts", "from?.onTyped(written)", "void written"]],
    check: [unit("hop-thu.test.tsx"), "the session ends: the call goes with the screen"],
    want: "chữ đang gõ mất",
  },
  {
    of: "E4",
    name: "the question to the owner stands in the way of the record",
    edits: [["src/components/candidate/list-record.tsx", "record ? \"hidden\" : \"contents\"", "\"contents\""]],
    check: [unit("ho-so.test.tsx"), "the unit's record takes the call in the one frame"],
    want: "the question is in the way",
  },
  // ---- E5 -------------------------------------------------------------------------------------------------------------
  {
    of: "E5",
    name: "the row of a suggestion and a unit is no lock",
    sql: "alter table owner_reply_records drop constraint owner_reply_records_pkey;",
    check: [db("bang"), "one unit is recorded once from one suggestion"],
    want: "recorded twice",
  },
  {
    // The first words of that test are «recorded twice»: the row still lets one press in and nothing is written twice, but who
    // waited for it is told something that is not so.
    of: "E5",
    name: "a press that waited does not look at what the first one recorded",
    edits: [[`${REPLY}/record.ts`, "    if (meanwhile) return meanwhile;\n", ""]],
    check: [db("ghi"), "twenty presses at once"],
    want: "a press that did not write is told otherwise",
  },
  {
    // The same line, where the two presses say different prices: the second has to hear the price that stands.
    of: "E5",
    name: "a press of another price that waited does not look at what the first one recorded",
    edits: [[`${REPLY}/record.ts`, "    if (meanwhile) return meanwhile;\n", ""]],
    check: [db("ghi"), "an edit still on the way and the offer pressed again"],
    want: "told something else than what stands",
  },
  ...layers({
    of: "E5",
    thing: "a unit whose price changed since is recorded",
    one: { what: "the version the person saw", edits: [VERSION_SEEN] },
    two: { what: "when the unit was last touched", edits: [TOUCHED] },
    also: {
      edits: [
        [
          `${REPLY}/record.ts`,
          "{ id: press.listingId, version: press.version, change },",
          "{ id: press.listingId, version: unit.version, change },",
        ],
      ],
    },
    check: [db("ghi"), "changed, pressed"],
    want: "recorded on a changed listing",
  }),
  {
    of: "E5",
    name: "a newer message is asked about before what was recorded",
    edits: [
      [
        `${REPLY}/record.ts`,
        "  if (before) return before;\n",
        `  const early = await readTalk(client, talkId);
  if (early && (await standingOf(client, early, press.suggestionId)) === "newer") throw not("newer");
  if (before) return before;
`,
      ],
    ],
    check: [db("ghi"), "sent again after the line dropped"],
    want: "said not recorded after recording",
  },
  // ---- E6 -------------------------------------------------------------------------------------------------------------
  {
    of: "E6",
    name: "the messages wait until the reply was read",
    edits: [
      [
        `${REPLY}/store.ts`,
        "export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {\n",
        `export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {
  const reading = "select 1 from owner_reply_suggestions where conversation_id = $1 and state = 'reading'";
  while ((await client.query(reading, [talkId])).rows.length > 0) await client.query("select pg_sleep(0.1)");
`,
      ],
    ],
    check: [db("doc"), "two who open it during one slow reading"],
    want: "thread waits for the model",
  },
  {
    of: "E6",
    name: "a reading is counted after the machine was asked",
    edits: [
      [
        `${REPLY}/store.ts`,
        "  if (!(await takeReading(client, limits.perDay, at))) throw new DaySpent();\n",
        "",
      ],
      [
        `${REPLY}/store.ts`,
        "  await within((client) => settle(client, seen.claim, got));\n",
        `  await within((client) => takeReading(client, deps.limits.perDay, deps.now()));
  await within((client) => settle(client, seen.claim, got));
`,
      ],
    ],
    check: [db("doc"), "twenty openings with one reading left"],
    want: "over the daily cap",
  },
  {
    of: "E6",
    name: "the counter of the day has no end",
    edits: [
      [
        `${REPLY}/switch.ts`,
        "do update set calls = d.calls + 1 where d.calls < $2`",
        "do update set calls = d.calls + 1 where $2::int > 0`",
      ],
    ],
    check: [db("bang"), "twenty who ask with one reading left"],
    want: "over the daily cap",
  },
  // ---- E7 -------------------------------------------------------------------------------------------------------------
  {
    of: "E7",
    name: "the words leave as they were typed",
    edits: [
      [
        `${REPLY}/outgoing.ts`,
        "const [question, ...said] = lines.map((l) => maskNames(l.shown, words));",
        "const [question, ...said] = leaving;",
      ],
    ],
    check: [unit("che.test.ts"), "holds no "],
    want: "personal data left the company",
  },
  {
    of: "E7",
    name: "an answer that speaks of the code of a door or a password leaves",
    edits: [
      [
        `${REPLY}/outgoing.ts`,
        "  if (namesAccessCode([...burst.above.slice(-BESIDE), ...burst.before, ...typed])) return null;\n",
        "",
      ],
    ],
    check: [unit("che.test.ts"), "a code that opens a door"],
    want: "personal data left the company: access code",
  },
  {
    of: "E7",
    name: "a letter drawn as a digit is not a digit",
    edits: [
      [
        `${REPLY}/outgoing.ts`,
        "const leaving = asTypedDigits(typed, account);",
        "const leaving = typed;",
      ],
    ],
    check: [unit("che.test.ts"), "letters that look like digits"],
    want: "personal data left the company: phone",
  },
  // Two layers: the code asks whose name to hide, and the database lets nobody claim a reading of an owner who is no longer theirs.
  // With the code alone gone the claim is refused by an error, so nothing leaves and the door falls over: red, and no proof, so it
  // has no line here. With the rules alone gone the code refuses; with both gone the words do leave.
  {
    of: "E7",
    name: "the words leave though it is not known whose name to hide: the rules of the database alone",
    sql: CLAIMED_BY_ANYBODY,
    check: [db("doc"), "nothing leaves when the owner's own contact cannot be read"],
    stays: true,
  },
  {
    of: "E7",
    name: "the words leave though it is not known whose name to hide: both layers",
    sql: CLAIMED_BY_ANYBODY,
    edits: [
      [
        `${REPLY}/store.ts`,
        "if (!owner?.name.trim() || members.length === 0) return null;",
        "if (members.length === 0) return null;",
      ],
      [`${REPLY}/store.ts`, "owner: [owner.name],", "owner: owner ? [owner.name] : [],"],
    ],
    check: [db("doc"), "nothing leaves when the owner's own contact cannot be read"],
    want: "sent without knowing whom to hide",
  },
  {
    of: "E7",
    name: "who left the brokerage is not among the names to hide",
    rules: [
      [
        "ham",
        "app.reply_names_to_hide",
        "m.company_id = v_company",
        "m.company_id = v_company and m.locked_at is null",
      ],
    ],
    check: [db("doc"), "a name of who left and never touched a unit"],
    want: "a name left the company",
  },
  {
    of: "E8",
    name: "who no longer keeps the unit reads the names",
    rules: [["ham", "app.reply_names_to_hide", "\n                      and l.list_agent_user_id::text = v_user", ""]],
    check: [db("bang"), "nothing any more once"],
    want: "answered who no longer keeps the unit",
  },
  {
    of: "E8",
    name: "the names are read by who keeps a unit of another owner",
    rules: [["ham", "app.reply_names_to_hide", "o.contact_id = c.contact_id", "true"]],
    check: [db("bang"), "nothing by the owner"],
    want: "answered for another owner",
  },
  {
    of: "E8",
    name: "the names are read for a unit the owner sold",
    rules: [["ham", "app.reply_names_to_hide", "\n                      and o.removed_at is null", ""]],
    check: [db("bang"), "nothing any more once"],
    want: "answered once the owner sold",
  },
  {
    of: "E8",
    name: "the names are read for a unit that was removed",
    rules: [["ham", "app.reply_names_to_hide", "\n                      and l.removed_at is null", ""]],
    check: [db("bang"), "nothing any more once"],
    want: "answered for a unit that was removed",
  },
  {
    of: "E8",
    name: "the names are read without the role",
    rules: [["ham", "app.reply_names_to_hide", " or app.allowed('readOwnerReply') is distinct from 'own'", ""]],
    check: [db("bang"), "nothing any more once"],
    want: "answered without the role",
  },
  {
    of: "E8",
    name: "the names are read by a conversation of the brokerage beside",
    rules: [["ham", "app.reply_names_to_hide", "c.company_id = v_company", "true"]],
    check: [db("bang"), "two brokerages"],
    want: "answered across companies",
  },
  {
    of: "E8",
    name: "the names are read by an owner of the brokerage beside",
    rules: [["ham", "app.reply_names_to_hide", "\n                      and o.company_id = c.company_id", ""]],
    check: [db("bang"), "carries an owner of the brokerage beside"],
    want: "answered for an owner of the brokerage beside",
  },
  {
    of: "E8",
    name: "the names are read by a unit of the brokerage beside",
    rules: [["ham", "app.reply_names_to_hide", "\n                      and l.company_id = o.company_id", ""]],
    check: [db("bang"), "for a unit of the brokerage beside"],
    want: "answered for a unit of the brokerage beside",
  },
  {
    of: "E8",
    name: "the drawer of Today hands out a phone number as the code of a unit",
    edits: [[`${M}/ask-store.ts`, "keptUnits: found.keptUnits,", 'keptUnits: found.keptUnits.map((unit) => ({ ...unit, unitCode: "0900000001" })),']],
    check: ["tests/db/nhan-chu-nha-cua.db.test.ts", "its owners with a number"],
    want: "a phone number in the drawer",
  },
  {
    of: "E8",
    name: "the drawer of Today hands out a phone number as the price of a unit",
    edits: [[`${M}/ask-store.ts`, "keptUnits: found.keptUnits,", 'keptUnits: found.keptUnits.map((unit) => ({ ...unit, listPrice: 900000001 })),']],
    check: ["tests/db/nhan-chu-nha-cua.db.test.ts", "its owners with a number"],
    want: "a phone number in the drawer",
  },
  {
    of: "E8",
    name: "whose owners they are is worked out for each of them",
    sql: OWNERS_EACH_TIME,
    check: [db("tinh-mot-lan"), "for thirty as for two"],
    want: "once more for each owner",
  },
  {
    of: "E8",
    name: "the units beside one's conversations are worked out for each record",
    sql: UNITS_EACH_TIME,
    check: [db("tinh-mot-lan"), "for thirty records as for two"],
    want: "once more for each record",
  },
  {
    of: "E8",
    name: "the names of the brokerage beside are read",
    rules: [["ham", "app.reply_names_to_hide", "m.company_id = v_company", "true"]],
    check: [db("bang"), "two brokerages"],
    want: "names of the brokerage beside",
  },
  {
    of: "E7",
    name: "the mark of a measure does not cover what is put into the request",
    edits: [
      [
        `${REPLY}/reading-hash.ts`,
        '  { file: "src/modules/messaging/reply/store.ts", name: "readTurn" },\n',
        "",
      ],
    ],
    check: [unit("dau.test.ts"), "changes with one letter"],
    want: "measured another version: readTurn",
  },
  {
    of: "E7",
    name: "the mark of a measure does not cover the masking rule",
    edits: [
      [
        `${REPLY}/reading-hash.ts`,
        '  { file: "src/modules/imports/redact.ts", name: "redactText" },\n',
        "",
      ],
    ],
    check: [unit("dau.test.ts"), "changes with every line that masks"],
    want: "a part of the masking is not hashed",
  },
  {
    of: "E7",
    name: "the mark covers the function that masks and not what it goes through",
    edits: [
      [
        "evals/tra-loi-thanh-ket-qua-goi/bam.ts",
        "if (b.in) for (const w of b.words) if (local.has(w)) names.add(w);",
        "",
      ],
    ],
    check: [unit("dau.test.ts"), "changes with every line that masks"],
    want: "a part of the masking is not hashed",
  },
  {
    of: "E9",
    name: "the library of Claude writes its own log",
    edits: [["src/ai/llm.ts", 'new Anthropic({ logLevel: "off" })', "new Anthropic()"]],
    check: [unit("goi-may.test.ts"), "asks the library for its debug log"],
    want: "message text in log",
  },
  {
    of: "E7",
    name: "any mark of a measure will do",
    edits: [
      [
        `${REPLY}/release.ts`,
        `    !written(measured.at) ||
    measured.model !== of.model ||
    measured.words !== reading.words ||
    measured.code !== reading.code
`,
        "    false\n",
      ],
    ],
    check: [unit("dau.test.ts"), "is shut after a measure of"],
    want: "switch opened without a passing measure",
  },
  {
    of: "E7",
    name: "what is handed over holds the mark of the transfer file",
    edits: [
      [
        `${REPLY}/release-marks.ts`,
        "export const TRANSFER_REVIEWED: TransferReviewed | null = null;",
        'export const TRANSFER_REVIEWED: TransferReviewed | null = { by: "[Tên]", on: "2026-12-25", ownersWord: "cho bật" };',
      ],
    ],
    check: [unit("dau.test.ts"), "is shut in what is committed"],
    want: "switch opened without the owner's word on the transfer file",
  },
  {
    of: "E7",
    name: "the server does not ask for the marks when the switch is turned on",
    edits: [
      [`${REPLY}/switch.ts`, "  if (on && limits.shut) return { refused: limits.shut };\n", ""],
    ],
    check: [db("doc"), "shut, it cannot be turned on"],
    want: "switch opened without the owner's word on the transfer file",
  },
  {
    of: "E7",
    name: "a new company has reading on",
    edits: [
      [
        `${REPLY}/switch.ts`,
        "return (rows as { reading: boolean }[])[0]?.reading ?? false;",
        "return (rows as { reading: boolean }[])[0]?.reading ?? true;",
      ],
    ],
    check: [db("doc"), "is off for a brokerage nobody turned on"],
    want: "reading on for a new company",
  },
  // A person of two companies (SP-1): one line for what a soft switch keeps in the page, one for the tab left behind.
  {
    of: "E7",
    name: "the switch keeps what the company before had",
    edits: [
      [
        "src/app/(app)/settings/zalo/page.tsx",
        "key={view.owner}",
        'key="reading"',
      ],
    ],
    check: [unit("doi-san.test.tsx"), "the switch of another company"],
    want: "the switch remembers the company before",
  },
  {
    of: "E7",
    name: "a press does not say for whom its page was drawn",
    edits: [[`${M}/ui/inbox/inbox-api.ts`, "        [TAB_OWNER]: owner,\n", ""]],
    check: [SWITCH, "every call says for whom the page was drawn"],
    want: "the door cannot tell whose switch was pressed",
  },
  {
    of: "E7",
    name: "how a turn ended is said in another company",
    edits: toAnybody(
      `${M}/ui/reading-switch.tsx`,
      'import { useTell } from "./inbox/drafts";\n',
      "",
    ),
    check: [SWITCH, "an answer that comes once the page is the other one"],
    want: "told in another brokerage",
  },
  {
    of: "E11",
    name: "«Gửi lại» is not held as the list gets another height",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "      lines.observe(list);\n", ""]],
    check: [INBOX, "a press on its way there sends nothing, and the next one does"],
    want: "sent again by a press on its way to what stood there",
  },
  {
    of: "E11",
    name: "a list that grew for long is never held again",
    edits: [
      [
        `${M}/ui/inbox/conversation-pane.tsx`,
        "if (now - last >= OWN_PRESS_MS) began = now;",
        "if (last === -Infinity) began = now;",
      ],
    ],
    check: [INBOX, "a list that grew for long, stood still and grows again"],
    want: "sent again by a press on its way to what stood there",
  },
  {
    of: "E11",
    name: "the frame around a growing list is let go with it",
    edits: [
      [
        `${M}/ui/inbox/conversation-pane.tsx`,
        "    frame.observe(box.current);\n",
        "",
      ],
      [
        `${M}/ui/inbox/conversation-pane.tsx`,
        "      lines.observe(list);\n",
        "      lines.observe(list);\n      lines.observe(box.current);\n",
      ],
    ],
    check: [INBOX, "the frame around a list that never stops growing gets lower"],
    want: "sent again by a press on its way to another message",
  },
  {
    of: "E11",
    name: "«Gửi lại» is held for as long as the list grows",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "      if (now - began < HELD_MS) shown();\n", "      shown();\n"]],
    check: [INBOX, "a list that never stops growing does not keep it from being pressed"],
    want: "no press gets through any more",
  },
  {
    of: "E11",
    name: "how a claim ended is said in another company",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "tell({ message: claimWords(end, unit.unitCode) });",
        "notifyResult({ message: claimWords(end, unit.unitCode) });",
      ],
      [
        `${UI}/reply-block.tsx`,
        'import { LABELS } from "@/generated/labels";\n',
        'import { LABELS } from "@/generated/labels";\nimport { notifyResult } from "@/components/templates/notify";\n',
      ],
    ],
    check: [unit("khoi.test.tsx"), "says how a claim ended to whoever pressed: in another company by then"],
    want: "a unit of the company before is named",
  },
  {
    of: "E11",
    name: "that a suggestion was not set aside is said in another company",
    edits: toAnybody(
      `${UI}/use-reply.ts`,
      'import { ResultWords, useDrafts, useTell } from "../inbox/drafts";\n',
      'import { ResultWords, useDrafts } from "../inbox/drafts";\n',
    ),
    check: [unit("khoi.test.tsx"), "not set aside, and they are in another company by then"],
    want: "told in another company",
  },
  {
    of: "E4",
    name: "Today is read again for a press of the company before",
    edits: [[`${M}/ui/ask/ask-panel.tsx`, "    if (drafts.held) onPressed();", "    onPressed();"]],
    check: [unit("ngan.test.tsx"), "the answer comes once the page is another company"],
    want: "read again for a press of the company before",
  },
  // ---- E8 -------------------------------------------------------------------------------------------------------------
  {
    of: "E8",
    name: "the five tables have no rule by row",
    sql: ["suggestions", "records", "dismissals", "call_days", "switches"]
      .map((table) => `alter table owner_reply_${table} disable row level security;`)
      .join("\n"),
    check: [db("bang"), "every person × five tables"],
    want: "row level security missing",
  },
  // Between two brokerages. A list agent beside who leads a team there reads every conversation there is but for the company, and
  // what was recorded from it: one rule each. The messages stand behind the conversation too, the readings behind the unit kept.
  {
    // The row is found then, and the door answers «not yours» where it answers «not there» for an id that is nowhere.
    of: "E8",
    name: "the opening door tells the id of a conversation of the brokerage beside from one that is nowhere",
    sql: ANY_COMPANY("conversations", "read"),
    check: [db("doc"), "answered to the byte as one that is nowhere"],
    want: "told that it is there",
  },
  {
    of: "E8",
    name: "a conversation is read from the brokerage beside",
    sql: ANY_COMPANY("conversations", "read"),
    check: BESIDE,
    want: "read across companies: conversations",
  },
  {
    of: "E8",
    name: "the messages are read from the brokerage beside: the company alone",
    sql: ANY_COMPANY("conversation_entries", "read"),
    check: BESIDE,
    stays: true,
  },
  {
    of: "E8",
    name: "the messages are read from the brokerage beside: the conversation too",
    sql: `${ANY_COMPANY("conversation_entries", "read")}\n${ANY_COMPANY("conversations", "read")}`,
    check: BESIDE,
    want: "read across companies: conversations: conversation_entries",
  },
  {
    of: "E8",
    name: "what was recorded is read from the brokerage beside",
    sql: ANY_COMPANY("owner_reply_records", "read"),
    check: BESIDE,
    want: "read across companies: owner_reply_records",
  },
  ...layers({
    of: "E8",
    thing: "a reading is read from the brokerage beside",
    one: { what: "the company", sql: ANY_COMPANY("owner_reply_suggestions", "read") },
    two: {
      what: "the unit kept",
      sql: "drop policy owner_reply_suggestions_read_by_permission on owner_reply_suggestions;",
    },
    check: BESIDE,
    want: "read across companies: owner_reply_suggestions",
  }),
  ...layers({
    of: "E8",
    thing: "a call result is recorded from the brokerage beside",
    one: { what: "the company", sql: ANY_COMPANY("owner_reply_records", "insert") },
    two: { what: "the unit kept, and whose it is", rules: [RECORDED_BY(KEPT + OF_THIS_OWNER)] },
    check: BESIDE,
    want: "written across companies",
  }),
  // Nothing is written by either: what can be seen, and what is pinned, is that the person is told another reason. What the
  // database refuses by itself is asked of it below, and a record that is really written is the break after those.
  {
    of: "E8",
    name: "who does not keep the unit is not told so",
    edits: [KEEPER_ASKED],
    check: [db("ghi"), "a press with another unit"],
    want: "another reason is told: a colleague's unit",
  },
  {
    of: "E8",
    name: "who keeps a unit of another owner is told that they may not, and not that it changed",
    edits: [OWNER_ASKED],
    check: [db("ghi"), "a press with another unit"],
    want: "another reason is told: another owner's unit",
  },
  {
    of: "E8",
    name: "the database takes a record from who does not keep the unit",
    rules: [RECORDED_BY(KEPT)],
    check: [db("bang"), "one unit is recorded once"],
    want: "recorded on another listing",
  },
  {
    of: "E8",
    name: "the database takes a record on a unit of another owner",
    rules: [RECORDED_BY(OF_THIS_OWNER)],
    check: [db("bang"), "only of a unit of the owner who wrote"],
    want: "recorded on a unit of another owner",
  },
  // Row 18d leaves the hand-over of this row's two actions to these: at the door, and under the API role.
  {
    of: "E8",
    name: "a hand-over: the door records without asking who keeps the unit",
    edits: [KEEPER_ASKED],
    check: [db("ghi"), HANDED_OVER],
    want: "recorded by who keeps none",
  },
  ...layers({
    of: "E8",
    thing: "a hand-over: the old keeper is still shown the reply",
    one: { what: "by the rules of the database", sql: OWNERS_REMEMBERED },
    two: {
      what: "by the units the door reads",
      sql: FIRST_KEEPER,
      edits: [
        [
          "src/modules/listings/reply-units.ts",
          "where l.list_agent_user_id::text = current_setting('app.user_id', true)\n     and exists",
          `where ${KEEPS_OR_KEPT}\n     and exists`,
        ],
      ],
    },
    check: [db("ghi"), HANDED_OVER],
    want: "shown to who keeps the unit no more",
  }),
  {
    of: "E8",
    name: "a hand-over: a reply is read by whoever asks the database",
    sql: "drop policy owner_reply_suggestions_read_by_permission on owner_reply_suggestions;",
    check: [db("bang"), HANDED_OVER],
    want: "read by who keeps none",
  },
  {
    of: "E8",
    name: "a hand-over: the database still reads the reply to the old keeper",
    sql: OWNERS_REMEMBERED,
    check: [db("bang"), HANDED_OVER],
    want: "read by who keeps it no more",
  },
  {
    of: "E8",
    name: "a hand-over: the database still takes a record from the old keeper",
    sql: OWNERS_REMEMBERED,
    check: [db("bang"), HANDED_OVER],
    want: "recorded by who keeps it no more",
  },
  {
    of: "E8",
    name: "who does not keep the unit is answered as if nothing were refused",
    edits: [
      [
        `${REPLY}/record.ts`,
        'press.listingId))) throw new Stop("forbidden");',
        'press.listingId))) throw new Stop({ notRecorded: "not-keeper" } as unknown as PressAnswer);',
      ],
    ],
    check: [db("doc"), "somebody of the brokerage beside"],
    want: "recorded across companies",
  },
  ...layers({
    of: "E8",
    thing: "the unit the browser names is believed",
    one: {
      what: "that it is one of this owner's",
      edits: [
        [
          `${REPLY}/record.ts`,
          "const unit = units.find((one) => one.listingId === press.listingId);",
          "const unit = units.find((one) => one.listingId === press.listingId) ?? { version: press.version };",
        ],
      ],
    },
    two: {
      what: "that it was offered",
      edits: [
        [
          `${REPLY}/record.ts`,
          "const offer = offerOf(offers, press.listingId);",
          "const offer = offerOf(offers, press.listingId) ?? offerOf(offers, units[0]?.listingId ?? \"\");",
        ],
      ],
    },
    also: { edits: [OWNER_ASKED], rules: [RECORDED_BY(OF_THIS_OWNER)] },
    check: [db("ghi"), "a press with another unit"],
    want: "recorded on another listing: another owner's unit",
  }),
  {
    // Whom a conversation is given to finds no suggestion in it, so the press ends at «no such suggestion» where the code no
    // longer asks who keeps the unit.
    of: "E8",
    name: "whom the conversation is given to is not told that they do not keep the unit",
    edits: [KEEPER_ASKED],
    check: [db("noi-zl3"), "ZL-3, 074"],
    want: "a non-keeper is told another reason",
  },
  {
    of: "E8",
    name: "whom the conversation is given to does not read what was recorded",
    rules: [
      [
        "luat",
        "owner_reply_records_read_by_permission",
        "\n               or (conversation_id, listing_id) in (select u.conversation_id, u.listing_id from app.conversation_units() u (conversation_id, listing_id))",
        "",
      ],
    ],
    check: [db("bang"), "whom the conversation is given to reads what was recorded"],
    want: "assignee cannot see the record",
  },
  {
    of: "E8",
    name: "the note of the call comes with what was recorded",
    edits: [
      [
        `${REPLY}/store.ts`,
        "r.recorded_at as at, r.to_seq::text as under`;",
        "r.recorded_at as at, r.to_seq::text as under, (select c.note from owner_calls c where c.id = r.call_id) as note`;",
      ],
    ],
    check: [db("ghi"), "«Tăng giá» from the message"],
    want: "call note leaked",
  },
  {
    of: "E8",
    name: "a team lead is refused by the name of the role",
    edits: [
      [
        `${REPLY}/store.ts`,
        '  if (units.length === 0) return "forbidden";\n',
        `  const { rows: roles } = await client.query("select app.allowed('viewConversations') as may");
  if (units.length === 0 || (roles as { may: string }[])[0]?.may === "company") return "forbidden";
`,
      ],
      // What the test reads of a refusal is no suggestion at all.
      [
        "tests/db/goi-y-tra-loi-world.ts",
        "  view === null ? [] : view.offers.kind",
        "  !view ? [] : view.offers.kind",
      ],
    ],
    check: [db("doc"), "nobody without a unit of this owner"],
    want: "keeper refused by role",
  },
  {
    of: "E8",
    name: "a locked conversation is read",
    edits: [[`${REPLY}/store.ts`, "  if (talk.locked) return NOTHING;\n", ""]],
    check: [db("doc"), "nothing in a conversation that may not be the owner's"],
    want: "suggested in a locked conversation",
  },
  // ---- E9 -------------------------------------------------------------------------------------------------------------
  {
    of: "E9",
    name: "a failure is logged with what was sent",
    edits: [
      [
        `${REPLY}/ask.ts`,
        "    say(outcomeOf(err, signal), paid ? err : undefined);\n",
        '    say(outcomeOf(err, signal), paid ? err : undefined);\n    console.warn("[tra-loi-chu-nha] failed", JSON.stringify(request));\n',
      ],
    ],
    check: [unit("goi-may.test.ts"), "writes no word of a message or of the answer anywhere"],
    want: "message text in log",
  },
  {
    of: "E9",
    name: "the reading stays when the owner is erased",
    sql: "alter table owner_reply_suggestions drop constraint owner_reply_suggestions_conversation;",
    check: [db("bang"), "takes the readings, the records and who set them aside"],
    want: "still linked to a person",
  },
  // ---- E11 ------------------------------------------------------------------------------------------------------------
  {
    of: "E11",
    name: "a sentence of the table says something else",
    edits: [
      [
        `${UI}/copy.ts`,
        "vừa đổi. Xem lại ${NOUN} rồi ghi.`",
        "vừa đổi. Tải lại trang.`",
      ],
    ],
    check: [unit("khoi.test.tsx"), "every row of the state table > changed"],
    want: "state sentence differs",
  },
  {
    of: "E11",
    name: "a suggestion takes the focus as it comes",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        '      <Press onPress={() => press(offer)} opens={offer.press === "review"}>\n',
        '      <Press onShown={takeFocus} onPress={() => press(offer)} opens={offer.press === "review"}>\n',
      ],
    ],
    check: [unit("khoi.test.tsx"), "is not taken by a suggestion that comes"],
    want: "focus stolen",
  },
  {
    of: "E11",
    name: "what was recorded takes the focus from who writes",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "    if (fresh && focusIsLost()) place.current?.focus();\n",
        "    if (fresh) place.current?.focus();\n",
      ],
    ],
    check: [unit("khoi.test.tsx"), "stays with a person who writes meanwhile"],
    want: "focus stolen",
  },
  // What a person wrote in the panel «Sửa», when the conversation closes or moves under it.
  {
    of: "E11",
    name: "what was written in the panel goes with the conversation",
    edits: [[`${UI}/reply-feed.ts`, "    this.words?.type({\n", "    void ({\n"]],
    check: [unit("khoi.test.tsx"), "the conversation goes: what they wrote is left"],
    want: "typed words lost",
  },
  {
    of: "E11",
    name: "signed out, the words of the panel are not shown to copy",
    edits: [
      [
        `${M}/ui/inbox/drafts.tsx`,
        "      .filter(({ key, text, unsure }) => unsure || this.opened.get(key) !== text);",
        '      .filter(({ key }) => !key.startsWith("result-"));',
      ],
    ],
    check: [INBOX, "the session ends: only the price is left"],
    want: "typed words lost",
  },
  {
    of: "E11",
    name: "no keeper any more, the words of the panel are not shown to copy",
    edits: [
      [`${M}/ui/inbox/inbox-screen.tsx`, "            <LeftResults conversationId={open.id} />\n", ""],
    ],
    check: [INBOX, "the conversation is not theirs any more"],
    want: "typed words lost",
  },
  {
    of: "E11",
    name: "signed out in another tab, what was written in the panel stays",
    edits: [
      [
        `${M}/ui/inbox/drafts.tsx`,
        "onSessionChanged(() => setHeld((now) => new Drafts(now.owner)))",
        "onSessionChanged(() => setHeld((now) => Object.assign(new Drafts(now.owner), { texts: new Map(now.texts) })))",
      ],
    ],
    check: [INBOX, "signed out in another tab: it is gone"],
    want: "words of another session",
  },
  {
    of: "E11",
    name: "the next person sees what was written in the panel",
    edits: [
      [`${M}/ui/inbox/drafts.tsx`, "  if (held.owner !== owner) setHeld(new Drafts(owner));\n", ""],
    ],
    check: [INBOX, "the next person does not see it"],
    want: "words of another person",
  },
  {
    of: "E11",
    name: "the door that records names no fault of its own",
    edits: [[`${M}/reply-http.ts`, "mayBeKept ? answer : named(answer)", "answer"]],
    check: [`${M}/reply-http.test.ts`, "a fault of the server is named"],
    want: "a fault of ours goes unnamed",
  },
  {
    of: "E11",
    name: "a fault as the press is stored gets a name",
    edits: [[`${M}/reply-http.ts`, "mayBeKept ? answer : named(answer)", "named(answer)"]],
    check: [`${M}/reply-http.test.ts`, "the connection falls as the press is stored"],
    want: "claims to know what became of it",
  },
  {
    of: "E5",
    name: "stored, and the door says that it was not",
    edits: [[`${M}/reply-http.ts`, "mayBeKept ? answer : named(answer)", "named(answer)"]],
    check: [db("ghi"), "stored, and the answer of the database lost"],
    want: "claims to know what became of it",
  },
  {
    of: "E11",
    name: "two presses share what is known of one",
    edits: [
      [`${M}/reply-http.ts`, "    let mayBeKept = false;\n", ""],
      [
        `${M}/reply-http.ts`,
        "  const { ask, now } = deps;\n",
        "  const { ask, now } = deps;\n  let mayBeKept = false;\n",
      ],
    ],
    check: [`${M}/reply-http.test.ts`, "two presses at once"],
    want: "a fault of ours goes unnamed",
  },
  {
    of: "E11",
    name: "an answer with no name is taken for a failure of ours",
    edits: [
      [
        `${UI}/reply-feed.ts`,
        '(answer.why === "offline" || answer.why === "error")',
        'answer.why === "offline"',
      ],
    ],
    check: [unit("khoi.test.tsx"), "unheard: not known to be recorded"],
    want: "claims what nobody knows",
  },
  {
    of: "E11",
    name: "signed out while it is saved, nobody says that it is not known",
    edits: [[`${UI}/reply-feed.ts`, "    words?.sent();\n", ""]],
    check: [unit("khoi.test.tsx"), "the session ends while it is saved: nobody knows"],
    want: "claims what nobody knows",
  },
  {
    of: "E11",
    name: "signed out before it is saved, the panel closes on what was written",
    edits: [[`${UI}/reply-feed.ts`, 'return { kind: "expired" };', 'return { kind: "told" };']],
    check: [unit("khoi.test.tsx"), "the session ends before it is saved"],
    want: "the panel closed on what was written",
  },
  {
    of: "E11",
    name: "not recorded, what was written does not stand under the reason",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "under === lastIn && unitOf(first!.key).listingId !== elsewhere?.listingId",
        "!lastIn && unitOf(first!.key).listingId !== elsewhere?.listingId",
      ],
    ],
    check: [unit("khoi.test.tsx"), "not recorded, newer"],
    want: "typed words lost",
  },
  {
    of: "E11",
    name: "opening the panel again throws away what waits to be copied",
    edits: [
      [`${M}/ui/inbox/drafts.tsx`, "      if (!text && !this.wrote.has(key)) continue;\n", ""],
    ],
    check: [unit("khoi.test.tsx"), "stays when the panel is opened again"],
    want: "opening the panel again loses the words before",
  },
  {
    of: "E11",
    name: "what the machine filled in is kept as if the person wrote it",
    edits: [
      [
        "src/modules/listings/ui/record-parts/call-result.tsx",
        '    price: priceText.trim() === startPrice ? "" : priceText.trim(),',
        "    price: priceText.trim(),",
      ],
    ],
    check: [unit("khoi.test.tsx"), "what the panel was filled in with is nobody's words"],
    want: "kept what nobody wrote",
  },
  {
    of: "E11",
    name: "the words left do not say of which unit",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "        const name = `${WRITTEN[pane]} · ${unitCode}`;",
        "        const name = WRITTEN[pane];",
      ],
    ],
    check: [unit("khoi.test.tsx"), "two units: each says which it is of"],
    want: "nobody can tell of which unit",
  },
  {
    of: "E11",
    name: "recording one unit takes the words written for another",
    edits: [
      [
        `${M}/ui/inbox/drafts.tsx`,
        "    if (recorded) this.letGo();",
        "    if (recorded) for (const { key } of this.drafts.left()) this.drafts.write(key, '');",
      ],
    ],
    check: [unit("khoi.test.tsx"), "two units: each says which it is of"],
    want: "recording one unit loses the words of another",
  },
  {
    of: "E11",
    name: "no button lets the words go",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "words.forEach(({ key }) => drafts.write(key, \"\"))",
        "undefined",
      ],
    ],
    check: [unit("khoi.test.tsx"), "a button lets it go"],
    want: "no way to let it go",
  },
  {
    of: "E11",
    name: "back in the conversation, nobody says that it is not known",
    edits: [
      [
        `${UI}/reply-block.tsx`,
        "words.some(({ unsure }) => unsure)",
        "words.length < 0",
      ],
    ],
    check: [unit("khoi.test.tsx"), "left while it is saved, then back"],
    want: "does not say that nobody knows",
  },
  {
    of: "E11",
    name: "a late answer takes what was written since",
    edits: [
      [
        `${M}/ui/inbox/drafts.tsx`,
        "      if (this.drafts.read(key) === text) this.drafts.write(key, \"\");",
        "      if (text) this.drafts.write(key, \"\");",
      ],
    ],
    check: [unit("khoi.test.tsx"), "left while it is saved, then back"],
    want: "a late answer took what was written since",
  },
  {
    of: "E11",
    name: "not ready, then let go: the words stay",
    edits: [
      [
        `${UI}/reply-feed.ts`,
        '      this.sent = end.kind === "told";\n',
        "",
      ],
    ],
    check: [unit("khoi.test.tsx"), "the unit is not ready, then it is let go"],
    want: "kept what was let go",
  },
  {
    of: "E11",
    name: "the answer to one press takes the words of the next",
    edits: [[`${M}/ui/inbox/drafts.tsx`, '      if (this.drafts.read(key) === text) this.drafts.write(key, "");', '      if (text) this.drafts.write(key, "");']],
    check: [unit("khoi.test.tsx"), "saved anew before the first answer comes"],
    want: "the answer to another press took these words",
  },
  {
    of: "E11",
    name: "the answer to one press says that the next is known",
    edits: [[`${M}/ui/inbox/drafts.tsx`, "    if (this.doubted.get(key) === text) this.doubted.delete(key);", "    if (text) this.doubted.delete(key);"]],
    check: [unit("khoi.test.tsx"), "saved anew before the first answer comes"],
    want: "the answer to another press took these words",
  },
  {
    of: "E11",
    name: "a result is changed after it was sent",
    edits: [
      [
        "src/modules/listings/ui/record-parts/call-result.tsx",
        "              if (busy) return;\n              setPriceText(e.target.value);",
        "              setPriceText(e.target.value);",
      ],
    ],
    check: [unit("khoi.test.tsx"), "written on while it is saved"],
    want: "changed after it was sent",
  },
  {
    of: "E11",
    name: "the browser keeps the day of a sale",
    edits: [["src/modules/listings/ui/record-parts/call-result.tsx", '              type="date"\n              autoComplete="off"\n', '              type="date"\n']],
    check: [unit("khoi.test.tsx"), "the browser is asked to remember nothing"],
    want: "kept by the browser",
  },
  {
    of: "E11",
    name: "the browser keeps the words left to copy",
    edits: [[`${M}/ui/inbox/left-words.tsx`, 'readOnly autoComplete="off"', 'readOnly']],
    check: [unit("khoi.test.tsx"), "the browser is asked to remember nothing"],
    want: "kept by the browser",
  },
];
