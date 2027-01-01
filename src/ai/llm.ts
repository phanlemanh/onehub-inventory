/** The small layer around the Anthropic SDK. Everything that calls Claude goes through here. */
import Anthropic from "@anthropic-ai/sdk";

export const DEFAULT_MODEL = "claude-opus-5-5";

/** Tokens used by this process, for logs and evals. */
export const usage = { inputTokens: 0, outputTokens: 0 };

/** Claude declined the request (stop_reason "refusal"). It says what the call cost; the application decides what to do. */
export class LLMRefusedError extends Error {
  constructor(
    message: string,
    readonly inputTokens = 0,
    readonly outputTokens = 0,
  ) {
    super(message);
  }
}

/** The part of the SDK client this code uses, so tests can pass a fake. */
export type LLMClient = Pick<Anthropic, "messages">;

export function modelName(): string {
  return process.env["CLAUDE_MODEL"] || DEFAULT_MODEL;
}

/** The library writes nothing of its own: at its debug level, which ANTHROPIC_LOG sets, it logs whole requests and answers. */
export function makeClient(): Anthropic {
  return new Anthropic({ logLevel: "off" });
}

interface Checkable {
  stop_reason: string | null;
  usage?: { input_tokens: number; output_tokens: number };
}

/** Count usage and stop on a refusal. Call this before reading the response content. */
export function checked<T extends Checkable>(response: T): T {
  const inputTokens = response.usage?.input_tokens ?? 0;
  const outputTokens = response.usage?.output_tokens ?? 0;
  usage.inputTokens += inputTokens;
  usage.outputTokens += outputTokens;
  if (response.stop_reason === "refusal")
    throw new LLMRefusedError("Claude declined this request", inputTokens, outputTokens);
  return response;
}
