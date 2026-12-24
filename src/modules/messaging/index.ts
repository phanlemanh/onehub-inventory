// Public, browser-safe API of the messaging module (rows ZL-1 and ZL-2, decisions 0093 and 0101). Server code goes in ./server.ts.
export type { ChannelView } from "./channel";
export type {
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
