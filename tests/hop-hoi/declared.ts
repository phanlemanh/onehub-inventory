// Row hop-hoi-mot-cach-tra-loi, AC-9: the boxes that do not say in their own file how they keep words and take an answer,
// each with why. A line that no box needs any more is red too.

/** Boxes built straight from the library: how many each file draws. A new one belongs in the shared form dialog. */
export const BY_HAND: readonly { file: string; boxes: number; why: string }[] = [
  {
    file: "src/components/candidate/picture-dialog.tsx",
    boxes: 1,
    why: "one photo shown large (row ZL-7): nothing is typed, and its button adds the photo to a unit, which can be taken out again",
  },
  {
    file: "src/components/candidate/form-dialog.tsx",
    boxes: 2,
    why: "the shared box itself, and its question before typed words are dropped, which waits its 0.6 seconds",
  },
  {
    file: "src/components/candidate/use-change.tsx",
    boxes: 1,
    why: "the shared question before a change that cannot be taken back: nothing is typed, and it waits its 0.6 seconds",
  },
  {
    file: "src/components/candidate/record-panel.tsx",
    boxes: 2,
    why: "the record over the whole screen, and its question before typed words are dropped, which waits its 0.6 seconds",
  },
  {
    file: "src/components/candidate/bottom-sheet.tsx",
    boxes: 1,
    why: "the shared sheet: what is typed in it is asked about by the place that opens it (row NQ-B)",
  },
  {
    file: "src/components/candidate/code-dialog.tsx",
    boxes: 1,
    why: "shows a code to scan: nothing is typed and nothing is answered",
  },
  {
    file: "src/components/candidate/one-way-dialog.tsx",
    boxes: 1,
    why: "says the page is over and offers only the way on: nothing is typed, nothing is saved, and it cannot be left, which the form dialog always allows",
  },
  {
    file: "src/components/candidate/pane-sheet.tsx",
    boxes: 1,
    why: "a pane of the screen on a narrow window: nothing is sent from the sheet itself",
  },
  {
    file: "src/components/candidate/phone-list.tsx",
    boxes: 1,
    why: "filters and sort of a list on a phone: they change how it is looked at and save nothing",
  },
];

/** Shared boxes that do not say yet, until the row that holds their file is on the main branch. */
export const WAITING: readonly { file: string; boxes: number; why: string }[] = [
  {
    file: "src/modules/listings/ui/listing-cell-edit.tsx",
    boxes: 1,
    why: "«Đã bán», «Đã cho thuê», «Rút»: another row is changing this file; the follow-up row does it once that one is in (split off by the owner, 27/12)",
  },
  {
    file: "src/modules/messaging/ui/inbox/save-sender.tsx",
    boxes: 1,
    why: "came with row ZL-3, after the scope of this row was signed: the follow-up row gives it the way back",
  },
];
