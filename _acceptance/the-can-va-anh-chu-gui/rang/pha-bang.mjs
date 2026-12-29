// Every way of getting this row wrong that evals.yaml names under «Chiều đỏ», as a change to the product, the test that has to see it
// and the words it has to say: those the assertion that guards carries, and no other of that test. `want: null` is the other half of a harm that two layers hold: with one of them gone the harm is
// still blocked, so the test has to stay green, and the line with every layer gone has to turn it red.
import { existsSync } from "node:fs";

import { SQL } from "./di-tru.ts";

const fn = (name) => `function app.${name}`;
const db = (name) => `tests/db/the-can-anh-${name}.db.test.ts`;
const M = "src/modules/messaging";
const UI = `${M}/ui/inbox`;
const CARD = `${M}/card-store.ts`;
const PHOTOS = "src/modules/listings/photos-server.ts";
const READER = "src/lib/pictures/read.ts";
const HARM = db("hai-lop");
const INVITE = "tests/db/giao-quyen-tim-moi.db.test.ts";
const EVERY_REASON = "still refuses for every reason of the rows before it, in their order";
const THIS_ROW = "stands in each of the four once every migration has run";
const SOURCE = db("nguon");
const MESSAGE = db("tin");
const LINE = db("anh");
const DOORS = db("cua");
// The test of row ZL-3: what everybody is told of one conversation, and what the two fields of this row say to one reader alone.
const SAME_ANSWER = "tests/db/giao-man.db.test.ts";
const PRESS_TO_ALL = [
  `${M}/conversation-store.ts`,
  "case when e.author_user_id::text = current_setting('app.user_id', true) then e.request_id::text end as press",
  "e.request_id::text as press",
];
const LOST = `${UI}/photo-group-lost.test.tsx`;
const GROUP = `${UI}/photo-group.test.tsx`;
const WRITE = `${UI}/write-box.test.tsx`;
const CARD_LOST = `${UI}/card-lost.test.tsx`;
const KEPT = `${UI}/kept-press.test.ts`;
const RULE = `${UI}/press-rule.test.ts`;
const ASKED = "tests/nhan-chu-nha-ngan.test.tsx";
const ERASE_BOX = "src/modules/contacts/ui/erase-dialog.tsx";
const ERASE_LIST = "src/modules/contacts/ui/erase-photos.test.tsx";
const GONE = db("da-go");
const LEFT = db("roi-kho");
const GONE_KEYS = "photo_keys_of_removed_contact";
const BESIDE = ["tests/db/giao-san-khac.db.test.ts", "one who works at both is told of"];

// Row ZL-8 forgets a press as well, where its message is drawn: once that row is in the tree, only both gone let the press live on.
const DRAWN = `${M}/ui/send/known-presses.ts`;
const FORGOTTEN_WHEN_DRAWN = existsSync(new URL(`../../../${DRAWN}`, import.meta.url))
  ? [[DRAWN, "if (ids) forgetPresses(", "if (!ids) forgetPresses("]]
  : [];

// Row ZL-8a moves who is in charge of a conversation into a function of its own, sentence and all.
const STANDS = "db/migrations/083_dau_khach_trong_hop_thu.sql";
const IN_CHARGE = existsSync(new URL(`../../../${STANDS}`, import.meta.url))
  ? "messaging_stands"
  : "messaging_in_charge";

// Every rule of the rows asks this one function whose a unit is.
const KEPT_BY_ALL = [
  fn("listing_kept_by_me"),
  "(l.list_agent_user_id)::text = current_setting('app.user_id', true)",
  "true",
];
const NOT_THEIRS = "who does not keep the unit, sends no card of it";

/** A harm that several layers hold: each alone has to be enough, and with all of them gone it has to be seen. */
const layers = (of, harm, want, check, parts) => [
  ...Object.entries(parts).map(([name, edits]) => ({
    of,
    name: `${harm}: without ${name} still blocked`,
    want: null,
    edits,
    check,
  })),
  {
    of,
    name: `${harm}: without ${Object.keys(parts).join(" and ")}`,
    want,
    edits: Object.values(parts).flat(),
    check,
  },
];

const FROM_CALLER = [
  [
    `${M}/photos-http.ts`,
    "z.strictObject({ listing: Id })",
    'z.object({ listing: Id, tab: z.enum(["Private", "Public"]).optional() })',
  ],
];
const TO_THE_TAB = [
  [
    `${M}/photo-store.ts`,
    "{ listing, full, thumb }: {",
    '{ listing, full, thumb, tab = "Private" }: { tab?: "Private" | "Public";',
  ],
  [`${M}/photo-store.ts`, 'listing, "Private", full', "listing, tab, full"],
];
const PUBLIC_IN_USE = "p.permission = 'Public' and p.removed_at is null and l.removed_at is null";
const GOES_WITH_UNIT =
  "where p.listing_id = new.id and (p.source_key is not null or p.sender_erased)";
const PERSON_FIRST = "the person first, then the unit";
const REMOVAL_WAITS = "the person is being erased while the unit is removed";
const ELSEWHERE = [HARM, "the same person at another company"];
const AFTER_PRESS = "after the press: it does not go";

/** @type {{ of: string, name: string, want: string | null, edits: [string, string, string][], check: [string, string] }[]} */
export const BREAKS = [
  {
    of: "E1",
    name: "the number of the unit in the text of the card",
    want: "internal field in card",
    edits: [
      [
        "src/modules/sharing/unit-card.ts",
        "const text = copy!.copyText;",
        'const text = `${listing.unitNumber ?? ""} ${copy!.copyText}`;',
      ],
    ],
    check: ["src/modules/sharing/unit-card.test.ts", "does not move with any internal field"],
  },
  {
    of: "E1",
    name: "the chat writes the text of a card itself",
    want: "second redaction rule",
    edits: [
      [
        CARD,
        "const card = unitCard(read, words);",
        'const card = { text: `${read.listing.livingArea} m²`, digest: "" };',
      ],
    ],
    check: ["tests/the-can-anh-mot-luat.test.ts", "the chat builds no text of a unit"],
  },
  {
    of: "E2",
    name: "the card on the box goes into a note",
    want: "card in a note",
    edits: [
      [`${UI}/write-box.tsx`, "const card = note ? null : chosen;", "const card = chosen;"],
      [
        `${UI}/write-box.tsx`,
        "note && onNote ? onNote(text)",
        "note && onNote ? onNote(card ? withCard(text, card.text) : text)",
      ],
    ],
    check: [`${UI}/write-box.test.tsx`, "a note never has one"],
  },
  ...layers("E2", "one press, two messages", "sent twice", [HARM, "one press is one message"], {
    "the look for the press": [[CARD, "  if (before) return before;\n", ""]],
    "the id of the request in the database": [
      [
        fn("messaging_place_task"),
        "if found then\n    if v_task.requested_by",
        "if false then\n    if v_task.requested_by",
      ],
      [SQL, "  constraint conversation_entries_one_request unique (company_id, request_id),\n", ""],
      [
        SQL,
        "create unique index messaging_tasks_one_request",
        "create index messaging_tasks_one_request",
      ],
    ],
  }),
  // Row ZL-5 breaks the same line; this row reads a message in another way, so that break no longer fits.
  {
    of: "E2",
    name: "a question about a removed unit reads as a plain message",
    want: "a question about a removed unit reads as a plain message",
    edits: [[`${M}/conversation-store.ts`, "...(row.listing && {", "...(asked && {"]],
    check: [LEFT, "a question about it says so"],
  },
  {
    of: "E2",
    name: "one unit that went in a card keeps every other unit of its import",
    want: "the other units of the import stayed",
    edits: [
      [
        "src/modules/listings/create.ts",
        "where l.id = v_id and l.version = 1",
        "where l.id = v_id and false and l.version = 1",
      ],
    ],
    check: [LEFT, "its import is undone"],
  },
  // Two moments, a guard for each: neither stands in for the other.
  {
    of: "E3",
    name: "the text that was looked at is not compared at the press",
    want: "sent a card nobody saw: changed before the press",
    edits: [
      [CARD, "if (card && card.digest !== now.shown.digest)", "if (card && card.digest === null)"],
    ],
    check: [HARM, "the card that goes is the card that was looked at"],
  },
  {
    of: "E3",
    name: "the service takes the message without asking of the unit",
    want: "sent a card nobody saw: changed after the press",
    edits: [
      [
        fn("messaging_refusal"),
        "if v_talk.id is not null and p_kind = 'send-text' and p_task is not null then",
        "if false then",
      ],
    ],
    check: [HARM, "the card that goes is the card that was looked at"],
  },
  // The bodies this row shares with others, copied again without its lines.
  ...[
    [
      "E3",
      "messaging_refusal is copied again without the unit",
      "copied short: the refusal of a unit is not asked",
      [[fn("messaging_refusal"), "return v_unit;", "null;"]],
    ],
    [
      "E3",
      "messaging_refusal asks of the unit after «not-allowed»",
      "copied out of order",
      [
        [
          fn("messaging_refusal"),
          "if v_talk.id is not null and p_kind = 'send-text' and p_task is not null then",
          "if v_talk.id is null then return 'not-allowed'; end if;\n    if v_talk.id is not null and p_kind = 'send-text' and p_task is not null then",
        ],
      ],
    ],
    [
      "E4",
      "messaging_store_message is copied again without the words of a photo",
      "copied short: what a photo carries is not stored",
      [
        [
          fn("messaging_store_message"),
          "picture_large, caption, photo_set",
          "picture_large, photo_set",
        ],
        [fn("messaging_store_message"), ", v_picture ->> 'caption',", ","],
      ],
    ],
    [
      "E8",
      "erase_photos_by_source is copied again without its mark",
      "copied short: a photo that stays forgets that its sender was erased",
      [
        [
          fn("erase_photos_by_source"),
          "sender_erased = (p.permission = 'Public' and p.removed_at is null and l.removed_at is null),",
          "",
        ],
      ],
    ],
    [
      "E7",
      "photos_by_source is copied again without the right of a list agent",
      "copied short: the unit is named to who is no list agent any more",
      [
        [
          fn("photos_by_source"),
          "and (select app.allowed('addPhotoFromConversation')) = 'own' then",
          "then",
        ],
      ],
    ],
  ].map(([of, name, want, edits]) => ({ of, name, want, edits, check: [HARM, THIS_ROW] })),
  {
    of: "E3",
    name: "messaging_refusal is copied again without the account of the conversation",
    want: "copied short: a reason to refuse is lost",
    edits: [
      [
        fn("messaging_refusal"),
        "    elsif v_talk.account <> p_channel.account then\n      return 'old-account';\n",
        "",
      ],
    ],
    check: [HARM, EVERY_REASON],
  },
  {
    of: "E3",
    name: "messaging_refusal is copied again without one of two reasons that answer the same",
    want: "copied short: a reason to refuse is lost",
    edits: [
      [
        fn("messaging_refusal"),
        "    if app.messaging_ground(v_talk.id) is null then\n      return 'locked';\n    end if;\n",
        "",
      ],
    ],
    check: [HARM, EVERY_REASON],
  },
  {
    of: "E3",
    name: "messaging_refusal is copied again without the question of row ZL-5 about its unit",
    want: "copied short: a reason to refuse is lost",
    edits: [[fn("messaging_refusal"), "return 'unit-moved';", "null;"]],
    check: [HARM, EVERY_REASON],
  },
  // The two rules of row ZL-3 on who is invited: the question is left out of the copy, or one half of what it asks is.
  {
    of: "E3",
    name: "messaging_refusal is copied again without asking whether this is surely the owner",
    want: "copied short: a reason to refuse is lost",
    edits: [
      [
        fn("messaging_refusal"),
        "case when app.messaging_not_surely_owner(v_talk) then 'locked' end",
        "null",
      ],
    ],
    check: [HARM, EVERY_REASON],
  },
  {
    of: "E3",
    name: "somebody a call set aside is invited again",
    want: "an invitation reached somebody set aside",
    edits: [
      [
        fn("messaging_not_surely_owner"),
        "app.messaging_set_aside(p_talk, (p_talk).contact_id)\n      or (",
        "(",
      ],
    ],
    check: [
      INVITE,
      "an invitation that still waited is refused when Zalo comes for it, and the owner can be invited",
    ],
  },
  {
    of: "E3",
    name: "somebody who may not be the owner is invited",
    want: "invited a person in doubt",
    edits: [
      [fn("messaging_not_surely_owner"), "app.messaging_ground((p_talk).id) is null", "false"],
    ],
    check: [
      INVITE,
      "nobody invites the person of a merge that is not settled; the keeper's lookup that settles it opens it",
    ],
  },
  {
    of: "E3",
    name: "the words of a card go alone, and nobody looks at the unit",
    want: "the words of a card went alone",
    edits: [[CARD, "return rows.length > 0;", "return rows.length < 0;"]],
    check: [DOORS, "its words alone, as an older tab sends them"],
  },
  {
    of: "E3",
    name: "a press stored before the rule is refused with it",
    want: "a stored press is refused",
    edits: [
      [
        CARD,
        "(await pressedBefore(client, who, conversationId, written.requestId)) ?? {",
        "(null as EntryView | null) ?? {",
      ],
    ],
    check: [DOORS, "a press stored before is told of its message"],
  },
  {
    of: "E3",
    name: "the screen says nothing of what to do with the words of a card",
    want: "nothing says to attach the unit",
    edits: [[`${UI}/write-box.tsx`, 'done.why === "has-units" && cards', "false && cards"]],
    check: [`${UI}/inbox-screen.test.tsx`, "words that are those of a message with a unit"],
  },
  {
    of: "E3",
    name: "the unit is not asked for again after its text was built",
    want: "changed after its text was built",
    edits: [
      [
        CARD,
        "const late = await refusal(client, unit, now.mark);",
        "const late = null as CardStop | null;",
      ],
    ],
    check: [`${M}/card-store.test.ts`, "changed between the look and the press"],
  },
  {
    of: "E3",
    name: "the service compares no mark",
    want: "granted although the unit may not go",
    edits: [[fn("unit_card_listing_refusal"), "is distinct from left(p_mark, 32)", "is null"]],
    check: [MESSAGE, AFTER_PRESS],
  },
  {
    of: "E3",
    name: "the question of the service, without the company",
    want: "a card of another company is spoken of",
    edits: [
      [
        fn("unit_card_refusal_at_grant"),
        "where c.company_id = p_company and c.entry_id = p_entry",
        "where c.entry_id = p_entry",
      ],
    ],
    check: [MESSAGE, "is not spoken of"],
  },
  {
    of: "E3",
    name: "the question of the service answers for a message to anybody",
    want: "how a unit stands is told of somebody else's message",
    edits: [
      [
        fn("unit_card_listing_refusal"),
        "o.listing_id = p_listing and o.contact_id = p_contact",
        "o.listing_id = p_listing",
      ],
    ],
    check: [MESSAGE, "only a message to the owner of the unit"],
  },
  {
    of: "E3",
    name: "a column of the unit the question may not read",
    want: "other columns of a unit are read",
    edits: [
      [
        SQL,
        "grant select (list_price, legal_status,",
        "grant select (list_price, list_agent_full_name, legal_status,",
      ],
    ],
    check: [MESSAGE, "reads these columns of a unit"],
  },
  {
    of: "E3",
    name: "the mark of a unit of another company",
    want: "a unit of another company has a mark",
    edits: [
      [
        fn("unit_card_mark"),
        "where l.id = p_listing and l.company_id = p_company and l.removed_at is null;",
        "where l.id = p_listing and l.removed_at is null;",
      ],
    ],
    check: [MESSAGE, "the functions themselves"],
  },
  {
    of: "E3",
    name: "why a unit of another company may not go",
    want: "a unit of another company is looked at",
    edits: [
      [
        fn("unit_card_listing_refusal"),
        "and l.company_id = p_company and l.removed_at is null and l.list_agent",
        "and l.removed_at is null and l.list_agent",
      ],
    ],
    check: [MESSAGE, "the functions themselves"],
  },
  {
    of: "E3",
    name: "a list agent of another company counts",
    want: "a role in another company counts",
    edits: [
      [
        fn("unit_card_listing_refusal"),
        "where m.company_id = p_company and m.user_id",
        "where m.user_id",
      ],
    ],
    check: [MESSAGE, "the functions themselves"],
  },
  {
    of: "E3",
    name: "the cards of another company are read",
    want: "a card of another company is read",
    edits: [
      [
        "policy conversation_cards_read on conversation_cards",
        "using (company_id = app.current_company_id())",
        "using (true)",
      ],
    ],
    check: [MESSAGE, "the rule of the company alone"],
  },
  {
    of: "E3",
    name: "a column comes to the unit and nobody asks whether the card shows it",
    want: "a column of the unit was not tried",
    edits: [
      [
        fn("unit_card_listing_mark"),
        "create function",
        "alter table listings add column balcony text;\ncreate function",
      ],
    ],
    check: [MESSAGE, "wherever the text or the right to send moves"],
  },
  {
    of: "E3",
    name: "a card is written for another company",
    want: "a card is written for another company",
    edits: [
      [
        "policy conversation_cards_insert on conversation_cards",
        "with check (company_id = app.current_company_id())",
        "with check (true)",
      ],
    ],
    check: [MESSAGE, "the rule of the company alone"],
  },
  {
    of: "E4",
    name: "a redirect is followed",
    want: "left the picture hosts",
    edits: [[READER, 'redirect: "manual"', 'redirect: "follow"']],
    check: ["src/lib/pictures/read.test.ts", "the call follows no redirect"],
  },
  {
    of: "E4",
    name: "any host is called",
    want: "left the picture hosts",
    edits: [
      [READER, "return hosts.some((h) =>", "return [url, ...hosts].some((h) => h === url ||"],
    ],
    check: ["src/lib/pictures/read.test.ts", ": no call, failed"],
  },
  ...layers(
    "E4",
    "a card of a unit somebody else keeps",
    "a card of a unit that is not theirs went out",
    [HARM, NOT_THEIRS],
    {
      "the question whether it may go": [
        [fn("unit_card_listing_refusal"), " and l.list_agent_user_id = p_user\n", "\n"],
      ],
      "the rule of the rows": [KEPT_BY_ALL],
    },
  ),
  ...layers(
    "E4",
    "a photo into a unit somebody else keeps",
    "a photo went into a unit that is not theirs",
    [HARM, NOT_THEIRS],
    {
      "the look at the unit that is held": [
        [
          "src/modules/listings/my-units.ts",
          "l.list_agent_user_id::text = current_setting('app.user_id', true)\n  and exists",
          "exists",
        ],
        [PHOTOS, '"and list_agent_user_id = $2"', '"and $2::text is not null"'],
      ],
      "the rule of the rows": [KEPT_BY_ALL],
    },
  ),
  ...layers(
    "E4",
    "a photo for a stranger",
    "picture read by a stranger",
    [HARM, "whoever may not read the conversation"],
    {
      "the question who may see the person": [
        [
          `${M}/photo-store.ts`,
          "and exists (select from app.conversation_people() p",
          "and (select count(*) >= 0 from app.conversation_people() p",
        ],
      ],
      "the rules of the rows": [
        [
          "policy conversations_read_by_permission on conversations",
          "using (((select",
          "using (true or ((select",
        ],
        [
          "policy conversation_entries_read_by_permission on conversation_entries",
          "using (conversation_id in",
          "using (true or conversation_id in",
        ],
      ],
    },
  ),
  ...layers(
    "E5",
    "the mark of a photo at another company",
    "a mark of another company is read",
    ELSEWHERE,
    {
      "the rule of the company": [
        [
          "policy conversation_photos_read on conversation_photos",
          "using (company_id = app.current_company_id())",
          "using (true)",
        ],
      ],
      "the rule by the message": [
        [
          "policy conversation_photos_read_by_permission on conversation_photos",
          "using (exists (select from conversation_entries e where e.id = entry_id))",
          "using (true)",
        ],
      ],
    },
  ),
  ...layers(
    "E5",
    "a mark written from another company",
    "a mark is written for another company",
    ELSEWHERE,
    {
      "the rule of the company": [
        [
          "policy conversation_photos_insert on conversation_photos",
          "with check (company_id = app.current_company_id())",
          "with check (true)",
        ],
      ],
      "the rule by the message and the unit": [
        [
          "policy conversation_photos_insert_by_permission on conversation_photos",
          "and exists (select from conversation_entries e join",
          "and true or exists (select from conversation_entries e join",
        ],
      ],
    },
  ),
  ...layers(
    "E7",
    "a photo called gone from another company",
    "a photo of another company is called gone",
    ELSEWHERE,
    {
      "the rule of the company": [
        [
          "policy conversation_entries_update on conversation_entries",
          "using (company_id = app.current_company_id()) with check (company_id = app.current_company_id())",
          "using (true) with check (true)",
        ],
      ],
      "the rule by the conversation": [
        [
          "policy conversation_entries_update_by_permission on conversation_entries",
          "picture_gone_at is null and conversation_id in (select c.id from conversations c)",
          "picture_gone_at is null",
        ],
        [
          "policy conversation_entries_update_by_permission on conversation_entries",
          "picture_gone_at is not null and conversation_id in (select c.id from conversations c)",
          "picture_gone_at is not null",
        ],
      ],
    },
  ),
  ...layers(
    "E5",
    "the same photo twice",
    "duplicate photo",
    [HARM, "one photo of a message is once in a unit"],
    {
      "the look for the photo": [
        [PHOTOS, "  if (origin) await refuseAgain(client, listingId, origin.key);\n", ""],
      ],
      "the index of the database": [
        [
          SQL,
          "create unique index listing_photos_one_source",
          "create index listing_photos_one_source",
        ],
      ],
    },
  ),
  {
    of: "E5",
    name: "the table takes a second one in use",
    want: "the table takes the same photo twice",
    edits: [
      [
        SQL,
        "create unique index listing_photos_one_source",
        "create index listing_photos_one_source",
      ],
    ],
    check: [SOURCE, "the table itself refuses a second one in use"],
  },
  ...layers(
    "E5",
    "the caller names the tab",
    "public photo from chat",
    [HARM, "no photo of a message comes into the tab for customers"],
    {
      "the closed form": FROM_CALLER,
      "the tab written in the code": TO_THE_TAB,
    },
  ),
  // The three places that say who has a conversation. One person works at both companies, so only the company they have open keeps
  // the two apart.
  {
    of: "E5",
    name: "whom a conversation may be given to, of every company",
    want: "somebody of the other company is offered",
    edits: [
      [
        fn("messaging_people"),
        "where m.company_id = p_company and m.locked_at is null",
        "where m.locked_at is null",
      ],
    ],
    check: BESIDE,
  },
  {
    of: "E5",
    name: "the conversations of every company are told of",
    want: "a conversation of the other company is told of",
    edits: [
      [
        fn("readable_conversations"),
        "where v.company_id = app.current_company_id() and app.allowed('viewConversations') = 'company'",
        "where app.allowed('viewConversations') = 'company'",
      ],
    ],
    check: BESIDE,
  },
  {
    of: "E5",
    name: "who has a conversation, by their name at every company",
    want: "called as they are at the other company",
    edits: [
      [
        fn("conversation_people"),
        "on m.user_id = g.user_id and m.company_id = app.current_company_id()",
        "on m.user_id = g.user_id",
      ],
    ],
    check: BESIDE,
  },
  {
    of: "E5",
    name: "where a photo is, asked of every company",
    want: "a photo of another company is found",
    edits: [
      [
        fn("photos_by_source"),
        "where p.company_id = app.current_company_id() and p.source_key",
        "where p.source_key",
      ],
    ],
    check: [SOURCE, "the keeper reads the listing"],
  },
  {
    of: "E5",
    name: "who lost the role still learns which unit",
    want: "no list agent, and learns which unit",
    edits: [
      [
        fn("photos_by_source"),
        "\n               and (select app.allowed('addPhotoFromConversation')) = 'own' then",
        " then",
      ],
    ],
    check: [SOURCE, "no list agent any more"],
  },
  {
    of: "E5",
    name: "nobody reads where a photo came from",
    want: "where a photo came from is hidden from its reader",
    edits: [
      [
        "policy conversation_photos_read on conversation_photos",
        "using (company_id = app.current_company_id())",
        "using (false)",
      ],
    ],
    check: [LINE, "is read by who reads the line"],
  },
  {
    of: "E6",
    name: "a photo of a message goes into the tab for customers",
    want: "a photo of a message is not Private",
    edits: [[`${M}/photo-store.ts`, 'listing, "Private", full', 'listing, "Public", full']],
    check: [DOORS, "into the Private photos, once however often it is pressed"],
  },
  {
    of: "E7",
    name: "the reading has no end",
    want: "read past the limit",
    edits: [
      [READER, "const room = rules.maxBytes + 1 - passed;", "const room = Infinity;"],
      [READER, "if (passed > rules.maxBytes) {", "if (passed > 40 * rules.maxBytes) {"],
    ],
    check: ["src/lib/pictures/read.test.ts", "an endless body ends after exactly"],
  },
  {
    of: "E7",
    name: "an add whose answer was lost says the photo did not load",
    want: "says the photo did not load, and it did",
    edits: [
      [`${UI}/photo-copy.ts`, 'unsure: "Chưa rõ ảnh đã vào chưa."', 'unsure: "Chưa tải được ảnh."'],
    ],
    check: [`${UI}/photo-group.test.tsx`, "only that it is not known, at the one"],
  },
  {
    of: "E7",
    name: "a lost answer is forgotten when it is tried again",
    want: "a lost answer is forgotten",
    edits: [
      [
        `${UI}/photo-doors.ts`,
        "this.set(id, listing, this.of(id, listing) - 1)",
        "this.set(id, listing, 0)",
      ],
    ],
    check: [`${UI}/use-add-photos.test.tsx`, "which one is not known is still said"],
  },
  {
    of: "E7",
    name: "a picture that does not come the second time ends that it is not known",
    want: "a lost answer is forgotten",
    edits: [[`${UI}/use-add-photos.ts`, 'mayBeIn(id) ? "unsure" : end', "end"]],
    check: [`${UI}/use-add-photos.test.tsx`, "the picture does not come the second time"],
  },
  {
    of: "E7",
    name: "a unit handed over says the photo is not in, after a lost answer",
    want: "says the photo is not in, and nobody knows",
    edits: [
      [
        `${UI}/photo-parts.tsx`,
        "unsure\n          ? PHOTO_WORDS.notMineUnsure\n          : PHOTO_WORDS.notMine",
        "PHOTO_WORDS.notMine",
      ],
    ],
    check: [`${UI}/photo-group.test.tsx`, "then the unit is somebody else's: not said"],
  },
  {
    of: "E7",
    name: "a picture that is gone hides that its add lost the answer",
    want: "asks the owner to send again one that may be in",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        'mayBeIn(id) ? "unsure" : end',
        'end === "failed" && mayBeIn(id) ? "unsure" : end',
      ],
    ],
    check: [`${UI}/use-add-photos.test.tsx`, "a lost answer, then a picture that is gone"],
  },
  {
    of: "E7",
    name: "one that can never be read is offered again",
    want: "tried again for ever",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        'if (end !== "failed" && end !== "unsure") never.add(id);',
        'if (end !== "failed" && end !== "unsure" && !mayBeIn(id)) never.add(id);',
      ],
    ],
    check: [`${UI}/use-add-photos.test.tsx`, "a lost answer, then a picture that is gone"],
  },
  {
    of: "E7",
    name: "one photo added anew forgets the lost answer",
    want: "one photo is asked for anew",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        "doors.notHeard.has(id, start.unit.listingId)",
        "start.unsure.has(id)",
      ],
    ],
    check: [LOST, "lost, then one photo under the group"],
  },
  {
    of: "E7",
    name: "the whole group added anew forgets the lost answer",
    want: "the group is asked for anew",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        "doors.notHeard.has(id, start.unit.listingId)",
        "start.unsure.has(id)",
      ],
    ],
    check: [LOST, "lost, then the whole group"],
  },
  {
    of: "E7",
    name: "the large photo added anew forgets the lost answer",
    want: "the large one is asked for anew",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        "doors.notHeard.has(id, start.unit.listingId)",
        "start.unsure.has(id)",
      ],
    ],
    check: [LOST, "lost, then the large photo alone"],
  },
  {
    of: "E7",
    name: "a refusal ends the lost answer before it",
    want: "trying again forgets",
    edits: [
      [
        `${UI}/photo-doors.ts`,
        "this.set(id, listing, this.of(id, listing) - 1)",
        "this.set(id, listing, 0)",
      ],
    ],
    check: [LOST, "lost, then tried again"],
  },
  {
    of: "E7",
    name: "an answer about another unit ends the lost one",
    want: "the other unit wipes it out",
    edits: [
      [`${UI}/photo-doors.ts`, "this.of(id, listing) + 1", "1"],
      [
        `${UI}/photo-doors.ts`,
        "(id: string, listing: string) => this",
        "(id: string, _: string) => this",
      ],
      [`${UI}/photo-doors.ts`, "get(`${id} ${listing}`)", "get(id)"],
      [`${UI}/photo-doors.ts`, "set(`${id} ${listing}`, n)", "set(id, n)"],
      [`${UI}/photo-doors.ts`, "delete(`${id} ${listing}`)", "delete(id)"],
    ],
    check: [LOST, "lost, then another unit and the first one again"],
  },
  {
    of: "E7",
    name: "the large photo says of a lost answer only while it stays open",
    want: "closing it forgets",
    edits: [
      [
        `${UI}/photo-group.tsx`,
        "adding={adding}\n        onMove",
        "adding={{ ...adding, end: undefined }}\n        onMove",
      ],
    ],
    check: [LOST, "lost, then the large photo closed and opened again"],
  },
  {
    of: "E7",
    name: "what was not heard goes with the group",
    want: "reading again forgets",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        "import { usePhotoDoors,",
        "import { AddsNotHeard, usePhotoDoors,",
      ],
      [
        `${UI}/use-add-photos.ts`,
        "const doors = usePhotoDoors();",
        "const page = usePhotoDoors(); const [own] = useState(() => new AddsNotHeard()); const doors = { ...page, notHeard: own };",
      ],
    ],
    check: [LOST, "lost, then the conversation is read again"],
  },
  {
    of: "E7",
    name: "an add still on its way counts as never sent",
    want: "the one on its way is forgotten",
    edits: [[`${UI}/use-add-photos.ts`, "doors.notHeard.sent(id, unit.listingId);", ""]],
    check: [LOST, "read again before the answer came"],
  },
  {
    of: "E7",
    name: "what stands in the place of a photo that did not go in takes no focus",
    want: "the focus is nowhere",
    edits: [[`${UI}/photo-group.tsx`, "          ref={place}\n          tabIndex={-1}\n", ""]],
    check: [GROUP, "did not go in: closed, the focus is where its photo was"],
  },
  {
    of: "E4",
    name: "the buttons that walk are drawn again with every photo",
    want: "the button was drawn again",
    edits: [[`${UI}/photo-large.tsx`, "<One {...photo}", "<One key={id} {...photo}"]],
    check: [GROUP, "Enter twice walks two"],
  },
  ...[
    ["the picture of the one before", "the photo before under the name of this one", GROUP],
    [
      "there and back before the next one came",
      "an address that was given back is shown",
      `${UI}/use-picture.test.tsx`,
    ],
  ].map(([test, want, file]) => ({
    of: "E4",
    name: `the photo before is not forgotten when another is asked for: ${want}`,
    want,
    edits: [
      [
        `${UI}/use-picture.ts`,
        "if (read.of !== entryId) setRead({ ...WAITING, of: entryId });",
        "",
      ],
    ],
    check: [file, test],
  })),
  {
    of: "E4",
    name: "the bytes of a photo that comes late are kept",
    want: "the bytes of the late one are kept",
    edits: [[`${UI}/use-picture.ts`, "if (left) return;", ""]],
    check: [`${UI}/use-picture.test.tsx`, "the one before comes late"],
  },
  {
    of: "E4",
    name: "the button of the large photo turns to the other unit and takes the tap of before",
    want: "put into a unit nobody chose",
    edits: [[`${UI}/photo-large.tsx`, "<div {...own.guard}>", "<div>"]],
    check: [GROUP, "a tap still meant for the first puts it nowhere"],
  },
  {
    of: "E4",
    name: "the button of the large photo comes up with the photo and takes a second tap on «next»",
    want: "a tap on «next» put the photo into a unit",
    edits: [[`${UI}/photo-large.tsx`, "asked].join(), offers);", "asked].join());"]],
    check: [GROUP, "a second tap on «next» puts it nowhere"],
  },
  {
    of: "E7",
    name: "the large photo offers the same unit beside «try again»",
    want: "two buttons ask for the same",
    edits: [[`${UI}/photo-large.tsx`, "listingId !== asked && ", ""]],
    check: [LOST, "the large photo does not offer the same unit beside it"],
  },
  {
    of: "E7",
    name: "a photo seen in the unit stays not known",
    want: "not known for ever",
    edits: [
      [`${UI}/use-add-photos.ts`, 'doors.notHeard.heard(id, listingId, "in");', "void listingId;"],
    ],
    check: [LOST, "once seen in the unit and taken out again"],
  },
  {
    of: "E7",
    name: "what went wrong with one photo is swallowed",
    want: "said all were added",
    edits: [
      [
        `${UI}/use-add-photos.ts`,
        'if (end === "in") got.add(id);',
        'if (end !== "full" && end !== "not-mine") got.add(id);',
      ],
    ],
    check: [`${UI}/use-add-photos.test.tsx`, "the rest go in, and it says which and why"],
  },
  {
    of: "E7",
    name: "«no longer there» is written over again",
    want: "«no longer there» is written again",
    edits: [
      [
        "policy conversation_entries_update_by_permission on conversation_entries",
        "using (photo_key is not null and picture_gone_at is null and",
        "using (photo_key is not null and",
      ],
    ],
    check: [LINE, "is written once"],
  },
  {
    of: "E8",
    name: "an erased photo is read like any other",
    want: "erased photo still readable",
    edits: [
      [
        PHOTOS,
        "if (!photo || photo.removed_at) throw notFound();\n  const bytes = await store.get(",
        "if (!photo) throw notFound();\n  const bytes = await store.get(",
      ],
    ],
    check: [HARM, "a photo erased with the person is read by nobody"],
  },
  ...layers(
    "E8",
    "an erased photo comes back",
    "erased photo still readable",
    [HARM, "a photo erased with the person is read by nobody"],
    {
      "the two questions of the undo": [
        [
          PHOTOS,
          "if (!photo || photo.purged_at || photo.erased_at) throw notFound();\n  if (photo.removed_at) {",
          "if (!photo || photo.purged_at) throw notFound();\n  if (photo.removed_at) {",
        ],
        [
          PHOTOS,
          "removed_by = null, is_cover = $2\n        where id = $1 and erased_at is null",
          "removed_by = null, is_cover = $2\n        where id = $1",
        ],
      ],
      "the constraint of the table": [
        [
          SQL,
          "add constraint listing_photos_erased check (erased_at is null or removed_at is not null)",
          "add constraint listing_photos_erased check (true)",
        ],
      ],
    },
  ),
  {
    of: "E8",
    name: "the erase does not wait for the list of the photos",
    want: "erase before the list is read",
    edits: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        'hideSubmit={reading && !busy ? "room" : unread}',
        "hideSubmit={false}",
      ],
    ],
    check: ["src/modules/contacts/ui/erase-photos.test.tsx", "reading, and not read"],
  },
  {
    of: "E8",
    name: "the button that erases comes without its room being kept",
    want: "«Thôi» moves when the button comes",
    edits: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        'hideSubmit={reading && !busy ? "room" : unread}',
        "hideSubmit={reading || unread}",
      ],
    ],
    check: ["src/modules/contacts/ui/erase-photos.test.tsx", "reading: no erase button, only"],
  },
  {
    of: "E8",
    name: "the pause does not begin again when the list comes",
    want: "erased by a tap that was meant for «Thôi»",
    edits: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        '${seen.version}:${reading || unread ? "" : saidOf(photos)}`',
        "${seen.version}`",
      ],
    ],
    check: ["src/modules/contacts/ui/erase-photos.test.tsx", "a finger on its way to «Thôi»"],
  },
  {
    of: "E8",
    name: "the box grows when the list comes",
    want: "the box grows when the list comes",
    edits: [
      ["src/modules/contacts/ui/erase-photos.tsx", 'photos === "reading" && LONGEST', "false"],
    ],
    check: ["src/modules/contacts/ui/erase-photos.test.tsx", "reading: no erase button, only"],
  },
  {
    of: "E8",
    name: "the erase does not ask for the list again",
    want: "erased on a list nobody saw",
    edits: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        "if (readSent && !(await samePhotos()))",
        "if (false)",
      ],
    ],
    check: ["src/modules/contacts/ui/erase-photos.test.tsx", "the list is another one by then"],
  },
  // «Gửi lại» of a lost message, under a list that gets another height as photos go into a unit.
  {
    of: "E2",
    name: "«Gửi lại» is not held as the list gets another height",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "      lines.observe(list);\n", ""]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "a press on its way there sends nothing, and the next one does"],
    want: "sent again by a press on its way to what stood there",
  },
  {
    of: "E2",
    name: "a press in the frame before the browser tells of the list goes",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "if (stood.current && moved()) shown();", ""]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "a press in the frame before the browser tells of it sends nothing"],
    want: "sent again before the browser told that the list moved",
  },
  {
    of: "E2",
    name: "only the height of the list is looked at, not where the messages stand",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "[box?.offsetHeight, list?.offsetHeight, ...ends]", "[box?.offsetHeight, list?.offsetHeight]"]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "a list that keeps its height while the messages in it move"],
    want: "sent again though the message moved in a list of the same height",
  },
  {
    of: "E2",
    name: "messages that move in a list of the same height are seen only as somebody presses",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "words.observe(list, { childList: true, characterData: true, subtree: true });", ""]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "messages that moved a while ago in a list of the same height"],
    want: "a press long after the messages moved is lost",
  },
  {
    of: "E2",
    name: "a list that takes itself to its end lets the press go",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, 'if (view?.hasAttribute("data-autoscrolling")) changed();', ""]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "a list that takes itself to its end: no press goes while it moves"],
    want: "sent again by a press while the list went to its end",
  },
  {
    of: "E2",
    name: "a list that grew for long is never held again",
    edits: [
      [
        `${M}/ui/inbox/conversation-pane.tsx`,
        "if (now - last >= OWN_PRESS_MS) began = now;",
        "if (last === -Infinity) began = now;",
      ],
    ],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "a list that grew for long, stood still and grows again"],
    want: "sent again by a press on its way to what stood there",
  },
  {
    of: "E2",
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
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "the frame around a list that never stops growing gets lower"],
    want: "sent again by a press on its way to another message",
  },
  {
    of: "E2",
    name: "«Gửi lại» is held for as long as the list grows",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "      if (now - began < HELD_MS) shown();\n", "      shown();\n"]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "a list that never stops growing does not keep it from being pressed"],
    want: "no press gets through any more",
  },
  // Three breaks of signed records, one of row ZL-2 and two of row ZL-4, cut lines this row wrote again: kept here, on the
  // lines as they are now.
  {
    of: "E2",
    name: "Enter in the pane of notes sends the note to the owner",
    edits: [[`${UI}/write-box.tsx`, "    void sendDraft();\n  };", "    void (note ? onSend(draft) : sendDraft());\n  };"]],
    check: [WRITE, "in the note pane saves a note"],
    want: "note sent by Enter",
  },
  {
    of: "E2",
    name: "one message sent again takes the next one along",
    edits: [[`${M}/ui/inbox/conversation-pane.tsx`, "    own.shown();\n    const end = await actions.resend(", "    const end = await actions.resend("]],
    check: [`${M}/ui/inbox/inbox-screen.test.tsx`, "while the first is on its way, the second is not under the same press"],
    want: "the second went by the press on the first",
  },
  {
    of: "E2",
    name: "nothing could be sent for a while, and «Gửi» takes a press made before",
    edits: [[`${UI}/write-box.tsx`, "(unseen ?? words), !blocked)", "(unseen ?? words))"]],
    check: [WRITE, "as «Gửi» comes back, a press at once is not for it"],
    want: "sent by the press made before it came back",
  },
  // After a lost answer the list is another one because the erase went through.
  {
    of: "E8",
    name: "the list is another one after a lost answer, and nobody asks the server",
    want: "says nothing was erased, and nobody knows",
    edits: [
      [
        ERASE_BOX,
        "const check = await askErased();\n    if (closed.current) return false;",
        'const check = "not-erased" as ErasedCheck;',
      ],
    ],
    check: [ERASE_LIST, "it went through: said to be erased"],
  },
  {
    of: "E8",
    name: "the server is asked only while an answer is known to be lost",
    want: "says nothing was erased, and it was",
    edits: [
      [
        ERASE_BOX,
        "const check = await askErased();\n    if (closed.current) return false;",
        'const check = fate.current.kind === "unknown" ? await askErased() : "not-erased";\n    if (closed.current) return false;',
      ],
    ],
    check: [ERASE_LIST, "asked while the first erase still ran"],
  },
  {
    of: "E8",
    name: "a colleague erased them while the box was open, and nobody asks",
    want: "nobody asked the server",
    edits: [
      [
        ERASE_BOX,
        "const check = await askErased();\n    if (closed.current) return false;",
        'const check = fate.current.kind === "unknown" ? await askErased() : "not-erased";\n    if (closed.current) return false;',
      ],
    ],
    check: [ERASE_LIST, "erased by somebody else meanwhile"],
  },
  {
    of: "E8",
    name: "closed and opened again after a lost answer, and nobody asks",
    want: "says nothing was erased, and it was",
    edits: [
      [
        ERASE_BOX,
        "const check = await askErased();\n    if (closed.current) return false;",
        'const check = fate.current.kind === "unknown" ? await askErased() : "not-erased";\n    if (closed.current) return false;',
      ],
    ],
    check: [ERASE_LIST, "lost, closed, and opened again"],
  },
  {
    of: "E8",
    name: "the server cannot be asked, and the box says nothing was erased",
    want: "says nothing was erased, and nobody knows",
    edits: [
      [
        ERASE_BOX,
        'if (check === "not-erased") {\n      if (fate',
        "if (check !== undefined) {\n      if (fate",
      ],
    ],
    check: [ERASE_LIST, "the list is another one, and the server cannot be asked"],
  },
  {
    of: "E8",
    name: "the list is another one, nobody can be asked, and the box says nothing of it",
    want: "the press did nothing and nothing says why",
    edits: [[ERASE_BOX, "else if (list) setChanged(C.erase.photos.changedOnly);", ""]],
    check: [ERASE_LIST, "the list is another one, and the server cannot be asked"],
  },
  {
    of: "E8",
    name: "a list nobody could read is said to have changed",
    want: "says it changed, and nobody read it",
    edits: [
      [
        ERASE_BOX,
        "else if (list) setChanged(C.erase.photos.changedOnly)",
        "else setChanged(C.erase.photos.changedOnly)",
      ],
    ],
    check: [ERASE_LIST, "neither the list nor the server answers"],
  },
  {
    of: "E8",
    name: "a press the server had not carried out yet when asked is forgotten",
    want: "an earlier press is forgotten",
    edits: [
      [
        ERASE_BOX,
        "} else if (lostOn.current !== null) {",
        '} else if (fate.current.kind === "unknown") {',
      ],
    ],
    check: [ERASE_LIST, "told not yet while the first erase still ran"],
  },
  {
    of: "E8",
    name: "«Chưa gửi được» is said of a lost connection, after a lost answer",
    want: "says it was not sent, and one was",
    edits: [
      [
        ERASE_BOX,
        'else if (fate.current.kind === "unknown") setError(C.erase.unknown);\n    else if (result.why === "offline")',
        'else if (fate.current.kind === "unknown" && result.why !== "offline") setError(C.erase.unknown);\n    else if (result.why === "offline")',
      ],
    ],
    check: [ERASE_LIST, "a connection that is gone in between"],
  },
  {
    of: "E8",
    name: "the server says not erased, and the list hears that it is not known",
    want: "what the server said is not heard",
    edits: [
      [
        ERASE_BOX,
        'if (fate.current.kind === "unknown") fate.current = { kind: "refused", shown: true };\n',
        "",
      ],
    ],
    check: [ERASE_LIST, "the list changed and the server says not erased: closed then"],
  },
  {
    of: "E8",
    name: "a save meanwhile does not end that it is not known",
    want: "what the server said is not heard",
    edits: [[ERASE_BOX, 'why === "conflict" || why === "not-erased"', 'why === "not-erased"']],
    check: [ERASE_LIST, "a save meanwhile is refused as one"],
  },
  {
    of: "E8",
    name: "the day of a press that is known to have done nothing is kept",
    want: "the day of a press that did nothing",
    edits: [[ERASE_BOX, "else if (why && saysNotErased(why)) lostOn.current = null;", ""]],
    check: [ERASE_LIST, "the same, and a colleague erases after it"],
  },
  {
    of: "E8",
    name: "a session that ended counts as an answer to the lost one",
    want: "the list hears it is known",
    edits: [[ERASE_BOX, 'before.kind === "unknown" && !saysNotErased(result.why)', "false"]],
    check: [ERASE_LIST, "then an ended session, closed after the answer"],
  },
  {
    of: "E8",
    name: "a refusal on its way when the box closes counts as an answer to the lost one",
    want: "the list hears it is known",
    edits: [
      [
        ERASE_BOX,
        'before.kind === "unknown" && !saysNotErased(result.why)',
        'shown && before.kind === "unknown"',
      ],
    ],
    check: [ERASE_LIST, "then no right to it, closed before the answer"],
  },
  {
    of: "E8",
    name: "«Chưa xoá được» is said of a session that ended, after a lost answer",
    want: "says it was not erased, and nobody knows",
    edits: [
      [
        ERASE_BOX,
        'else if (fate.current.kind === "unknown") setError(C.erase.unknown);\n    else if (result.why === "offline")',
        'else if (fate.current.kind === "unknown" && result.why === "fault") setError(C.erase.unknown);\n    else if (result.why === "offline")',
      ],
    ],
    check: [ERASE_LIST, "a session that ended in between"],
  },
  {
    of: "E8",
    name: "the list cannot be read, and what is not known is not said any more",
    want: "what is not known is not said any more",
    edits: [
      [
        ERASE_BOX,
        "      setError(C.erase.unknown);\n    } else if (list)",
        "      if (list) setError(C.erase.unknown);\n    } else if (list)",
      ],
    ],
    check: [ERASE_LIST, "nor can the list be read"],
  },
  {
    of: "E8",
    name: "erased on the day of the last press",
    want: "the day of the press that did it",
    edits: [[ERASE_BOX, "lostOn.current ?? day", "day"]],
    check: [ERASE_LIST, "it went through: said to be erased"],
  },
  {
    of: "E8",
    name: "the list says a photo of a removed unit stays",
    want: "a photo of a removed unit is said to stay",
    edits: [
      [
        "src/modules/listings/photos-of-source.ts",
        "from listing_photos p join listings l on l.id = p.listing_id",
        "from listing_photos p",
      ],
    ],
    check: [DOORS, "the team lead reads which go and which stay"],
  },
  {
    of: "E8",
    name: "whoever reads the inbox reads the list",
    want: "read by who may not erase",
    edits: [[`${M}/photos-http.ts`, '"eraseContactPersonalData",', '"viewConversations",']],
    check: [DOORS, "who may not erase does not read it"],
  },
  {
    of: "E8",
    name: "a removed contact is said to have sent none",
    want: "said to have none",
    edits: [
      [
        `${M}/photo-store.ts`,
        'if (standing === "over") return',
        'if (standing !== "in-use") return',
      ],
    ],
    check: [DOORS, "a removed contact: the same list"],
  },
  ...layers(
    "E8",
    "the photos of a removed contact, asked from another company",
    "photos of a contact of another company",
    [GONE, "nobody else reads them"],
    {
      "the company of the contact": [
        [
          fn(GONE_KEYS),
          "c.id = p_contact and c.company_id = app.current_company_id()",
          "c.id = p_contact",
        ],
      ],
      "the company of the conversation": [
        [fn(GONE_KEYS), "v.company_id = app.current_company_id() and coalesce", "coalesce"],
      ],
    },
  ),
  {
    of: "E8",
    name: "whoever is signed in reads the photos of a removed contact",
    want: "photos of a removed contact, by who may not erase",
    edits: [
      [
        fn(GONE_KEYS),
        "\n       and (select app.allowed('eraseContactPersonalData')) = 'company'",
        "",
      ],
    ],
    check: [GONE, "nobody else reads them"],
  },
  {
    of: "E8",
    name: "the narrow question answers for a contact still in the book",
    want: "photos of a contact still in the book",
    edits: [[fn(GONE_KEYS), "c.removed_at is not null and ", ""]],
    check: [GONE, "only of a contact that is removed"],
  },
  {
    of: "E8",
    name: "a unit that was removed counts as in use",
    want: "photo of a removed unit survived",
    edits: [
      "sender_erased = (",
      "removed_at = case when ",
      "removed_by = case when ",
      "erased_at  = case when ",
    ].map((column) => [
      fn("erase_photos_by_source"),
      `${column}${PUBLIC_IN_USE}`,
      `${column}${PUBLIC_IN_USE.replace(" and l.removed_at is null", "")}`,
    ]),
    check: [SOURCE, "in a unit that was removed nobody uses the photo any more"],
  },
  {
    of: "E8",
    name: "a photo that stays gets no mark",
    want: "photo of a removed unit survived",
    edits: [
      [
        fn("erase_photos_by_source"),
        `sender_erased = (${PUBLIC_IN_USE}),`,
        "sender_erased = false,",
      ],
    ],
    check: [SOURCE, PERSON_FIRST],
  },
  {
    of: "E8",
    name: "the photos do not go with the unit",
    want: "photo of a removed unit survived",
    edits: [
      [
        "trigger listing_photos_go_with_listing on listings",
        "when (old.removed_at is null and new.removed_at is not null)",
        "when (false)",
      ],
    ],
    check: [SOURCE, PERSON_FIRST],
  },
  {
    of: "E8",
    name: "every photo goes with the unit",
    want: "a photo of somebody else goes with the unit",
    edits: [
      [
        fn("listing_photos_go_with_listing"),
        "p.company_id = new.company_id and p.sender_erased;",
        "p.company_id = new.company_id;",
      ],
    ],
    check: [SOURCE, PERSON_FIRST],
  },
  {
    of: "E8",
    name: "the removal of the unit holds no photo",
    want: "the removal of the unit does not wait",
    edits: [[fn("listing_photos_go_with_listing"), GOES_WITH_UNIT, "where false"]],
    check: [SOURCE, REMOVAL_WAITS],
  },
  {
    of: "E8",
    name: "the removal of the unit holds only the photos with a mark",
    want: "the removal of the unit does not wait",
    edits: [
      [
        fn("listing_photos_go_with_listing"),
        GOES_WITH_UNIT,
        "where p.listing_id = new.id and p.sender_erased",
      ],
    ],
    check: [SOURCE, REMOVAL_WAITS],
  },
  {
    of: "E8",
    name: "the erase reaches another company",
    want: "a photo of another company is erased",
    edits: [
      [
        fn("erase_photos_by_source"),
        "where p.company_id = p_company and p.source_key = any (p_keys)\n     and l.id",
        "where p.source_key = any (p_keys)\n     and l.id",
      ],
    ],
    check: [SOURCE, "by hand, five photos"],
  },
  {
    of: "E8",
    name: "the erase holds a photo of another company",
    want: "a photo of another company is held",
    edits: [
      [
        fn("erase_photos_by_source"),
        "where p.company_id = p_company and p.source_key = any (p_keys)\n    order by",
        "where p.source_key = any (p_keys)\n    order by",
      ],
    ],
    check: [SOURCE, "is not even held"],
  },
  {
    of: "E8",
    name: "the person is erased and their photos stay",
    want: "the photo stays when its owner is erased",
    edits: [
      [
        fn("contact_photos_erased"),
        "perform app.erase_photos_by_source(old.company_id, v_keys",
        "perform (old.company_id, v_keys",
      ],
    ],
    check: [LINE, "erased: no line, no address"],
  },
  {
    of: "E8",
    name: "an add in flight is not waited for",
    want: "an add in flight is not waited for",
    edits: [
      [
        fn("contact_photos_erased"),
        "and e.photo_key is not null\n    order by e.id for update;",
        "and false;",
      ],
    ],
    check: [LINE, "in flight is waited for"],
  },
  {
    of: "E8",
    name: "a conversation goes and its photos stay",
    want: "the photos stay when their conversation is deleted",
    edits: [
      [
        fn("contact_photos_erased"),
        "perform app.erase_photos_by_source(old.company_id, v_keys",
        "perform (old.company_id, v_keys",
      ],
    ],
    check: [LINE, "a conversation of an erased person deleted by itself"],
  },
  // A message with a card whose answer was lost (card-lost.test.tsx): each way the box is emptied, for a card alone and with words.
  {
    of: "E2",
    name: "a lost message is forgotten with its card",
    want: "the same card again is a second message",
    edits: [
      [
        `${UI}/drafts.tsx`,
        "press.going || press.card || this.over(presses, said)",
        "press.going || this.over(presses, said)",
      ],
    ],
    check: [`${UI}/drafts.test.tsx`, "remembered, also when the card is dropped too"],
  },
  {
    of: "E2",
    name: "the words go while the card is on its way",
    want: "the words went without the card",
    edits: [[`${UI}/write-box.tsx`, "if (coming) return setProblem(CARD_WORDS.notYet);", ""]],
    check: [WRITE, "sends nothing and says why; what came is seen first"],
  },
  {
    of: "E2",
    name: "nothing says that the card is on its way",
    want: "nothing says that the card is on its way",
    edits: [
      [
        `${UI}/write-box.tsx`,
        "const coming = note ? null : awaited;",
        "const coming = null as string | null;",
      ],
    ],
    check: [WRITE, "sends nothing and says why; what came is seen first"],
  },
  {
    of: "E2",
    name: "the words go by themselves once the card is there",
    want: "it went by itself",
    edits: [
      [
        `${UI}/write-box.tsx`,
        "return choose(read.card);",
        "return void onSend(draft, read.card).then(() => choose(read.card));",
      ],
    ],
    check: [WRITE, "sends nothing and says why; what came is seen first"],
  },
  {
    of: "E2",
    name: "«Gửi» is not held while the new card is unread",
    want: "the new card went unread",
    edits: [[`${UI}/write-box.tsx`, "{...own.guard}", ""]],
    check: [WRITE, "the unit had changed, the server says so after 80 ms"],
  },
  {
    of: "E2",
    name: "Enter is not held while the new card is unread",
    want: "the new card went unread",
    edits: [[`${UI}/write-box.tsx`, "event.repeat || (unseen && own.key(event))", "event.repeat"]],
    check: [WRITE, "the card comes between the two presses"],
  },
  {
    of: "E2",
    name: "a card that was taken away leaves the words to the second press",
    want: "the words went without the card",
    edits: [[`${UI}/write-box.tsx`, "if (!next) setGone((n) => n + 1);", ""]],
    check: [WRITE, "the unit was taken away, the server says so after 80 ms"],
  },
  {
    of: "E2",
    name: "a card that did not come leaves the words to the second press",
    want: "the words went without the card",
    edits: [
      [
        `${UI}/write-box.tsx`,
        "setGone((n) => n + 1);\n    const why = goneWhy(read.why);",
        "const why = goneWhy(read.why);",
      ],
    ],
    check: [WRITE, "the card turns out not to come between the two presses"],
  },
  {
    of: "E2",
    name: "a card that stays after a press nobody answered goes with the second one",
    want: "sent again unread",
    edits: [[`${UI}/write-box.tsx`, "saving || coming ? null : (", "coming ? null : ("]],
    check: [WRITE, "nobody knows whether it went: the second press"],
  },
  {
    of: "E2",
    name: "the words being written are part of what has to be seen",
    want: "typing starts the wait again",
    edits: [
      [
        `${UI}/write-box.tsx`,
        "`${card.listingId} ${card.text}`",
        "`${card.listingId} ${card.text} ${draft}`",
      ],
    ],
    check: [WRITE, "words typed just now beside a card seen long ago"],
  },
  {
    of: "E2",
    name: "a card the person put away is taken for one that went away",
    want: "held though nothing changed",
    edits: [
      [`${UI}/write-box.tsx`, "setGone(0);\n    // Their own press, as", "// Their own press, as"],
    ],
    check: [WRITE, "put away by the person, the words go at once"],
  },
  {
    of: "E2",
    name: "the words under a card the person put away are taken for some that were only left there",
    want: "held though nothing changed",
    edits: [
      [
        `${UI}/write-box.tsx`,
        "setLeft(false);\n    setProblem();\n    attach",
        "setProblem();\n    attach",
      ],
    ],
    check: [WRITE, "put away by the person, the words go at once"],
  },
  {
    of: "E2",
    name: "a card that was dropped on its way comes after all",
    want: "a dropped card came",
    edits: [[`${UI}/drafts.tsx`, "if (this.coming.get(key) !== mine) return false;", ""]],
    check: [WRITE, "dropped meanwhile"],
  },
  {
    of: "E2",
    name: "a card on its way is forgotten when the person leaves the conversation",
    want: "forgotten once they left",
    edits: [
      [
        `${UI}/write-box.tsx`,
        "return () => void (seen.current = null);",
        "return () => { seen.current = null; drafts.dropCard(conversationId); };",
      ],
    ],
    check: [WRITE, "they left and came back"],
  },
  {
    of: "E2",
    name: "words that were lost are not said once a card stands beside them",
    want: "nothing says that the words may have gone",
    edits: [
      [
        `${UI}/drafts.tsx`,
        'return lost.length > 0 && this.cards.has(key) ? "words" : null;',
        "return null;",
      ],
    ],
    check: [CARD_LOST, "words alone were lost"],
  },
  {
    of: "E2",
    name: "a lost message with a card is not said in the box",
    want: "nothing says that it may have gone",
    edits: [[`${UI}/write-box.tsx`, "note || locked || !lost\n", "note || locked || lost\n"]],
    check: [CARD_LOST, "it is said, and the same again is the same message"],
  },
  {
    of: "E2",
    name: "any message counts as the lost one",
    want: "one sent before counts as the lost one",
    edits: [[`${UI}/drafts.tsx`, "if (!there.has(press.id)) continue;", ""]],
    check: [CARD_LOST, "a card sent before by somebody is not the one that was lost"],
  },
  {
    of: "E2",
    name: "a lost message is forgotten once it is read, with its card still on the box",
    want: "pressed again it is a second message",
    edits: [
      [`${UI}/drafts.tsx`, "if (press.going || this.stays(key, press)) {", "if (press.going) {"],
    ],
    check: [CARD_LOST, "while the card still is on the box"],
  },
  // The two of row ZL-5 (its E7) that this row's drafts.tsx no longer fits: the same harm, on the code that runs now.
  {
    of: "E2",
    name: "«Gửi lại» still carries the press whose message did not go",
    want: "it is known by now",
    edits: [[`${UI}/drafts.tsx`, "if (press.id === id) this.over(presses, text);", ""]],
    check: [ASKED, "«Gửi lại» is another message, and goes"],
  },
  {
    of: "E2",
    name: "words pressed again after a lost answer are another message",
    want: "second send for one press",
    edits: [
      [
        `${UI}/drafts.tsx`,
        "const before = presses.get(said)?.id ?? keptPress(digest);",
        "const before = undefined as string | undefined;",
      ],
      [`${UI}/drafts.tsx`, "const press: Press = presses.get(said) ?? {", "const press: Press = {"],
    ],
    check: [ASKED, "an answer that was lost: the row says nobody knows"],
  },
  {
    of: "E2",
    name: "the id of a press goes with the page",
    want: "one press made two messages",
    edits: [[`${UI}/drafts.tsx`, "    keepPress(digest, press.id);\n", ""]],
    check: [CARD_LOST, "loaded again, the same is the same message"],
  },
  {
    of: "E2",
    name: "the id of a press is kept only once its answer is lost",
    want: "one press made two messages",
    edits: [
      [`${UI}/drafts.tsx`, "    keepPress(digest, press.id);\n", ""],
      [
        `${UI}/drafts.tsx`,
        "        press.going = false;\n",
        "        press.going = false;\n        keepPress(digest, press.id);\n",
      ],
    ],
    check: [KEPT, "is the same message when the page went before"],
  },
  {
    of: "E2",
    name: "a kept press belongs to whoever sits at the machine",
    want: "somebody else holds the id",
    edits: [[`${UI}/drafts.tsx`, "pressDigest(this.owner, key, said)", "pressDigest(key, said)"]],
    check: [CARD_LOST, "also when somebody else"],
  },
  {
    of: "E2",
    name: "a kept press outlives the message seen in the conversation",
    want: "a message sent on purpose was swallowed",
    edits: [[`${UI}/drafts.tsx`, "    forgetPresses(there);\n", ""], ...FORGOTTEN_WHEN_DRAWN],
    check: [CARD_LOST, "it stands in the conversation: the same again is meant"],
  },
  {
    of: "E2",
    name: "a kept press outlives the answer to it",
    want: "a message sent on purpose was swallowed",
    edits: [[`${UI}/drafts.tsx`, "    if (press) forgetPresses(new Set([press.id]));\n", ""]],
    check: [KEPT, "is over once it is known what became of it"],
  },
  {
    of: "E2",
    name: "a kept press is held for ever",
    want: "a message sent on purpose was swallowed",
    edits: [[`${UI}/kept-press.ts`, " &&\n  Math.abs(Date.now() - one.at) < HELD_MS", ""]],
    check: [KEPT, "is held for half an hour"],
  },
  {
    of: "E2",
    name: "what was pressed is kept as it was said",
    want: "what was said is kept on the device",
    edits: [[`${UI}/kept-press.ts`, "return half(text, 1) + half(text, 2);", "return text;"]],
    check: [KEPT, "leaves its id and a digest"],
  },
  {
    of: "E2",
    name: "a browser that keeps nothing stops the message",
    want: "the message was stopped",
    edits: [
      [
        `${UI}/kept-press.ts`,
        "  } catch {\n    // The browser may",
        "  } finally {\n    // The browser may",
      ],
    ],
    check: [KEPT, "does not stop it"],
  },
  {
    of: "E2",
    name: "the press of somebody else is said",
    want: "the press of somebody else is said",
    edits: [PRESS_TO_ALL],
    check: [DOORS, "which press made a message or a note is said to the one who pressed alone"],
  },
  {
    of: "E2",
    name: "the press of a note is said to all who read the conversation",
    want: "the press of somebody else is said",
    edits: [PRESS_TO_ALL],
    check: [SAME_ANSWER, "nothing is left out in silence"],
  },
  ...layers(
    "E2",
    "the units of a colleague are named to whom the conversation is given",
    "a unit is named as theirs that they do not keep",
    [SAME_ANSWER, "is told the name of the owner and nothing else about them"],
    {
      "the question whose the unit is": [
        [
          "src/modules/listings/my-units.ts",
          "l.list_agent_user_id::text = current_setting('app.user_id', true)\n  and exists",
          "exists",
        ],
      ],
      "the rule of the rows": [KEPT_BY_ALL],
    },
  ),
  {
    of: "E2",
    name: "the units to attach are named without asking whether they may attach one",
    want: "a unit to attach is named to who may attach none",
    edits: [
      [
        "src/modules/messaging/on-line.ts",
        '  if ((rows[0] as { scope: string | null } | undefined)?.scope !== "own") return [];\n',
        "  void rows;\n",
      ],
    ],
    check: [DOORS, "the role is taken away while the unit is still in their name"],
  },
  {
    of: "E2",
    name: "no press is said to anybody",
    want: "a lost press is not found again",
    edits: [
      [
        "src/modules/messaging/conversation-store.ts",
        "...(row.press && { press: row.press }),",
        "",
      ],
    ],
    check: [DOORS, "which press made a message or a note is said to the one who pressed alone"],
  },
  {
    of: "E2",
    name: "a message seen in the conversation is let go only at the next reading",
    want: "nothing went, and the box looks as if it had",
    edits: [
      [`${UI}/drafts.tsx`, "press.there && !press.going && !this.stays(key, press)", "false"],
    ],
    check: [CARD_LOST, "they drop its card and choose it again at once"],
  },
  {
    of: "E2",
    name: "words seen in the conversation after all are still said to be unsure",
    want: "still not known though it is there",
    edits: [[`${UI}/drafts.tsx`, "!press.there && [now, now.trim()]", "[now, now.trim()]"]],
    check: [
      `${UI}/drafts.test.tsx`,
      "words seen in the conversation after all are not «unsure» any more",
    ],
  },
  {
    of: "E2",
    name: "words that were changed are another message once it was seen",
    want: "one press made two messages",
    edits: [[`${UI}/drafts.tsx`, ": this.texts.has(key) || !!card", ": false"]],
    check: [
      RULE,
      "they are changed, the message comes into the conversation, and they are changed back",
    ],
  },
  {
    of: "E2",
    name: "the words beside a card make it another message once it was seen",
    want: "one press made two messages",
    edits: [[`${UI}/drafts.tsx`, "card?.listingId === press.card", "false"]],
    check: [RULE, "and the words beside the card are changed and changed back"],
  },
  {
    of: "E2",
    name: "another unit is the same message",
    want: "a message sent on purpose was swallowed",
    edits: [[`${UI}/drafts.tsx`, "card?.listingId === press.card", "!!card"]],
    check: [RULE, "and another unit was chosen"],
  },
  {
    of: "E2",
    name: "written again after the page was loaded again, it is not the press of this box",
    want: "one press made two messages",
    edits: [[`${UI}/drafts.tsx`, "if (!id) return;", "if (id || !id) return;"]],
    check: [RULE, "they are written, and then the message comes into the conversation"],
  },
  {
    of: "E2",
    name: "the box emptied on the next page forgets nothing",
    want: "a message sent on purpose was swallowed",
    edits: [[`${UI}/drafts.tsx`, "if (!id) return;", "if (id || !id) return;"]],
    check: [RULE, "they were written, and the box was emptied"],
  },
  {
    of: "E2",
    name: "the refusal of the tab ends a press nobody knows of",
    want: "the refusal of the tab made it another message",
    edits: [
      [
        `${UI}/press.ts`,
        "answer.rule === ANOTHER_OWNER && lost",
        "answer.rule === ANOTHER_OWNER && lost && false",
      ],
    ],
    check: [RULE, "the tab is of another person now"],
  },
  {
    of: "E2",
    name: "words whose answer was lost are not said again",
    want: "nothing says that it may have gone",
    edits: [
      [
        `${UI}/drafts.tsx`,
        "if (lost.some(([said]) => said === this.holds(key)))",
        "if (lost.some(([said, press]) => press.card && said === this.holds(key)))",
      ],
    ],
    check: [CARD_LOST, "it is said again"],
  },
  {
    of: "E2",
    name: "the card of somebody else counts as the lost one",
    want: "the card of somebody else counts as the lost one",
    edits: [
      [
        `${UI}/drafts.tsx`,
        "if (!there.has(press.id)) continue;",
        "if (!there.has(press.id) && !(press.card && entries.some((e) => e.seq > 1))) continue;",
      ],
    ],
    check: [CARD_LOST, "somebody else sends the same card after it"],
  },
  {
    of: "E2",
    name: "the screen without a session says nothing of a lost card",
    want: "signed out, and nothing says that it may have gone",
    edits: [[`${UI}/inbox-screen.tsx`, "{lost ? <p", "{!lost ? <p"]],
    check: [CARD_LOST, "signed out with a card lost"],
  },
  {
    of: "E8",
    name: "the end of the session reads as photos that cannot be read",
    want: "nothing says to sign in again",
    edits: [
      [
        "src/modules/contacts/ui/erase-photos.tsx",
        "photos ? CONTACTS_COPY.erase.expired : C.failed",
        "C.failed",
      ],
    ],
    check: [
      "src/modules/contacts/ui/erase-photos.test.tsx",
      "the session ended, before the press or at it",
    ],
  },
  {
    of: "E8",
    name: "after a lost erase the end of the session says that nothing was erased",
    want: "says that nothing was erased, and nobody knows",
    edits: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        'list === "expired" && lostOn.current !== null ? null : list',
        "list",
      ],
    ],
    check: [
      "src/modules/contacts/ui/erase-photos.test.tsx",
      "an erase was lost, then the session ended",
    ],
  },
  // An answer that comes late is told to whoever pressed, and to nobody who is in front of the page by then.
  ...[
    ["E5", GROUP, "in, and the page is", "the unit is named to somebody else"],
    ["E2", WRITE, "another person's or another company's by then", "the owner is named to somebody else"],
  ].map(([of, file, test, want]) => ({
    of,
    name: `an answer that comes late is told whoever is in front of the page: ${want}`,
    want,
    edits: [[`${UI}/drafts.tsx`, "if (drafts.held) notifyResult(said);", "notifyResult(said);"]],
    check: [file, test],
  })),
  // Three rules of row ZL-3 that the photos and the card stand on.
  {
    of: "E4",
    name: "a conversation that was taken back is still in the hands of whoever had it",
    want: "still read after it was taken back",
    edits: [
      [
        fn(IN_CHARGE),
        "on v.assigned_to = w.user_id and",
        "on (v.assigned_to = w.user_id or (v.assigned_to is null and v.assigned_at is not null)) and",
      ],
    ],
    check: [DOORS, "given, then taken back or given to somebody else"],
  },
  {
    of: "E3",
    name: "a locked conversation takes a message with a card",
    want: "a card went to a person nobody is sure of",
    edits: [[fn("messaging_refusal"), "return 'locked';", "null;"]],
    check: [DOORS, "no card goes to who may be somebody else"],
  },
  {
    of: "E5",
    name: "a photo nobody is known to have sent goes into any unit the person keeps",
    want: "a photo of a stranger went into the unit of an owner",
    edits: [
      [
        `${M}/photo-store.ts`,
        "if (!line.contact || !(await holdMyUnitOf(client, listing, line.contact)))",
        "if (line.contact && !(await holdMyUnitOf(client, listing, line.contact)))",
      ],
    ],
    check: [DOORS, "a stranger who says a number of an owner"],
  },
];
