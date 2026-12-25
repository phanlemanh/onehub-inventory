// The messages of people on their way to the product. They live in memory only: what is lost when the process ends comes
// back when Zalo is asked for the recent messages at the next connection.
import { LIMITS, type InboundMessage } from "../../../src/modules/messaging/service-protocol.ts";

const keyOf = (m: InboundMessage) => `${m.channelId} ${m.account} ${m.messageRef}`;

export class MessageQueue {
  readonly #now: () => number;
  readonly #held = new Map<string, { message: InboundMessage; at: number }>();
  /** The keys of the last call: only these can have been received. */
  #given: string[] = [];

  constructor(now: () => number) {
    this.#now = now;
  }

  get size(): number {
    return this.#held.size;
  }

  add(message: InboundMessage): void {
    const key = keyOf(message);
    if (!this.#held.has(key)) this.#held.set(key, { message, at: this.#now() });
  }

  /** What the next call carries, oldest first. It stays here until received(). */
  next(): InboundMessage[] {
    const now = this.#now();
    const some: InboundMessage[] = [];
    this.#given = [];
    let bytes = 2; // the brackets
    for (const [key, { message, at }] of this.#held) {
      const aged = { ...message, agoMs: message.agoMs + now - at };
      bytes += Buffer.byteLength(JSON.stringify(aged)) + 1;
      if (some.length === LIMITS.messagesPerCall || bytes > LIMITS.messageCallBytes) break;
      some.push(aged);
      this.#given.push(key);
    }
    return some;
  }

  /** The product has these messages of the last call, those it does not keep among them. */
  received(refs: string[]): InboundMessage[] {
    const theirs = new Set(refs);
    const gone: InboundMessage[] = [];
    for (const key of this.#given) {
      const message = this.#held.get(key)?.message;
      if (!message || !theirs.has(message.messageRef)) continue;
      this.#held.delete(key);
      gone.push(message);
    }
    return gone;
  }

  /** The product hears only who holds a channel in its present generation: other messages would wait here for ever. */
  keepOnly(generations: Map<string, number>): void {
    for (const [key, { message }] of this.#held)
      if (generations.get(message.channelId) !== message.generation) this.#held.delete(key);
  }

  clear(): void {
    this.#held.clear();
  }
}
