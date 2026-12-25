import "server-only";

// The one call of row ZL-6, and the one file of the messaging module that reaches src/ai with a request: it sends what
// `outgoing` let out, and writes one log line of counts and times, never a word of a message or of the answer.
import { LLMRefusedError, makeClient, modelName, type LLMClient } from "@/ai/llm";
import { askOwnerReply, ReplyInvalidError, type RawReply } from "@/ai/owner-reply";

import type { Outgoing } from "./outgoing";

export interface ReplyCallLog {
  outcome: "ok" | "refused" | "timeout" | "invalid" | "error";
  ms: number;
  inputTokens: number;
  outputTokens: number;
}

export interface AskDeps {
  /** The client to call, or null when the server has no key: then nothing is sent. */
  client(): LLMClient | null;
  log(line: ReplyCallLog): void;
  timeoutMs: number;
}

/** The model that would be asked now: what a measure vouches for holds for that one only. */
export const readingModel = (): string => modelName();

/** A reading that takes longer is dropped: the messages have been on the screen all along. */
export const REPLY_TIMEOUT_MS = 10_000;

function outcomeOf(err: unknown, signal: AbortSignal): ReplyCallLog["outcome"] {
  if (err instanceof LLMRefusedError) return "refused";
  if (err instanceof ReplyInvalidError) return "invalid";
  return signal.aborted ? "timeout" : "error";
}

/** What the machine understood, or that it failed. Every failure looks the same to the caller. */
export async function askReply(request: Outgoing, deps: AskDeps): Promise<RawReply | "failed"> {
  const client = deps.client();
  if (!client) return "failed";
  const started = Date.now();
  const signal = AbortSignal.timeout(deps.timeoutMs);
  const say = (outcome: ReplyCallLog["outcome"], cost = { inputTokens: 0, outputTokens: 0 }) =>
    deps.log({
      outcome,
      ms: Date.now() - started,
      inputTokens: cost.inputTokens,
      outputTokens: cost.outputTokens,
    });
  try {
    const got = await askOwnerReply(request, client, signal);
    say("ok", got);
    return got.answer;
  } catch (err) {
    // A refusal and an answer that cannot be read were paid for all the same.
    const paid = err instanceof LLMRefusedError || err instanceof ReplyInvalidError;
    say(outcomeOf(err, signal), paid ? err : undefined);
    return "failed";
  }
}

/** The real dependencies: Claude when the server has a key, and a log line on the server console. */
export function defaultReplyDeps(env: NodeJS.ProcessEnv = process.env): AskDeps {
  return {
    client: () => (env["ANTHROPIC_API_KEY"] ? makeClient() : null),
    log: (line) => console.info("[tra-loi-chu-nha]", JSON.stringify(line)),
    timeoutMs: REPLY_TIMEOUT_MS,
  };
}
