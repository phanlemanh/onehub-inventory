import { beforeEach, describe, expect, it } from "vitest";

import { LIMITS, type InboundMessage } from "../../../src/modules/messaging/service-protocol.ts";
import { MessageQueue } from "../src/message-queue.ts";

const CHANNEL = "00000000-0000-4000-8000-00000000000c";
const message = (n: number, more: Partial<InboundMessage> = {}): InboundMessage => ({
  channelId: CHANNEL,
  generation: 1,
  account: "a1",
  messageRef: `m${n}`,
  from: "u1",
  agoMs: 0,
  body: { kind: "text", text: "marker" },
  ...more,
});

let clock: number;
let queue: MessageQueue;
beforeEach(() => {
  clock = 1_000;
  queue = new MessageQueue(() => clock);
});
const refs = (messages: InboundMessage[]) => messages.map((m) => m.messageRef);

describe("messages on their way to the product", () => {
  it("keeps a message until the product stored it", () => {
    queue.add(message(1));
    expect(refs(queue.next())).toEqual(["m1"]);
    expect(refs(queue.next())).toEqual(["m1"]);
    queue.received(["m1"]);
    expect(queue.next()).toEqual([]);
    expect(queue.size).toBe(0);
  });

  it("holds the same message once", () => {
    queue.add(message(1));
    queue.add(message(1, { body: { kind: "other" } }));
    expect(queue.next()).toEqual([message(1)]);
  });

  it("tells two accounts' messages with the same id apart", () => {
    queue.add(message(1));
    queue.add(message(1, { account: "a2" }));
    expect(queue.next()).toHaveLength(2);
  });

  it("gives 45 messages in calls of 20, 20 and 5, in the order they came", () => {
    for (let n = 0; n < 45; n++) queue.add(message(n));
    const sizes: number[] = [];
    const all: string[] = [];
    for (let some = queue.next(); some.length > 0; some = queue.next()) {
      sizes.push(some.length);
      all.push(...refs(some));
      queue.received(refs(some));
    }
    expect(sizes).toEqual([20, 20, 5]);
    expect(all).toEqual(Array.from({ length: 45 }, (_, n) => `m${n}`));
  });

  it("keeps a call under its size in bytes, not in characters", () => {
    const text = "ế".repeat(LIMITS.receiveChars);
    for (let n = 0; n < 20; n++) queue.add(message(n, { body: { kind: "text", text } }));
    const some = queue.next();
    expect(some.length).toBeGreaterThan(1);
    expect(Buffer.byteLength(JSON.stringify(some))).toBeLessThanOrEqual(LIMITS.messageCallBytes);
  });

  it("keeps a call of photos with the longest addresses and words under its size", () => {
    const address = `https://a.zdn.example/${"a".repeat(LIMITS.pictureAddressChars - 22)}`;
    const picture = { small: address, large: address, caption: "ế".repeat(LIMITS.captionChars) };
    for (let n = 0; n < 40; n++) queue.add(message(n, { body: { kind: "photo", picture } }));
    let brought = 0;
    for (let some = queue.next(); some.length > 0; some = queue.next()) {
      expect(Buffer.byteLength(JSON.stringify(some))).toBeLessThanOrEqual(LIMITS.messageCallBytes);
      brought += some.length;
      queue.received(refs(some));
    }
    expect(brought).toBe(40);
  });

  it("gives the age of a message at the moment it leaves", () => {
    queue.add(message(1, { agoMs: 500 }));
    clock += 7_000;
    expect(queue.next()[0]!.agoMs).toBe(7_500);
  });

  it("forgets only what it had handed out", () => {
    queue.add(message(1));
    queue.received(["m1"]);
    expect(refs(queue.next())).toEqual(["m1"]);
  });

  it("lets go of the messages of a channel this service no longer holds", () => {
    queue.add(message(1));
    queue.add(message(2, { generation: 2 }));
    queue.add(message(3, { channelId: "other" }));
    queue.keepOnly(new Map([[CHANNEL, 2]]));
    expect(refs(queue.next())).toEqual(["m2"]);
  });
});
