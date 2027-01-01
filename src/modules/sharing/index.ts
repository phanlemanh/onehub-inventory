// Public, browser-safe API of the sharing module. Server code goes in ./server.ts.
export {
  checkSendDraft,
  defaultSendMessage,
  RECIPIENT_NAME_MAX,
  SEND_MAX_LISTINGS,
  SEND_MESSAGE_MAX,
  SHARE_CODE_PATTERN,
  type SendCandidate,
  type SendDraftProblem,
} from "./send";
export {
  dropFromPick,
  notSendableWhy,
  readPick,
  togglePick,
  togglePickVisible,
  type NotSendableWhy,
  type SendPick,
} from "./pick";
export {
  floorBand,
  PUBLIC_UNIT_FIELDS,
  publicUnit,
  publicUnitText,
  SHARE_PHOTOS_MAX,
  sharePhotoFiles,
  type FloorBand,
  type PublicUnit,
  type PublicUnitField,
  type PublicWords,
  type SharedPhoto,
} from "./public-unit";
export { customerCopies, type CustomerCopy } from "./customer-copy";
export {
  MAX_MESSAGE_CHARS,
  MAX_UNITS_IN_MESSAGE,
  messageDigest,
  unitsMessage,
} from "./units-message";
// Row ZL-7: the words a person typed and the card of a unit as one message.
export { withCard } from "./with-card";
