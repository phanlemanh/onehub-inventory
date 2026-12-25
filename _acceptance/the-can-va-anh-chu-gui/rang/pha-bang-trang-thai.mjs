// The breaks of the state page (E9): the browser at 1440 on made-up answers, no database. `only` is the test that has to see it.
const UI = "src/modules/messaging/ui/inbox";
const WORDS = "every state says its words and stands still";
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
];
