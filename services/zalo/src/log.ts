// The log takes an event of this list, a kind of fault or of task of two other lists, and numbers. It takes no text, because an error of
// the Zalo library carries the answer it got, session included.
import type { TaskKind } from "../../../src/modules/messaging/service-protocol.ts";
import { FAULTS, type Fault } from "./fault.ts";

const EVENTS = [
  "started",
  "stopped",
  "connected",
  "dropped",
  "expired",
  "login-failed",
  "login-timeout",
  "login-refused",
  "key-written",
  "key-removed",
  "key-unreadable",
  "code-created",
  "code-ended",
  "message-unreadable",
  "message-handed-over",
  "caught-up",
  "task-claimed",
  "task-started",
  "task-ended",
  "door-refused",
  "product-unreachable",
  "self-closed",
  "stalled",
  "internal-error",
] as const;
export type LogEvent = (typeof EVENTS)[number];
const KINDS: TaskKind[] = ["send-text", "find-user", "read-profile", "ask-friend"];

const ID = /^[0-9a-f-]{36}$/;

export function log(
  event: LogEvent,
  fields: {
    channelId?: string;
    code?: number;
    attempt?: number;
    fault?: Fault;
    kind?: TaskKind;
  } = {},
): void {
  if (!EVENTS.includes(event)) return;
  const line: Record<string, string | number> = { at: new Date().toISOString(), event };
  if (fields.channelId && ID.test(fields.channelId)) line.channelId = fields.channelId;
  if (fields.fault && FAULTS.includes(fields.fault)) line.fault = fields.fault;
  if (fields.kind && KINDS.includes(fields.kind)) line.kind = fields.kind;
  if (typeof fields.code === "number") line.code = fields.code;
  if (typeof fields.attempt === "number") line.attempt = fields.attempt;
  process.stdout.write(`${JSON.stringify(line)}\n`);
}
