// The company-config module's React components (row 7e): the screen the company layer screen and its forms.
export { AddressedLayerScreen } from "./addressed-layer-screen";
export { CompanyLayerScreen } from "./layer-screen";
export { FeePart } from "./fee-part";
export { PendingProjectsPart } from "./link-project";
export {
  forcedStateFrom,
  LAYER_PARTS_SHOWN,
  GRID_PARTS,
  LAYER_ROUTE,
  layerPartFrom,
  layerPartHref,
  PART_TITLE,
  type ForcedState,
  type GridPart,
  type ShownPart,
} from "./copy";
export { FEE_VERSIONS_COPY, feeItemName, includedItemsLine } from "./fee-copy";
// Row DT-5: the project field and what its draft sends.
export { ProjectField, type ProjectFieldProps } from "./project-field";
export {
  NO_PROJECT,
  pickOf,
  projectRefusal,
  projectToSend,
  sameProjectDraft,
  type ProjectDraft,
  type ProjectPick,
} from "./project-suggest";
