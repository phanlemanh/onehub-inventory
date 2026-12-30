// The breaks of the state page (E9): the browser at 1440 on made-up answers, no database. `only` is the test that has to see it.
const UI = "src/modules/messaging/ui/inbox";
const WORDS = "every state says its words and stands still";
const OVER_A_LOST = "a line about photos comes over a lost message";
const AS_HIGH_AS_ITS_LINES = [
  `${UI}/conversation-pane.tsx`,
  " [&_[data-slot=message-scroller-content]]:min-h-0",
  "",
];
const WHERE_LINES_END = [
  `${UI}/conversation-pane.tsx`,
  "[box?.offsetHeight, list?.offsetHeight, ...ends]",
  "[box?.offsetHeight, list?.offsetHeight]",
];
export const STATE_BREAKS = [
  {
    of: "E9",
    name: "a sentence of the card is another one",
    want: "state sentence differs",
    edits: [[`${UI}/card-copy.ts`, 'drop: "Bỏ thẻ"', 'drop: "Xoá thẻ"']],
    only: WORDS,
  },
  {
    of: "E9",
    name: "a sentence of the photos is another one",
    want: "state sentence differs",
    edits: [[`${UI}/photo-copy.ts`, 'failed: "Chưa tải được ảnh."', 'failed: "Lỗi tải ảnh."']],
    only: WORDS,
  },
  {
    of: "E9",
    name: "a sentence of the erase box is another one",
    want: "state sentence differs",
    edits: [
      [
        "src/modules/contacts/ui/contacts-copy.ts",
        'failed: "Chưa đọc được ảnh người này gửi."',
        'failed: "Lỗi đọc ảnh."',
      ],
    ],
    only: WORDS,
  },
  {
    of: "E9",
    name: "a photo without a name",
    want: "axe button-name",
    edits: [
      [
        `${UI}/photo-group.tsx`,
        '          aria-label={name + (more > 0 ? PHOTO_WORDS.more(more) : "")}\n',
        "",
      ],
    ],
    only: "axe, light",
  },
  {
    of: "E9",
    name: "the place of a photo on its way is of the grey behind it",
    want: "a photo on its way is unseen or out of shape",
    edits: [
      [
        "src/components/candidate/pane-state.tsx",
        "grid size-full rounded-lg border bg-background p-1.5",
        "grid size-full",
      ],
    ],
    only: "a photo on its way has a place that is seen",
  },
  {
    of: "E9",
    name: "the column of a conversation does not scroll where it has no room",
    want: "«Gửi» is out of reach",
    edits: [
      [
        `${UI}/inbox-screen.tsx`,
        '"flex min-w-0 flex-1 flex-col overflow-y-auto outline-none"',
        '"flex min-w-0 flex-1 flex-col outline-none"',
      ],
    ],
    only: "a low screen",
  },
  {
    of: "E9",
    name: "the erase box grows when the list of photos comes",
    want: "the button that erases comes to where «Thôi» stood",
    edits: [
      ["src/modules/contacts/ui/erase-photos.tsx", 'photos === "reading" && LONGEST', "false"],
    ],
    only: "«Thôi» in the erase box",
  },
  // Two layers hold a short conversation: a list as high as its lines, and the look at where each line ends (decision 121).
  {
    of: "E9",
    name: "a short conversation moves «Gửi lại» without a word: without the height of the lines still blocked",
    want: null,
    edits: [AS_HIGH_AS_ITS_LINES],
    only: OVER_A_LOST,
  },
  {
    of: "E9",
    name: "a short conversation moves «Gửi lại» without a word: without the look at where each line ends still blocked",
    want: null,
    edits: [WHERE_LINES_END],
    only: OVER_A_LOST,
  },
  {
    of: "E9",
    name: "a short conversation moves «Gửi lại» without a word: without both",
    want: "sent again by a press on its way to what stood there",
    edits: [AS_HIGH_AS_ITS_LINES, WHERE_LINES_END],
    only: OVER_A_LOST,
  },
];
