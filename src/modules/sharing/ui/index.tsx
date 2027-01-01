// UI door of the sharing module. Row ZL-8 took the grid of the share links away: the screen of what was sent is drawn by messaging.
export { SentRecordBody, sentRecord } from "./sent-record";
export {
  SENT_FIELDS,
  sentColumns,
  sentRows,
  sentStateFrom,
  type SentField,
  type SentState,
} from "./sent-rows";
export {
  SAMPLE_RECIPIENT_PREFIX,
  SAMPLE_SHARE_ID_PREFIX,
  buildSampleShareLinks,
  checkShareLinks,
  sampleShareLinkId,
  type SampleShareLinks,
} from "../sample";
// Sending units to a customer (roadmap row 16, _acceptance/gui-link; row 16a, _acceptance/chep-cho-khach: copy, no link).
export { SEND_COPY } from "./send-copy";
export { SendStrip, type SendStripProps } from "./send-strip";
// Row chep-1-o-gui-khach: what the sender is told of the fields left out of a text.
export { HeldBackNote } from "./held-back-note";
export {
  InventorySend,
  type InventorySendProps,
  type SendUnit,
  type StartWith,
} from "./inventory-send";
// Row ZL-8 (`gui-can-qua-zalo-cua-san`): a second lane in the drawer, drawn by another module.
export {
  SendDraftContext,
  useSendDraft,
  type DraftUnit,
  type SendDraft,
  type SendLane,
} from "./send-lane";
