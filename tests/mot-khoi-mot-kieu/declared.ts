// Every name and every exception of this repository that the checks of row NQ-B read (decision:one-block-one-look). The
// reader (reader.ts) knows TypeScript and JSX and no name from here, so it can move to design-assembly later.
//
// Two kinds of exception, kept apart: a REASON stays, a DEBT is repaid by the row it names. The number of debts is
// pinned: a new one shows in the change that adds it. Every line was written by the machine; the owner reads them all at
// the evidence gate.
import type { DateNames, FreeNames, LockedNames, OpenerNames, TypedNames } from "./reader";

export type CheckName = "typed" | "free" | "openers" | "locked" | "dates" | "head";

/** What no check reads: the sample screens and the supplier's components. Tests are never read. */
export const SKIP: readonly RegExp[] = [
  /^src\/app\/\(app\)\/proto\//,
  /^src\/components\/(ui|reui)\//,
];

const LOGIN = "src/app/login/login-form.tsx";
const GRID_CELL = "a cell edited on the grid: a press outside saves it, Esc drops it (03/12)";
const WHOLE_PAGE = "a whole page with no way to close it; leaving by the menu is out of scope";

const PANEL = "src/components/candidate/record-panel.tsx";
const FRAME_TEST = "tests/mot-khoi-mot-kieu/frame.test.tsx";
const LEAVE_PAGE = "src/components/candidate/leave-page.ts";
const LIST_ADDRESS = "src/components/candidate/list-address.ts";
const UNIT_LIST = "src/modules/listings/ui/listing-list-record.tsx";
const LIST_TEST = "tests/hom-nay-dung-khung-chung/list-record.test.tsx";
const TODAY_TEST = "tests/hom-nay-dung-khung-chung/today-record.test.tsx";
const INBOX = "src/modules/messaging/ui/inbox";
const OTHER_CONVERSATION = "the address names a conversation, not a record; its draft is kept";

const SHARED = "it only shares a text: once shared, the dialog stays open with every word in it";

/** `proof`: the tests that hold a reason which says something is kept: the file, and the name of the case. */
export const REASONS: readonly {
  check: CheckName;
  file: string;
  what: string;
  why: string;
  proof?: readonly (readonly [file: string, name: string])[];
}[] = [
  ...["Select field", "Input right", "Textarea basis"].map((what) => ({
    check: "free" as const,
    file: "src/modules/listings/ui/report-unit-error.tsx",
    what,
    why: SHARED,
  })),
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
    check: "typed",
    file: `${INBOX}/conversation-list.tsx`,
    what: "query",
    why: "a search field: it saves nothing",
  },
  {
    check: "typed",
    file: `${INBOX}/in-charge.tsx`,
    what: "null",
    why: "the letters only look for a person: a conversation is given by pressing a name",
  },
  {
    check: "typed",
    file: "src/modules/messaging/ui/send/buyer-picker.tsx",
    what: "chosen?.name ?? typed",
    why: "a search among the buyers: choosing one is the answer, the letters save nothing",
  },
  {
    check: "typed",
    file: `${INBOX}/write-box.tsx`,
    what: "draft",
    why: "kept for its conversation through another screen and another conversation; when the session runs out here it is shown to be copied, and the screen says to copy it before signing in; lost when the page is loaded again, because it is never written to the device; dropped unasked when another tab signs out or moves to another company, or the session is another person's, so that whoever sits down next never reads it",
    proof: [
      ["tests/e2e-db/hop-thu-canh.ts", "chữ viết dở"],
      [`${INBOX}/inbox-screen.test.tsx`, "the box of each keeps its own words"],
      [`${INBOX}/drafts.test.tsx`, "is still there after another screen"],
      [`${INBOX}/drafts.test.tsx`, "leaves nothing in the browser or the address"],
      [`${INBOX}/drafts.test.tsx`, "another tab ended the session: the drafts here are gone"],
      [`${INBOX}/inbox-screen.test.tsx`, "what was begun before is there to copy"],
      [`${INBOX}/inbox-screen.test.tsx`, "comes back by itself, with what was being written"],
      [
        `${INBOX}/inbox-screen.test.tsx`,
        "signed out in another tab: the words begun here are gone",
      ],
    ],
  },
  {
    check: "openers",
    file: PANEL,
    what: "openDraftAddress: go",
    why: "a draft already open stays with its words; over anything else it asks",
    proof: [[FRAME_TEST, "openDraftAddress while the plain draft is open keeps the draft"]],
  },
  {
    check: "openers",
    file: PANEL,
    what: "openSeededDraftAddress: go",
    why: "a draft already open takes the code and keeps its words; over anything else it asks",
    proof: [[FRAME_TEST, "openSeededDraftAddress while the draft is open gives it the code"]],
  },
  {
    check: "openers",
    file: PANEL,
    what: "openRecordAsked: replaceWithRecord",
    why: "the way back to a box asks before it calls this; asked here as well, the question would come twice",
    proof: [["tests/hop-hoi/bang-hang.test.tsx", "typing in another record: asked once"]],
  },
  {
    check: "openers",
    file: "src/components/candidate/data-region.tsx",
    what: "useRecordAddress",
    why: "the region that draws the panel: its open buttons and the panel's own ways go through the panel's question",
    proof: [
      ["tests/mot-khoi-mot-kieu/owner.test.tsx", '[data-record-open="c"]'],
      ["tests/sua-ca-ho-so.test.tsx", "a changed price: «Sau» asks"],
    ],
  },
  {
    check: "openers",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    what: "openSavedRecordAddress",
    why: "the contact was just saved: its draft, if still open, turns into its record; left meanwhile, nothing moves",
  },
  {
    check: "openers",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    what: "window.history.back()",
    why: "Cancel of a new contact: the button puts the question first, then goes back",
  },
  {
    check: "openers",
    file: LEAVE_PAGE,
    what: "window.history.go(by)",
    why: "the browser's own move, made again once the person agreed to the panel's question",
    proof: [[LIST_TEST, "the browser's back asks first, and nobody hears of it"]],
  },
  {
    check: "openers",
    file: LEAVE_PAGE,
    what: "window.history.go(-by)",
    why: "back to the entry the browser just left: the record stays open while the panel asks",
    proof: [[LIST_TEST, "the browser's back asks first, and nobody hears of it"]],
  },
  {
    check: "openers",
    file: LEAVE_PAGE,
    what: "window.history.back()",
    why: "the record beside the list is closed already: the entry it made is stepped back from, so back leaves the list",
    proof: [[LIST_TEST, "leaves the list at once, however many rows were worked through"]],
  },
  {
    check: "openers",
    file: LIST_ADDRESS,
    what: "useRecordAddress",
    why: "the list that draws the panel: its rows open through the panel's question, and the screen closes it only once what was typed is saved",
    proof: [
      [LIST_TEST, "asks before typed words are dropped, whoever opens the next one"],
      [TODAY_TEST, "a call saved there is a call of the unit; the record closes"],
    ],
  },
  {
    check: "openers",
    file: LIST_ADDRESS,
    what: 'window.history.pushState(stateOf(true), "", hrefOf(id))',
    why: "a row opens over the list, through the panel's question: back closes it",
    proof: [[LIST_TEST, "closes the record that is open, whichever row was walked to"]],
  },
  {
    check: "openers",
    file: LIST_ADDRESS,
    what: 'window.history.replaceState(stateOf(true), "", hrefOf(was))',
    why: "the record is closed already: the entry the page steps back from goes on naming it, for forward",
    proof: [[LIST_TEST, "forward opens the record closed last again"]],
  },
  {
    check: "openers",
    file: LIST_ADDRESS,
    what: 'window.history.replaceState(stateOf(isOver.current), "", hrefOf(id))',
    why: "the record open already goes back into the address a new reading of the page took it from",
    proof: [[LIST_TEST, "keeps the open record in the page address when the page is read again"]],
  },
  {
    check: "openers",
    file: LIST_ADDRESS,
    what: 'window.history.replaceState(isOver.current ? { [OVER_LIST]: true } : null, "", hrefOf(id))',
    why: "it writes the address that is there already, for the router to read the page again with the open record in it",
    proof: [[LIST_TEST, "a new reading of the page is made %s"]],
  },
  {
    check: "openers",
    file: LIST_ADDRESS,
    what: "rest.delete(RECORD_PARAM)",
    why: "the record is closed already: a later reading of the page wrote its address back",
    proof: [[LIST_TEST, "keeps the open record in the page address when the page is read again"]],
  },
  {
    check: "openers",
    file: UNIT_LIST,
    what: "enterCallMode",
    why: "runs as the record opens, after the panel's question; a call already begun there keeps its words",
    proof: [
      [TODAY_TEST, "asks before typed words are dropped for another row's call"],
      [TODAY_TEST, "keeps the words when the button of the same row is pressed again"],
    ],
  },
  ...[
    "stands before a question to an owner, which keeps its words behind it",
    "the button of the suggestion asked before it opens; the same unit goes back to its call",
  ].map((why, n) => ({
    check: "openers" as const,
    file: UNIT_LIST,
    what: "enterCallMode",
    why,
    proof: [
      [
        ["tests/goi-y-tra-loi-ho-so.test.tsx", "leaving untouched asks nothing; leaving with"],
        [
          "tests/goi-y-tra-loi-hop-thu.test.tsx",
          "the call of another unit asks before it drops what is typed in this one",
        ],
      ][n] as [string, string],
    ],
  })),
  {
    check: "openers",
    file: UNIT_LIST,
    what: "router.replace(ADD_AT)",
    why: "the menu that adds another unit asked before it moved the address; the inventory drafts it",
    proof: [[TODAY_TEST, "in its menu goes to the inventory, which drafts one"]],
  },
  {
    check: "openers",
    file: "src/app/(app)/inventory/page.tsx",
    what: "next.set(QUERY_WORD.record, opening.recordId)",
    why: "the search of the top bar found one unit and the page loads with it open: the search asked before it went",
    proof: [["tests/hom-nay-dung-khung-chung/leave-page.test.tsx", "ô tìm trên thanh đầu"]],
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/use-filter-address.ts",
    what: 'window.history.replaceState(page?.state() ?? null, "", url)',
    why: "writes the filters only; the open record stays",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/grid-visit.tsx",
    what: 'window.history.replaceState(state, "", url)',
    why: "puts back the address of the grid that stays while the question is asked, and the one chosen once it is let go",
    proof: [
      [
        "tests/bam-quay-lai/visit.test.tsx",
        "asks, the grid and the whole address kept until the answer",
      ],
      ["tests/bam-quay-lai/visit.test.tsx", "let go: the grid of the address"],
    ],
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/grid-visit.tsx",
    what: "window.history.go(back)",
    why: "takes the person back to the step on show while a cell of the list still asks; the open unit is that step's own, so none is replaced",
    proof: [
      [
        "tests/bam-quay-lai/page.test.tsx",
        "Back while a cell still asks: the list waits, and the step come to keeps its filter",
      ],
    ],
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/grid-visit.tsx",
    what: 'history.replaceState(seen.state, "")',
    why: "gives a step made by a link inside the page the state of the step it left; the address is the same",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/grid-visit.tsx",
    what: 'window.history.replaceState({ ...window.history.state, [STRETCH]: name }, "")',
    why: "writes the grid's mark on the step the person is at; the address is the same",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/addressed-grid.tsx",
    what: 'window.history.pushState(null, "", `${window.location.pathname}${opened.step}`)',
    why: "the open entry of the second column pressed again: its list opens afresh as before this row, which asks nothing there; the address goes on with the same unit",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/photos/photo-part.tsx",
    what: 'window.history.replaceState(null, "", `${pathname}?${query}${hash}`)',
    why: "takes the photo the link named out of the address only; the open record stays (row ZL-7)",
  },
  {
    check: "openers",
    file: "src/modules/messaging/ui/send/send-to-customers.tsx",
    what: 'window.history.replaceState(null, "", `${pathname}${query.size > 0 ? `?${query}` : ""}${hash}`)',
    why: "takes the message to compose again out of the address only; the open record stays (row ZL-8)",
  },
  {
    check: "openers",
    file: "src/modules/company-config/ui/match-address.ts",
    what: 'window.history.replaceState(null, "", url)',
    why: "writes the filter only; no record opens on this screen",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/record-parts/more.tsx",
    what: "closeRecordAddress",
    why: "the listing was just removed: only its own record closes; another one open by then stays",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/record-parts/draft-state.ts",
    what: "openSavedRecordAddress",
    why: "the draft was just saved: if still open it turns into the record of its listing",
  },
  {
    check: "openers",
    file: "src/modules/listings/ui/record-parts/draft-open-unit.tsx",
    what: "openSavedRecordAddress",
    why: "the draft holds only the name of the unit whose record opens; with more in it the link asks (row NQ-C)",
  },
  {
    check: "openers",
    file: "src/modules/sharing/ui/inventory-send.tsx",
    what: "closePickAddress",
    why: "the address opened the send panel with no unit ticked: it closes before anything could be typed",
  },
  {
    check: "openers",
    file: `${INBOX}/inbox-screen.tsx`,
    what: 'window.history.pushState(null, "", withTask(withPlace(conversationHref(row), place), kind))',
    why: OTHER_CONVERSATION,
    proof: [[`${INBOX}/inbox-screen.test.tsx`, "the box of each keeps its own words"]],
  },
  {
    check: "openers",
    file: `${INBOX}/inbox-screen.tsx`,
    what: "window.history.back()",
    why: "back to the list of conversations it was opened from; its draft is kept",
    proof: [[`${INBOX}/inbox-screen.test.tsx`, "the box of each keeps its own words"]],
  },
  {
    check: "openers",
    file: `${INBOX}/inbox-screen.tsx`,
    what: 'window.history.pushState(null, "", withTask(place ? placeHref(place) : HOME, kind))',
    why: OTHER_CONVERSATION,
    proof: [[`${INBOX}/inbox-screen.test.tsx`, "the box of each keeps its own words"]],
  },
  {
    check: "openers",
    file: `${INBOX}/inbox-screen.tsx`,
    what: 'window.history.replaceState(null, "", withTask(inboxHref(contact, named, place), next))',
    why: "it changes only which conversations are listed: the address keeps the same conversation open",
  },
  {
    check: "locked",
    file: "src/components/candidate/record-panel.tsx",
    what: "previous === undefined",
    why: "the first record of the list: there is none before it",
  },
  {
    check: "locked",
    file: "src/components/candidate/record-panel.tsx",
    what: "next === undefined",
    why: "the last record of the list: there is none after it",
  },
  {
    check: "locked",
    file: "src/modules/company-config/ui/fee-part.tsx",
    what: 'load.kind !== "ready" || saving',
    why: "the fees are still loading, or did not load, and the part says so; or they are being saved",
  },
  {
    check: "locked",
    file: "src/modules/contacts/ui/contacts-grid.tsx",
    what: "revealing",
    why: "busy under another name: the numbers are being fetched",
  },
  {
    check: "locked",
    file: "src/modules/imports/ui/import-wizard.tsx",
    what: "agentsLoading",
    why: "busy under another name: the list is being read again",
  },
  {
    check: "locked",
    file: "src/modules/imports/ui/import-wizard.tsx",
    what: "held !== null",
    why: "the file is being written, or was written half way and waits for «Try again»: the foot of the screen says so",
  },
  {
    check: "locked",
    file: "src/modules/imports/ui/paste-add-dialog.tsx",
    what: "list.loading",
    why: "busy under another name: the list is being read again",
  },
  {
    check: "locked",
    file: "src/modules/imports/ui/read-from-file.tsx",
    what: "s.overLimit",
    why: "a sheet over the row limit cannot be read; the line under it says so",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/save-view-buttons.tsx",
    what: "busy || !view",
    why: "drawn only once the open view was changed; without a view there is nothing to save",
  },
  {
    check: "locked",
    file: "src/modules/messaging/ui/person/greeting-box.tsx",
    what: "sending",
    why: "busy under another name: the invitation is being sent; the button beside this one says so",
  },
  {
    check: "locked",
    file: "src/modules/messaging/ui/person/greeting-box.tsx",
    what: "sending",
    why: "busy under another name: the invitation is being sent; the button says so",
  },
  {
    check: "locked",
    file: "src/modules/sharing/ui/copy-panel.tsx",
    what: "units.length === 0 || over > 0",
    why: "no unit left, or over the limit: the panel shows the number and says the limit",
  },
  {
    check: "locked",
    file: "src/modules/sharing/ui/copy-panel.tsx",
    what: "got === undefined",
    why: "the photos are being prepared; the button says so",
  },
  {
    check: "locked",
    file: "src/modules/sharing/ui/send-strip.tsx",
    what: "!pick.canSend",
    why: "over the limit, or no ticked unit can be sent; the strip says which",
  },
  {
    check: "locked",
    file: "src/modules/workspace/ui/today-screen.tsx",
    what: "!online || calling !== null",
    why: "no network, or a call is open; the button's words change",
  },
  {
    check: "locked",
    file: "src/modules/imports/ui/import-wizard.tsx",
    what: "...waiting: undoing",
    why: "busy under another name: the import is being undone; «Try again»",
  },
  {
    check: "locked",
    file: "src/modules/imports/ui/import-wizard.tsx",
    what: "...waiting: undoing",
    why: "the same, for «Undo»",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/record-parts/call-missing.tsx",
    what: "locked",
    why: "the outcome chosen only records the call; a sentence above says so",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/record-parts/call-missing.tsx",
    what: "locked",
    why: "the same, for «type another»",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/record-parts/claim.tsx",
    what: "sending",
    why: "busy under another name: the claim is being sent",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/record-parts/keeper-change.tsx",
    what: 'busy={busy || choices === "loading"}',
    why: "a dialog's button: the people to choose from are still loading",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/report-unit-error.tsx",
    what: "busy={sending}",
    why: "a dialog's button, busy under another name",
  },
  {
    check: "locked",
    file: "src/modules/listings/ui/use-listing-cell-edit.tsx",
    what: "busy={applying}",
    why: "a dialog's button, busy under another name",
  },
  {
    check: "dates",
    file: "src/modules/imports/read-file.ts",
    what: "`${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`",
    why: "reads a date cell of a file into the form the rules take; not shown",
  },
  {
    check: "dates",
    file: "src/modules/imports/ui/copy.ts",
    what: "s.rows.toLocaleString",
    why: "a number of rows, not a date",
  },
  {
    check: "dates",
    file: "src/modules/listings/ui/cell-edit-copy.ts",
    what: "`${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}`",
    why: "the value a field starts from, in the form a person types it",
  },
  {
    check: "dates",
    file: "src/modules/listings/ui/listing-cell-edit.tsx",
    what: "Intl.DateTimeFormat",
    why: "works out today's day in Vietnam; not shown",
  },
];

export interface Debt {
  check: CheckName;
  file: string;
  what: string;
  /** The row of the roadmap that repays it. */
  row: string;
}

/** Empty since row NQ-C repaid the five the owner approved at the scope gate (24/12/2026); debt.test.ts keeps them. */
export const DEBTS: readonly Debt[] = [];

/** Pinned, so a new debt shows in the change that adds it. */
export const DEBT_COUNT = 0;

export const reasonsOf = (check: CheckName) => REASONS.filter((r) => r.check === check);
export const debtsOf = (check: CheckName) => DEBTS.filter((r) => r.check === check);

const RECORD_PARTS = "src/modules/listings/ui/record-parts";
const CALL = `${RECORD_PARTS}/call-mode.tsx`;
const DRAFT = "src/modules/listings/ui/listing-record-draft.tsx";
const EDIT = "src/modules/listings/ui/listing-record-edit.tsx";
const PROJECT = "src/modules/company-config/ui/project-field.tsx";

export const FREE: FreeNames = {
  dialogs: [{ tag: "FormDialog", off: "askBeforeDiscard" }],
  changes: ["onChange", "onValueChange", "onCheckedChange"],
  locks: ["readOnly", "disabled"],
  reasons: reasonsOf("free"),
};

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
    "SidebarInput",
  ],
  valueRoots: ["Autocomplete", "Combobox"],
  dialogs: [{ tag: "FormDialog", off: "askBeforeDiscard" }],
  leaveHooks: ["useRecordLeave"],
  askHooks: ["useRecordAsk", "useLeaveAsk"],
  ask: "ask",
  overlays: [
    "Sheet",
    "SheetContent",
    "Dialog",
    "DialogContent",
    "AlertDialog",
    "AlertDialogContent",
    "Drawer",
    "DrawerContent",
    "Popover",
    "PopoverContent",
    "FormDialog",
  ],
  dirty: "dirty",
  // Fields whose text lives in another file: which file holds it, and as what. The unit draft keeps every field in one
  // store, so its lines name the store; which of its parts count is a table that has to name them all (DRAFT_PARTS).
  stores: ["readDraft"],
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
    { file: PROJECT, what: "typed", holder: DRAFT, text: "store" },
    {
      file: "src/modules/listings/ui/draft-unit-fields.tsx",
      what: 'draft.unitValues[field] ?? ""',
      holder: DRAFT,
      text: "store",
    },
    { file: `${RECORD_PARTS}/draft-offer.tsx`, what: "draft.price", holder: DRAFT, text: "store" },
    { file: `${RECORD_PARTS}/draft-place-fields.tsx`, what: "value", holder: DRAFT, text: "store" },
    { file: `${RECORD_PARTS}/draft-unit-code.tsx`, what: "code", holder: DRAFT, text: "store" },
  ],
  reasons: reasonsOf("typed"),
};

export const OPENERS: OpenerNames = {
  home: PANEL,
  // These go straight. The other openers of the panel ask by themselves (frame.test.tsx), so they may be called anywhere;
  // one that would not is named where it stands in `home`.
  straight: ["openSavedRecordAddress", "closeRecordAddress", "closeSendAddress"],
  hands: ["useRecordAddress"],
  asksAll: ["leaveOpenRecord"],
  mustAsk: ["enterCallMode"],
  router: "useRouter",
  params: ["record", "them", "gui"],
  hrefs: ["draftHref", "sendHref", "seededDraftHref", "recordHref", "useRecordHref"],
  leaveHooks: TYPED.leaveHooks,
  askHooks: TYPED.askHooks,
  ask: TYPED.ask,
  reasons: reasonsOf("openers"),
};

export const LOCKED: LockedNames = {
  // A fieldset that is off locks every button inside it.
  buttons: [
    "Button",
    "ChoiceButton",
    "button",
    "AlertDialogAction",
    "AlertDialogCancel",
    "InputGroupButton",
    "fieldset",
  ],
  locks: ["disabled", "aria-disabled"],
  busy: ["busy", "saving", "writing", "switching"],
  reasons: reasonsOf("locked"),
  debts: debtsOf("locked"),
};

export const DATES: DateNames = {
  home: "src/lib/format/",
  libraries: ["date-fns", "dayjs", "moment", "luxon"],
  reasons: reasonsOf("dates"),
  debts: debtsOf("dates"),
};

/** The head of a screen, and the property its button comes through. */
export const HEAD = { tag: "PageHeader", prop: "action" };
