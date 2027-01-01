// Public, browser-safe API of the messaging module (rows ZL-1 and ZL-2, decisions 0093 and 0101). Server code goes in ./server.ts.
export type {
  Ask,
  AskMark,
  AskSent,
  AsksView,
  AskView,
  NextTasks,
  Reply,
  Talk,
  TasksView,
} from "./ask";
export { asking, markOf, PRESSES_ASKED } from "./ask";
export { forBuyersAlone } from "./buyers-alone";
export type { ChannelView } from "./channel";
export type {
  AskOf,
  ChannelState,
  ConversationRow,
  ConversationView,
  EntryView,
  InboxView,
  NotSentReason,
  SendBlock,
} from "./conversation";
export { isWaiting } from "./conversation";
export type { RelationView, ZaloPeople } from "./relation";
export type { ReadingView, RecordedLine } from "./reply/view";
// The sample company's owners on the network, for the pages without a database (row ZL-4).
export { sampleAsks, sampleZaloBuyers, sampleZaloPeople } from "./sample";
// Row ZL-8: what the sample company sent to buyers.
export { buildSampleSent } from "./sent-sample";
export { tabOwner } from "./tab-owner";
// Row ZL-5: the words of a message and of its time as the inbox says them, for Today to say the same. Text only, no component.
export { BUYER_COPY } from "./buyer-copy";
export { bodySentence, NEXT_TASK } from "./ui/inbox/copy";
export { moment } from "./ui/copy";
