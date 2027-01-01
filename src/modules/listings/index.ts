// Public, browser-safe API of the listings module. Server code goes in ./server.ts.
// Sample data (roadmap row 1): compose catalog → listings → contacts by passing ids, see _acceptance/du-lieu-mau/design.md.
export * from "./sample";
// Row 10: what the inventory reads for one company, from the database or the sample company.
export * from "./inventory-data";
// Full unit record (row 3b): completeness, confirmation age, listings of a unit, unit kind.
export * from "./record";
// Edit rules (roadmap row 4, _acceptance/sua-tren-o): reading a typed price, asking again, status moves and needs.
export * from "./edit-rules";
// The save door of an edit (row 4): the four outcomes of the real write path, on the sample listings until row 10.
export * from "./save-door";
// Reading one pasted cell (row 5, _acceptance/dan-tu-excel): a pasted word on a price or a status, by the row 4 rules.
export * from "./paste-rules";
// Row 12: taking back an earlier listing's details, and whether that starts ticked.
export * from "./reuse";
// The public photo rule (rows 15 and 16a): which photos may go out, in order; the server and the sample company share it.
export {
  fullPhotoHref,
  publicPhotoOrder,
  type PhotoRow,
  type PublicPhoto,
} from "./public-photo-order";
// Saved views (row 2c): what a view holds and the one name rule, shared by the naming dialog and the API.
export {
  checkViewName,
  normalizeViewName,
  SAVED_VIEW_NAME_MAX,
  SAVED_VIEW_SCREENS,
  SAVED_VIEWS_BASE_PATH,
  SavedViewState,
  type SavedView,
  type SavedViewNameError,
  type SavedViewScreen,
} from "./saved-view";
// Row BL-1: the words of the inventory's address the proxy holds back from Next and hands to the page.
export { HELD_HEADER, HELD_WORDS, holdBack, wholeQuery } from "./inventory-address";
// Asking the listing agent and reporting wrong unit details (row 3e): the two internal messages, pure.
export {
  askListAgentMessage,
  recordLink,
  recordPath,
  REPORT_BASIS_MAX,
  REPORT_RIGHT_MAX,
  reportReady,
  reportTitle,
  unitErrorReport,
  type UnitErrorReport,
} from "./messages";
export * from "./custom-rules";
// The inventory head's one button (VP10-4, Hỏi-2): import until the draft save slot is filled, then add a unit.
export { pageHeadAction, type PageHeadAction } from "./page-head";
// A listing's own values of five unit attributes (row 3h): which value wins over the catalog, and the readers.
export * from "./unit-attributes";
// Row DT-8: the eight land and road values of a low-rise unit, own over catalog over row.
export * from "./land-road";
// A listing's history (row 3c): the one rule of which events a change writes; rows 12 and 15 build theirs here too.
export {
  CUSTOM_VALUE_KINDS,
  FIELD_CLASS,
  createdEvent,
  eventsOf,
  type CreatedSource,
  type EventsContext,
  type FieldClass,
  type FieldTrace,
  type ListingEventDraft,
} from "./events";
// Photos of a listing (row 15): the limits, what a file is by its first bytes, which files of one pick go in.
export { checkPick, PHOTO_LIMITS, type PhotoRejectReason, sniffImage } from "./photos";
// Ready to list (row 15, AC-10): the one rule of the record's move-to-Active button, checked again by the server.
export { READY_CONDITIONS, type ReadyCondition, readyToList } from "./ready";
// Today (row 14): the one rule of the «Gọi chỉnh giá» list and the two counts of the fresh-stock line.
export * from "./today-queue";
export type { TodayData } from "./today-data";
// A call to the owner (row 14a): the outcomes, the note limit and an outcome's label.
export {
  NEEDS_READY,
  OUTCOME_TARGET,
  outcomeFits,
  OUTCOMES_BY_STATUS,
  OWNER_CALL_NOTE_MAX,
  OWNER_CALL_DOOR_OUTCOMES,
  OWNER_CALL_OUTCOMES,
  outcomeLabelCode,
  RECORD_ONLY_OUTCOMES,
  sourceTakes,
  type OwnerCallSource,
} from "./owner-call";
// Row 14b (can-cu-tra-gia): which of the company's own listings compare with the one called, their band and percents.
export {
  bandOf,
  bandOfComparables,
  bedroomsOf,
  comparableNet,
  COMPARABLES_MAX,
  percentOff,
  pickComparables,
  type Band,
  type ComparableCandidate,
  type ComparableScope,
  type ComparableSubject,
  type ComparablesView,
  type ComparableView,
  type PercentOff,
} from "./comparables";
// Field sets by property subtype (row DT-7): which kind a unit is, which fields it shows and counts, the guessed subtype.
export * from "./field-set";
// Row ZL-6: the prices in a sentence an owner wrote, and the facts of a unit a reply may be recorded on.
export * from "./price-in-text";
// Row ZL-2: a unit beside the conversation with its owner.
export type { KeptUnit, UnitBeside } from "./kept-units";
export type { UnkeptUnit } from "./reply-units";
// Row ZL-7: a link that opens a unit at one of its photos.
export { composePath, photoPath } from "./messages";
