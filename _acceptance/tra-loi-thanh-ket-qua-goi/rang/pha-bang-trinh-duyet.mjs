// The breaks a person would see on the screen, read by pha.pw.ts: the same changes as in pha-bang.mjs where there is one, against a
// scene of tests/e2e-db instead of a test of one part. Each branch of chay.sh that runs a scene has at least one. A rule of
// the database is broken in the Postgres tests, by pha-bang.mjs; the one below is broken in the database of the run, and put back.
//   sql    [what breaks the rule, what puts it back]
//   scene  [file: tests/e2e-db/goi-y-tra-loi-<file>.ts, how the name of the scene starts]
//   want   the words the failed scene must say; `words` names the file that holds them when it is not that of the scene
import { BREAKS } from "./pha-bang.mjs";

/** What this break of pha-bang.mjs changes in the product. */
function same(of, name) {
  const found = BREAKS.filter((one) => one.of === of && one.name === name);
  if (found.length !== 1) throw new Error(`${found.length} breaks of ${of} are called «${name}»`);
  const { edits = [], rules = [], sql } = found[0];
  if (rules.length > 0 || sql) throw new Error(`«${name}» breaks a rule of the database`);
  return { of, name, edits: edits.filter(([file]) => file.startsWith("src/")) };
}

/**
 * The page asks twice as it opens, and the second time nothing is left to suggest: whether anybody saw the suggestion was left to
 * chance. Here the first answer is given again, so that the scene comes to look into the book.
 */
const RECORDED_AT_ONCE = (() => {
  const { edits, ...rest } = same("E4", "what is shown is recorded at once");
  const [[file, from, to]] = edits;
  const opens = "const got = await openReply(within, id, about, { limits: deps.limits(), ask, now });";
  const kept = "const kept = ((globalThis as any).zl6Kept ??= new Map());";
  const again = `${kept}\n      if (kept.has(id)) return kept.get(id);\n      ${opens}`;
  const records = "        await recordPress(";
  for (const words of [opens, records])
    if (to.split(words).length !== 2) throw new Error(`the break of the table no longer says «${words}»`);
  return {
    ...rest,
    edits: [[file, from, to.replace(opens, again).replace(records, `        kept.set(id, got);\n${records}`)]],
  };
})();

/** Where the browser tests look for the call of «Sửa». */
const CALL = "tests/e2e/goi-y-tra-loi-cuoc-goi.ts";
/** «Sửa» opens the place of the other size, whatever the window is (decision 0024). */
const ALWAYS = (sheet) => [
  [
    "src/modules/messaging/ui/reply/reply-block.tsx",
    "const [sheet] = useState(() => phone === true);",
    `const [sheet] = useState(() => phone !== undefined && ${sheet});`,
  ],
];
/** The call is over, and the record it stood in goes back to being read instead of closing. */
// Two things take the record of the inbox away after its call: it is closed, and it is drawn for a call only. Either is enough,
// so a scene can see it stay only with both gone.
const RECORD_STAYS = [
  [
    "src/modules/listings/ui/listing-list-record.tsx",
    "onLeft: (dropped) => (close(), message.onLeft(dropped)),",
    "onLeft: (dropped) => message.onLeft(dropped),",
  ],
  [
    "src/modules/listings/ui/listing-list-record.tsx",
    "if (callsOnly && front !== id) return null;",
    "",
  ],
];

export const BROWSER_BREAKS = [
  {
    ...same("E1", "an outcome is offered whatever the status of the unit"),
    scene: ["hop-thu", "E1 · mỗi kết quả"],
    want: "outcome not allowed for status",
  },
  {
    ...same("E3", "one unit is taken for the one that is meant"),
    scene: ["can", "E3 · người chọn căn"],
    want: "listing guessed",
  },
  {
    ...RECORDED_AT_ONCE,
    scene: ["ghi", "E4 · mở mà không bấm"],
    want: "recorded without a press",
  },
  {
    of: "E4",
    name: "a computer takes the call in the sheet of a phone",
    edits: ALWAYS(true),
    scene: ["ghi", "E4 · sửa rồi mới lưu"],
    want: '"in the sheet"',
    words: CALL,
  },
  {
    of: "E4",
    name: "a computer takes the call in its record and in the sheet of a phone",
    edits: [
      [
        "src/modules/messaging/ui/reply/reply-block.tsx",
        "return <InRecord {...props} opener={opener} />;",
        "return <><Panel {...props} /><InRecord {...props} opener={opener} /></>;",
      ],
    ],
    scene: ["ghi", "E4 · sửa rồi mới lưu"],
    want: '"in the sheet and in the record"',
    words: CALL,
  },
  {
    // The drawer shows again, and the saved call is still there with it.
    of: "E4",
    name: "a saved call stays in the frame beside the drawer",
    edits: [
      [
        "src/modules/listings/ui/record-parts/call-mode.tsx",
        "        if (still()) leaveCallMode();\n",
        "",
      ],
      [
        "src/components/candidate/list-record.tsx",
        '<div className={record ? "hidden" : "contents"}>',
        '<div className="contents">',
      ],
    ],
    scene: ["hom-nay", "E4 · khung điền sẵn"],
    want: "the call stays in the frame",
    words: CALL,
  },
  {
    of: "E4",
    name: "the record stays open once its call is saved",
    edits: RECORD_STAYS,
    scene: ["ghi", "E4 · sửa rồi mới lưu"],
    want: "the record stays open after the call",
    words: CALL,
  },
  {
    // The list is drawn as high as the screen, whatever stands in it: a line that comes moves the button, and nobody is told. It is
    // seen at the first press only, however long after, and that one is lost.
    of: "E4",
    name: "a short conversation moves «Gửi lại» without a word: without both layers",
    edits: [
      [
        "src/modules/messaging/ui/inbox/conversation-pane.tsx",
        " [&_[data-slot=message-scroller-content]]:min-h-0",
        "",
      ],
      // The look at where each message ends sees it as well: either of the two is enough.
      ["src/modules/messaging/ui/inbox/conversation-pane.tsx", "      words.observe(list, { childList: true, characterData: true, subtree: true });\n", ""],
    ],
    scene: ["ghi", "E4 · gợi ý hiện ra đã lâu"],
    want: "held long after it moved",
  },
  {
    of: "E4",
    name: "«Gửi lại» is not held as the list moves",
    edits: [["src/modules/messaging/ui/inbox/conversation-pane.tsx", "  const { shown } = own;\n", "  const shown = useCallback(() => {}, []);\n"]],
    scene: ["ghi", "E4 · gợi ý hiện ra lúc đang bấm"],
    want: "sent again by a press on its way to what stood there",
  },
  {
    ...same("E5", "a newer message is asked about before what was recorded"),
    scene: ["dut", "E5 · mất mạng sau khi đã ghi"],
    want: "said not recorded after recording",
  },
  {
    // In a browser the messages stand there before the reply is asked for, so waiting for a reading that runs is seen by the test
    // of the store. What a person would notice is a conversation that opens later because reading is on.
    of: "E6",
    name: "a conversation opens later where reading is on",
    edits: [
      [
        "src/modules/messaging/reply/store.ts",
        "export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {\n",
        `export async function readRecorded(client: DbClient, talkId: string): Promise<RecordedLine[]> {
  if (await isReadingOn(client)) await client.query("select pg_sleep(1)");
`,
      ],
    ],
    scene: ["may", "E6 · tin hiện không chờ"],
    want: "thread waits for the model",
  },
  {
    ...same("E6", "a reading is counted after the machine was asked"),
    scene: ["may", "E6 · hai mươi cuộc"],
    want: "over the daily cap",
  },
  {
    ...same("E7", "the words leave as they were typed"),
    scene: ["cong-tac", "E7 · đúng những chữ"],
    want: "personal data left the company",
  },
  {
    ...same("E7", "a new company has reading on"),
    scene: ["cong-tac", "E7 · sàn mới thì tắt"],
    want: "reading on for a new company",
  },
  {
    // Read again as the page changes, the switch mends itself in a moment: both have to go before a person sees it.
    of: "E7",
    name: "the switch keeps what the company before had, and is not read again",
    edits: [
      ...same("E7", "the switch keeps what the company before had").edits,
      ...same("E7", "the switch is not read again as it comes up").edits,
    ],
    scene: ["cong-tac", "E7 · người của hai sàn"],
    want: "the switch of the company before",
  },
  {
    ...same("E7", "a page drawn before shows the side it had then"),
    scene: ["cong-tac", "E7 · quay lại trang"],
    want: "says off while replies are sent out",
  },
  {
    ...same("E7", "the switch is not read again as it comes up"),
    scene: ["cong-tac", "E7 · quay lại trang"],
    want: "says off while replies are sent out",
  },
  {
    ...same("E7", "the switch keeps its side when nobody answers"),
    scene: ["cong-tac", "E7 · không hỏi được máy chủ"],
    want: "says a side nobody knows",
  },
  {
    ...same("E7", "a press does not say for whom its page was drawn"),
    scene: ["cong-tac", "E7 · người của hai sàn"],
    want: "reading turned on in another company",
  },
  {
    ...same("E8", "the note of the call comes with what was recorded"),
    scene: ["quyen", "E8 · dòng «Đã ghi»"],
    want: "call note leaked",
  },
  {
    // Where nothing is drawn `innerText` says nothing: only the reading of the whole page can find it.
    of: "E8",
    name: "the note of the call is on the page where nothing is drawn",
    edits: [
      [
        "src/modules/messaging/ui/inbox/conversation-pane.tsx",
        "      <MessageScroller>\n",
        '      <div style={{ contentVisibility: "hidden" }}>chuoi-ghi-chu-cuoc-goi</div>\n      <MessageScroller>\n',
      ],
    ],
    scene: ["quyen", "E8 · dòng «Đã ghi»"],
    want: "call note held on the page",
  },
  {
    ...same("E8", "a team lead is refused by the name of the role"),
    scene: ["quyen", "E8 · Trưởng nhóm kiêm"],
    want: "keeper refused by role",
  },
  {
    ...same("E8", "a locked conversation is read"),
    scene: ["quyen", "E8 · người lạ"],
    want: "suggested in a locked conversation",
  },
  {
    ...same("E9", "a failure is logged with what was sent"),
    scene: ["dau-vet", "E9 · chữ của tin"],
    want: "message text in log",
  },
  {
    // One row of the reading is left behind: the scene that erases a person has to find it.
    of: "E9",
    name: "the reading stays when the owner is erased",
    edits: [],
    sql: [
      "alter table owner_reply_suggestions drop constraint owner_reply_suggestions_conversation",
      `delete from owner_reply_suggestions s
        where not exists (select 1 from conversations v where v.company_id = s.company_id and v.id = s.conversation_id);
       alter table owner_reply_suggestions add constraint owner_reply_suggestions_conversation
         foreign key (company_id, conversation_id) references conversations (company_id, id) on delete cascade`,
    ],
    scene: ["dau-vet", "E9 · xoá dữ liệu"],
    want: "still linked to a person: owner_reply_suggestions",
  },
  // The drawer of Today. Everything broken here is code of this row that the drawer shares with the inbox.
  {
    ...same("E1", "an outcome is offered whatever the status of the unit"),
    scene: ["hom-nay", "E1 · cùng gợi ý"],
    want: "outcome not allowed for status",
  },
  {
    of: "E1",
    name: "the unit of the row is forgotten",
    edits: [
      [
        "src/modules/messaging/reply/store.ts",
        "askedLast: unitAsked(words, of.units) ?? of.about,",
        "askedLast: unitAsked(words, of.units),",
      ],
    ],
    scene: ["hom-nay", "E1 · hai nơi"],
    want: "the unit of this row does not stand first",
  },
  {
    ...RECORDED_AT_ONCE,
    scene: ["hom-nay", "E4 · hỏi, đọc"],
    want: "recorded without a press",
  },
  {
    of: "E4",
    name: "the panel opens without the price that was offered",
    edits: [
      [
        "src/modules/messaging/ui/reply/reply-block.tsx",
        "offered: { outcome: offer.outcome, price: offer.to },",
        "offered: { outcome: offer.outcome, price: null },",
      ],
    ],
    scene: ["hom-nay", "E4 · khung điền sẵn"],
    want: "the price is not filled in",
  },
  {
    ...same("E5", "a newer message is asked about before what was recorded"),
    scene: ["hom-nay", "E5 · đứt mạng"],
    want: "said not recorded after recording",
  },
  {
    // Two places leave such a unit out, and either is enough. With that of judge.ts alone gone the scene stayed green, because
    // store.ts never hands the unit over (seen in a run of 2026-12-29). With that of store.ts alone gone judge.ts makes no offer of
    // it: that was read in the code, and not run.
    of: "E5",
    name: "a unit whose price moved is suggested again: without both layers",
    edits: [
      [
        "src/modules/messaging/reply/store.ts",
        "(unit.changedAt === null || unit.changedAt.getTime() <= burst.wroteAt.getTime()),",
        "burst !== null,",
      ],
      [
        "src/modules/messaging/reply/judge.ts",
        "  if (unit.changedAt !== null && unit.changedAt.getTime() > burst.wroteAt.getTime()) return null;\n",
        "",
      ],
    ],
    scene: ["dut", "E5 · căn vừa đổi"],
    want: "suggested on a price that moved",
  },
  {
    of: "E5",
    name: "what was refused once is not suggested again",
    edits: [
      [
        "src/modules/messaging/ui/reply/reply-feed.ts",
        "    const next = suggestion && !this.of.aside.has(suggestion.id) ? suggestion : null;\n    const { refused } = this.shown;\n",
        `    const { refused } = this.shown;
    const next =
      suggestion && refused?.of !== suggestion.id && !this.of.aside.has(suggestion.id) ? suggestion : null;
`,
      ],
    ],
    scene: ["dut", "E5 · căn vừa đổi"],
    want: "not offered again",
  },
  {
    of: "E5",
    name: "the answer to a press takes the focus from the next unit",
    edits: [
      [
        "src/modules/messaging/ui/reply/reply-feed.ts",
        '    if (!this.live) return { kind: "told" };\n',
        `    if (!this.live) {
      (document.activeElement as HTMLElement | null)?.blur();
      return { kind: "told" };
    }
`,
      ],
    ],
    scene: ["hom-nay", "E5 · về muộn"],
    want: "focus stolen: a late press",
  },
  {
    of: "E8",
    name: "a code of a unit somebody else keeps is passed over",
    edits: [
      [
        "src/modules/messaging/reply/judge.ts",
        '  if (text.search(SOME_CODE) !== -1 || text.search(SOME_BLOCK) !== -1) return { by: "other" };\n',
        "",
      ],
    ],
    scene: ["quyen", "E8 · ở Hôm nay"],
    want: "suggested to a non-keeper",
  },
  {
    of: "E11",
    name: "the suggestion no longer says that it is a guess",
    edits: [
      [
        "src/modules/messaging/ui/reply/copy.ts",
        'const GUESS = "Máy đoán từ tin này";',
        'const GUESS = "Kết quả";',
      ],
    ],
    scene: ["hom-nay", "E11 · ngăn của Hôm nay"],
    want: "state sentence differs",
  },
  {
    // The first size of the scene is a phone. Its drawer stands outside the records of the page, so nothing opens at all.
    of: "E11",
    name: "on a phone «Sửa» of Today looks for a record and opens nothing",
    edits: ALWAYS(false),
    scene: ["hom-nay", "E11 · ngăn của Hôm nay"],
    want: '"nowhere"',
    words: CALL,
  },
  {
    // The drawer is moved among those records: now the call does open, over the whole screen of the phone.
    of: "E11",
    name: "a phone takes the call in the record of a computer",
    edits: [
      ...ALWAYS(false),
      [
        "src/modules/workspace/ui/today-screen.tsx",
        "      </ListingListRecord>\n      {framed ? null : askPanel}\n",
        "        {framed ? null : askPanel}\n      </ListingListRecord>\n",
      ],
    ],
    scene: ["hom-nay", "E11 · ngăn của Hôm nay"],
    want: '"in the record"',
    words: CALL,
  },
  {
    of: "E11",
    name: "the page leaves no room for the bar at its foot",
    edits: [
      [
        "src/components/templates/app-shell/bottom-bar.tsx",
        'className={cn("h-16 shrink-0 md:hidden", FILLED.bar)}',
        'className={cn("h-0 shrink-0 md:hidden", FILLED.bar)}',
      ],
    ],
    scene: ["cong-tac", "E11 · điện thoại"],
    want: "under the bar at the foot: Tắt thì không tin nào được gửi đi.",
  },
  {
    ...same("E11", "a suggestion takes the focus as it comes"),
    scene: ["hom-nay", "E11 · chỉ bàn phím"],
    want: "focus stolen",
  },
  {
    // The scene waits for the lines to stand still before it reads where one is. These drift, slowly and without end.
    of: "E11",
    name: "the lines never stand still",
    edits: [
      [
        "src/modules/messaging/ui/ask/ask-body.tsx",
        "<MessageScrollerItem messageId={entry.id}>",
        '<MessageScrollerItem messageId={entry.id} ref={(el) => void el?.animate({ translate: ["0 0", "0 42px"] }, { duration: 7_000, iterations: Infinity })}>',
      ],
    ],
    scene: ["hom-nay", "E11 · chỉ bàn phím"],
    want: "it never stops moving",
  },
];
