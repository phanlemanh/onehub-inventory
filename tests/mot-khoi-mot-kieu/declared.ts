// Every name and every exception of this repository that the checks of row NQ-B read (decision:one-block-one-look). The
// reader (reader.ts) knows TypeScript and JSX and no name from here, so it can move to design-assembly later.
//
// Two kinds of exception, kept apart: a REASON stays, a DEBT is repaid by the row it names. The number of debts is
// pinned: a new one shows in the change that adds it. Every line was written by the machine; the owner reads them all at
// the evidence gate.
import type { OpenerNames, TypedNames } from "./reader";

export type CheckName = "typed" | "openers" | "locked" | "dates" | "head";

/** What no check reads: the sample screens and the supplier's components. Tests are never read. */
export const SKIP: readonly RegExp[] = [
  /^src\/app\/\(app\)\/proto\//,
  /^src\/components\/(ui|reui)\//,
];

const LOGIN = "src/app/login/login-form.tsx";
const GRID_CELL = "a cell edited on the grid: a press outside saves it, Esc drops it (03/12)";
const WHOLE_PAGE = "a whole page with no way to close it; leaving by the menu is out of scope";

export const REASONS: readonly { check: CheckName; file: string; what: string; why: string }[] = [
  { check: "typed", file: LOGIN, what: "code", why: "sign-in: a one-time code" },
  { check: "typed", file: LOGIN, what: "email", why: "sign-in: nothing to close" },
  {
    check: "typed",
    file: "src/components/candidate/column-filter-cell.tsx",
    what: "shown",
    why: "a filter: it applies as it is typed",
  },
  {
    check: "typed",
    file: "src/modules/listings/ui/unit-jump.tsx",
    what: "text",
    why: "a search field: it saves nothing",
  },
  {
    check: "typed",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    what: "CommandInput",
    why: "the search field of the merge dialog: it saves nothing",
  },
  {
    check: "typed",
    file: "src/modules/company-config/ui/layer-cell-edit.tsx",
    what: "text",
    why: GRID_CELL,
  },
  {
    check: "typed",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    what: "text",
    why: GRID_CELL,
  },
  {
    check: "typed",
    file: "src/modules/listings/ui/listing-cell-edit.tsx",
    what: "text",
    why: GRID_CELL,
  },
  {
    check: "typed",
    file: "src/modules/listings/ui/listing-cell-edit.tsx",
    what: "text",
    why: `${GRID_CELL}; a company's own field`,
  },
  {
    check: "typed",
    file: "src/modules/company-config/ui/fee-part.tsx",
    what: "d.rate",
    why: WHOLE_PAGE,
  },
  {
    check: "typed",
    file: "src/modules/company-config/ui/fee-part.tsx",
    what: "d.name",
    why: WHOLE_PAGE,
  },
  {
    check: "typed",
    file: "src/modules/imports/ui/value-questions.tsx",
    what: 'choices.values[q.key]?.value ?? ""',
    why: WHOLE_PAGE,
  },
  {
    check: "typed",
    file: "src/modules/imports/ui/value-questions.tsx",
    what: "shown",
    why: WHOLE_PAGE,
  },
  {
    check: "typed",
    file: "src/modules/imports/ui/file-context.tsx",
    what: "ProjectField",
    why: WHOLE_PAGE,
  },
  {
    check: "typed",
    file: "src/modules/listings/ui/add-row.tsx",
    what: "typed",
    why: "the unit code of the add row: the text stays in its field",
  },
  {
    check: "typed",
    file: "src/modules/listings/ui/record-parts/call-calc.tsx",
    what: "calc.broker",
    why: "a trial number of the calculator, saved nowhere",
  },
  {
    check: "openers",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    what: 'window.history.replaceState(null, "", `?record=${row.id}`)',
    why: "the contact was just saved: its draft turns into its record, nothing is left to lose",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/use-filter-address.ts",
    what: 'window.history.replaceState(null, "", url)',
    why: "writes the filters only; the open record stays",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/record-parts/more.tsx",
    what: "closeRecordAddress",
    why: "the listing was just removed: there is no record left to keep",
  },
];

export const DEBTS: readonly { check: CheckName; file: string; what: string; row: "NQ-C" }[] = [];

export const reasonsOf = (check: CheckName) => REASONS.filter((r) => r.check === check);
export const debtsOf = (check: CheckName) => DEBTS.filter((r) => r.check === check);

const RECORD_PARTS = "src/modules/listings/ui/record-parts";
const CALL = `${RECORD_PARTS}/call-mode.tsx`;
const DRAFT = "src/modules/listings/ui/listing-record-draft.tsx";
const EDIT = "src/modules/listings/ui/listing-record-edit.tsx";
const PROJECT = "src/modules/company-config/ui/project-field.tsx";

export const TYPED: TypedNames = {
  fields: [
    "Input",
    "Textarea",
    "input",
    "textarea",
    "InputGroupInput",
    "InputGroupTextarea",
    "ComboboxInput",
    "ComboboxChipsInput",
    "AutocompleteInput",
    "CommandInput",
  ],
  valueRoots: ["Autocomplete", "Combobox"],
  dialogs: [{ tag: "FormDialog", off: "askBeforeDiscard" }],
  leaveHooks: ["useRecordLeave"],
  askHooks: ["useRecordAsk", "useLeaveAsk"],
  dirty: "dirty",
  // Fields whose text lives in another file: which file holds it, and as what. The unit draft catches every key typed in
  // its body, so its lines name no text.
  holders: [
    { file: `${RECORD_PARTS}/call-calc.tsx`, what: "price", holder: CALL, text: "draft.price" },
    {
      file: `${RECORD_PARTS}/call-calc.tsx`,
      what: 'calc.from === "net" ? calc.net : net === null ? "" : formatMoneyPrecise(net)',
      holder: CALL,
      text: "draft.price",
    },
    {
      file: `${RECORD_PARTS}/call-missing.tsx`,
      what: 'chosen ?? ""',
      holder: CALL,
      text: "draft.answers",
    },
    {
      file: `${RECORD_PARTS}/floor-field.tsx`,
      what: 'locked ? "" : draft',
      holder: CALL,
      text: "draft.floor",
    },
    { file: PROJECT, what: "typed", holder: EDIT, text: "project" },
    { file: PROJECT, what: "typed", holder: DRAFT, text: "body" },
    {
      file: "src/modules/listings/ui/draft-unit-fields.tsx",
      what: 'draft.unitValues[field] ?? ""',
      holder: DRAFT,
      text: "body",
    },
    { file: `${RECORD_PARTS}/draft-offer.tsx`, what: "draft.price", holder: DRAFT, text: "body" },
    { file: `${RECORD_PARTS}/draft-place-fields.tsx`, what: "value", holder: DRAFT, text: "body" },
    { file: `${RECORD_PARTS}/draft-unit-code.tsx`, what: "code", holder: DRAFT, text: "body" },
  ],
  reasons: reasonsOf("typed"),
};

export const OPENERS: OpenerNames = {
  home: "src/components/candidate/record-panel.tsx",
  // Today every one of these goes straight. Task 1 of the plan makes the four openers ask and takes them off this list.
  straight: [
    "openDraftAddress",
    "openSeededDraftAddress",
    "openSendAddress",
    "openRecordAddress",
    "closeRecordAddress",
    "closeSendAddress",
  ],
  mustAsk: ["enterCallMode"],
  params: ["record", "them", "gui"],
  leaveHooks: TYPED.leaveHooks,
  askHooks: TYPED.askHooks,
  reasons: reasonsOf("openers"),
};
