// Every name and every exception of this repository that the scan of row NQ-C reads (decision:one-answer-one-look). A
// reason says what the button is, when it is no answer of a «choose one» group. The machine wrote each line; the owner
// reads them at the evidence gate.
import type { ChoiceNames } from "./choice-rule";

const VIEW = "changes how the list is looked at; it answers nothing and already has the soft fill";
const RANK = "says which of two presses comes first; a press acts at once and nothing stays chosen";
const CELL =
  "a value of a cell's editor: a press saves at once and closes it, so nothing stays chosen";
const PLACE = "a lighter look where the button stands; nothing is chosen";
const HELD =
  "takes no press that comes too soon after a question came up (own-press.ts); nothing is chosen";

export const CHOICES: ChoiceNames = {
  block: { tag: "ChoiceButton", home: "src/components/candidate/choice-button.tsx" },
  buttons: ["Button", "button", "AlertDialogAction"],
  save: "default",
  reasons: [
    {
      file: "src/app/(app)/settings/appearance/appearance-choice.tsx",
      what: "chosen === value",
      why: "the colour mode: each has its own icon and the soft fill, a look signed before",
    },
    {
      file: "src/components/candidate/data-region.tsx",
      what: "fullScreen",
      why: "full screen on or off, one button",
    },
    {
      file: "src/components/candidate/phone-list.tsx",
      what: "pressed",
      why: "opens the filter and the sort on a phone, one button",
    },
    { file: "src/components/candidate/phone-list.tsx", what: "on", why: `the sort: ${VIEW}` },
    {
      file: "src/components/candidate/phone-list.tsx",
      what: "sort.value?.desc === desc",
      why: `the sort's direction: ${VIEW}`,
    },
    {
      file: "src/components/candidate/record-panel.tsx",
      what: "pinned",
      why: "the pin of the record on or off, one button",
    },
    {
      file: "src/components/candidate/use-change.tsx",
      what: "pending?.danger",
      why: "the button that confirms: red when it removes something",
    },
    {
      file: "src/components/candidate/use-change.tsx",
      what: "...answering.guard",
      why: HELD,
    },
    {
      file: "src/modules/contacts/ui/contacts-grid.tsx",
      what: "variant",
      why: `«Thêm liên hệ» at the head and in the empty list: ${PLACE}`,
    },
    {
      file: "src/components/candidate/row-actions.tsx",
      what: "a === plain.find((b) => !b.locked)",
      why: "names the first button of a row's actions; it looks like the others",
    },
    {
      file: "src/components/candidate/form-dialog.tsx",
      what: "irreversible === undefined",
      why: HELD,
    },
    {
      file: "src/components/candidate/form-dialog.tsx",
      what: "...leaving.guard",
      why: HELD,
    },
    {
      file: "src/components/candidate/record-panel.tsx",
      what: "asking?.leave.settle",
      why: HELD,
    },
    {
      file: "src/modules/contacts/ui/owner-part.tsx",
      what: "...own.guard",
      why: HELD,
    },
    { file: "src/modules/imports/ui/column-mapping.tsx", what: "i === 0", why: RANK },
    { file: "src/modules/imports/ui/column-mapping.tsx", what: "keepable", why: RANK },
    { file: "src/modules/imports/ui/file-context.tsx", what: "i === 0", why: RANK },
    {
      file: "src/modules/imports/ui/import-wizard.tsx",
      what: "skipped.includes(i)",
      why: "leaves one row of the file out or takes it back, one button a row",
    },
    {
      file: "src/modules/imports/ui/read-from-file.tsx",
      what: "on",
      why: "the pages of a file: several can be read together, so it is no «choose one»",
    },
    {
      file: "src/modules/listings/ui/record-parts/quick-edit.tsx",
      what: "picked === to",
      why: "the statuses a phone can move to: a press saves at once and closes the sheet",
    },
    {
      file: "src/modules/listings/ui/save-view-buttons.tsx",
      what: "inToolbar || inRow",
      why: PLACE,
    },
    {
      file: "src/components/candidate/state-menu.tsx",
      what: "lit !== null",
      why: "opens the status filter and says one is on, one button",
    },
    {
      file: "src/modules/messaging/ui/inbox/task-filter.tsx",
      what: "kind",
      why: "opens the filter by next task and says one is on, one button",
    },
    {
      file: "src/modules/listings/ui/type-tabs.tsx",
      what: "lit !== null",
      why: "opens the type filter and says one is on, one button; the shared state menu has the status button's name written in it",
    },
    { file: "src/modules/listings/ui/views-button.tsx", what: "inToolbar", why: PLACE },
    {
      file: "src/modules/company-config/ui/layer-cell-edit.tsx",
      what: "value === previous",
      why: CELL,
    },
    { file: "src/modules/listings/ui/listing-cell-edit.tsx", what: "o.text === shown", why: CELL },
    {
      file: "src/modules/listings/ui/listing-cell-edit.tsx",
      what: "field.attribute && !attribute?.hasOwn ? o.value === null : sameCustomValue(o.value, stored)",
      why: CELL,
    },
    {
      file: "src/modules/listings/ui/photos/photo-head.tsx",
      what: "i === at",
      why: "the small picture shown large now, a picture and not an answer",
    },
    {
      file: "src/modules/messaging/ui/inbox/conversation-pane.tsx",
      what: "done",
      why: "marks a conversation done or opens it again, one button",
    },
    {
      file: "src/modules/sharing/ui/copy-panel.tsx",
      what: "canShareFiles",
      why: "«Chép» steps back where the phone can share; nothing is chosen",
    },
  ],
};
