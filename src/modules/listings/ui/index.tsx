// UI door of the listings module: the inventory grid (roadmap row 2, _acceptance/bang-hang-ban-doc).
export { InventoryGrid } from "./inventory-grid";
export { AddressedInventoryGrid } from "./addressed-grid";
export { inventoryOpening, type InventoryOpening } from "./opening-filters";
export { StatusMenu, countByStatus, everyStatusWords, statusMenuWords } from "./status-menu";
export {
  COMPLEX_FIELD,
  INVENTORY_FIELDS,
  INVENTORY_GROUP_BY,
  findByCode,
  searchHref,
  searchSuggestions,
  SEARCH_PARAM,
  type SearchKind,
  type SearchSuggestion,
  inventoryFiltersFrom,
  inventoryOpeningFor,
  inventoryStatusHref,
  FEE_INCLUSION_FIELD,
  NET_TO_SELLER_FIELD,
  NET_BASIS_FIELD,
  type NetBasis,
  cardNetOf,
  inventoryColumns,
  type InventoryCustomColumn,
  type InventoryFeeHeaders,
  inventoryRows,
  inventoryStateFrom,
  inventoryEdgeRowsFrom,
  type CodeMatch,
  type InventoryAsk,
  type InventoryField,
  type InventoryHeaders,
  type InventoryState,
  type InventoryUnit,
  KEEPER_FIELD,
  NOBODY_KEY,
  keeperLabels,
  type KeeperColumnWords,
  type AttributeHeaders,
} from "./inventory-rows";
export {
  ListingCard,
  ListingRecordBody,
  listingRecord,
  reportFieldsOf,
  listingView,
  type FullRecordInput,
  type ListingView,
} from "./listing-record";
export {
  ListingRecordFull,
  type ListingRecordData,
  type RecordLabels,
  type RecordListing,
} from "./listing-record-full";
// The unit record beside a list that is not the grid (Today), in the same frame.
export {
  ListingListRecord,
  useListingRecord,
  type ListRecordUnits,
  type ListingRecordDoor,
} from "./listing-list-record";
export { RECORD_COPY, confirmationSentence } from "./record-copy";
export {
  DetailsEditProvider,
  type DetailsEditApi,
  type ListingDetails,
} from "./listing-details-edit";
export { ListingCellEdit, type CustomCellField, type CustomEdit } from "./listing-cell-edit";
export {
  DETAIL_COLUMN_FIELDS,
  detailCellFields,
  detailCells,
  detailChange,
  type DetailColumnWords,
} from "./detail-cells";
export { CopyLink, recordLink } from "./copy-link";
export { ENTRY_COPY } from "./entry-copy";
export {
  QUERY_WORD,
  OLD_LINK_WORD,
  englishQuery,
  inventoryAddress,
  inventoryParams,
} from "./query-words";
export { SAVED_VIEW_PARAM, gridView, savedViewHref, storedView } from "./saved-view-api";
export { savedViewCopy, type SavedViewCopy, type SavedViewLabels } from "./saved-view-copy";
export { GridVisits } from "./grid-visit";
export { InventoryWaysBack } from "./ways-back";
export { MissingViewNote } from "./missing-view";
export { VIEW_NAME_ON_BUTTON_MAX, ViewsButton, viewsButtonLabel } from "./views-button";
export {
  CELL_EDIT_CONCEPTS,
  cellEditLabels,
  type CellEditConcept,
  type CellEditLabels,
} from "./cell-edit-copy";
export { UnitJump } from "./unit-jump";
// Row 3h: the listing's own unit attributes — the words, the catalog mark and its three looks.
export {
  MARK_LOOKS,
  UNIT_ATTRIBUTE_COPY,
  attributeText,
  markLookFrom,
  type MarkLook,
  type UnitAttributeWords,
} from "./unit-attribute-copy";
export { AttributeDiffersMark } from "./attribute-differs-mark";
export { AttributeDiffersSign } from "./attribute-differs-sign";
export { ASK_COPY, type AskWords } from "./ask-copy";
export {
  GEO_PARAM,
  geoFiltersFor,
  geoHref,
  geoSections,
  geoTree,
  placeFor,
  withoutPlace,
  type BuildingPlace,
  type GeoNode,
} from "./geo-tree";
export { RecordStandInProvider, standInTyped, type RecordStandIns } from "./record-parts/stand-ins";
export type {
  DraftPartProps,
  RecordAction as RecordSlotRequest,
  RecordPartProps,
} from "./record-parts/types";
// VP10-4: the inventory head's one button, and the draft of a new unit record.
export { InventoryHeadAction } from "./inventory-head-action";
export { type DraftWords } from "./listing-record-draft";
export { AddRow, type AddRowProps } from "./add-row";
export { PasteAddOpener, type AddRowPasteColumn, type OpenPasteAdd } from "./add-row-paste";
// The photos that go with a unit sent to a customer (row 16a): one door for the server and the sample company.
export { sharePhotos, type SampleRows, type SharePhoto } from "./photos/share-photos";
export { LostCallMemory } from "./record-parts/call-lost";
export {
  CallResultPanel,
  type CallDoor,
  type CallOutcome,
  type CallTyped,
} from "./record-parts/call-result";
export { CALL_NOTE, NEW_PRICE } from "./record-parts/call-copy";
// Row ZL-6: a unit nobody keeps, beside the message that cannot be recorded for want of a keeper.
export { claimOverHttp, claimWords } from "./record-parts/claim";
export {
  ChangeKeeperDialog,
  closeChangeKeeper,
  openChangeKeeper,
} from "./record-parts/keeper-change";
// Row ZL-7: a photo taken from a conversation is drawn again in the browser as one picked by hand is.
export { redraw } from "./photos/redraw";
export type { CallPick } from "./record-parts/call-mode-rules";
export { useLastCalls } from "./record-parts/last-calls";
