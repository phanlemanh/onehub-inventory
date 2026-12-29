import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import type { ServiceRequest } from "./service-protocol";
import { readServiceRequest, serviceKeyAccepted } from "./service-request";

const KEY = randomBytes(32).toString("base64");
const ID = "0b9f2c1e-6f0a-4d57-9d0c-1f2e3a4b5c6d";
const OTHER = "1c9f2c1e-6f0a-4d57-9d0c-1f2e3a4b5c6d";
const FULL: ServiceRequest = {
  instance: ID,
  holds: [{ companyId: ID, generation: 3 }],
  channels: [
    { channelId: ID, generation: 3, state: "open", sinceMs: 0, lastMessageAgoMs: 1_200 },
    { channelId: ID, generation: 3, state: "expired", sinceMs: 5, reason: "kicked" },
  ],
  attempts: [
    { attemptId: ID, step: "waiting", image: "iVBORw0KGgo=" },
    { attemptId: ID, step: "scanned", name: "[Tên]" },
  ],
};
const read = (body: unknown) =>
  readServiceRequest(
    new Request("http://localhost/", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const withAttempt = (attempt: object) => ({
  ...FULL,
  attempts: [{ attemptId: ID, step: "waiting", ...attempt }],
});

describe("the key of the service", () => {
  it("is accepted only as the exact bearer of a configured key", () => {
    expect(serviceKeyAccepted(`Bearer ${KEY}`, KEY)).toBe(true);
    for (const header of [null, "", KEY, `Bearer ${KEY}x`, `Bearer ${KEY.slice(1)}`, "Bearer "])
      expect(serviceKeyAccepted(header, KEY), String(header)).toBe(false);
  });

  it("opens nothing while the product has no key, or a short one", () => {
    const short = KEY.slice(0, 31);
    for (const configured of [undefined, "", short])
      expect(serviceKeyAccepted(`Bearer ${configured ?? ""}`, configured)).toBe(false);
    expect(serviceKeyAccepted("Bearer undefined", undefined)).toBe(false);
    expect(serviceKeyAccepted(`Bearer ${KEY.slice(0, 32)}`, KEY.slice(0, 32))).toBe(true);
  });
});

describe("the report of the service", () => {
  it("is read as it was sent", async () => {
    expect(await read(FULL)).toEqual(FULL);
  });

  it.each([
    ["no JSON", "{"],
    ["null", "null"],
    ["an unknown field", { ...FULL, text: "x" }],
    ["an unknown field of a channel", { ...FULL, channels: [{ ...FULL.channels[0], text: "x" }] }],
    ["an unknown field of a code", withAttempt({ cookie: "x" })],
    ["an unknown state", { ...FULL, channels: [{ ...FULL.channels[0], state: "new" }] }],
    ["a negative age", { ...FULL, channels: [{ ...FULL.channels[0], sinceMs: -1 }] }],
    ["an id that is no id", { ...FULL, instance: "x" }],
    ["an image that is no base64", withAttempt({ image: "<svg>" })],
    ["an image over 200 KB", withAttempt({ image: "A".repeat(200 * 1024 + 4) })],
    ["a body over 300 KB", JSON.stringify(FULL) + " ".repeat(300 * 1024)],
  ])("is refused with %s", async (_, body) => {
    expect(await read(body)).toBeNull();
  });

  it("stops reading a body that is too long, whatever length it announces", async () => {
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(new Uint8Array(64 * 1024));
        if (pulled === 1_000) controller.close();
      },
    });
    const init = { method: "POST", body, duplex: "half", headers: { "content-length": "10" } };
    expect(await readServiceRequest(new Request("http://localhost/", init))).toBeNull();
    expect(pulled).toBeLessThan(10);
  });

  it("keeps an odd account name from blocking every later report", async () => {
    const report = await read(withAttempt({ step: "scanned", name: `A\u0000B${"c".repeat(300)}` }));
    expect(report?.attempts[0]?.name).toBe(`AB${"c".repeat(198)}`);
    // Half an emoji is text the database refuses, whether it came that way or was cut here.
    const half = await read(withAttempt({ step: "scanned", name: `\ud83d${"🏠".repeat(201)}` }));
    expect(half?.attempts[0]?.name).toBe("🏠".repeat(200));
  });
});

describe("messages and tasks", () => {
  const message = (more: object = {}) => ({
    channelId: ID,
    generation: 3,
    account: "hash",
    messageRef: "m1",
    from: "u1",
    agoMs: 40,
    body: { kind: "text", text: "Bên mình còn không?" },
    ...more,
  });
  const TASKS: ServiceRequest = {
    ...FULL,
    run: ID,
    accounts: [{ channelId: ID, generation: 3, account: "hash" }],
    can: ["send-text", "find-user", "read-profile"],
    claims: [ID],
    results: [
      { taskId: ID, outcome: "done", kind: "send-text", messageRef: "m9" },
      { taskId: ID, outcome: "done", kind: "find-user", found: false },
      {
        taskId: ID,
        outcome: "done",
        kind: "find-user",
        found: true,
        user: "u1",
        name: "[Tên]",
        avatarUrl: "https://example.test/a.jpg",
        relation: "none",
      },
      { taskId: ID, outcome: "done", kind: "read-profile", phone: "0900000001" },
      { taskId: ID, outcome: "done", kind: "ask-friend", now: "asked" },
      { taskId: ID, outcome: "not-done", why: "refused", code: -216 },
      { taskId: ID, outcome: "unclear" },
    ],
    messages: [
      message() as never,
      message({ messageRef: "m2", body: { kind: "photo" } }) as never,
      message({ messageRef: "m3", body: { kind: "text", text: "dài", cut: true } }) as never,
    ],
  };
  const messages = async (...some: object[]) =>
    (await read({ ...FULL, run: ID, messages: some }))?.messages;

  it("are read as they were sent", async () => {
    expect(await read(TASKS)).toEqual(TASKS);
  });

  it.each([
    ["a task result with a field of its own", { results: [{ ...TASKS.results![0], text: "x" }] }],
    ["a result that says two things", { results: [{ taskId: ID, outcome: "unclear", code: 1 }] }],
    ["a code that is no number", { results: [{ ...TASKS.results![5], code: "x" }] }],
    ["a reason we do not know", { results: [{ taskId: ID, outcome: "not-done", why: "tired" }] }],
    ["work we do not know", { can: ["post-to-group"] }],
    ["a claim that is no id", { claims: ["x"] }],
    ["a run that is no id", { run: "x" }],
    ["21 messages", { messages: Array.from({ length: 21 }, () => message()) }],
    [
      "over 200 KB of messages",
      {
        messages: Array.from({ length: 8 }, () =>
          message({ body: { kind: "text", text: "ấ".repeat(9_000) } }),
        ),
      },
    ],
    ["a message without its ref", { messages: [{ ...message(), messageRef: undefined }] }],
    ["messages of no run", { run: undefined, messages: [message()] }],
  ])("are refused with %s", async (_, more) => {
    expect(await read({ ...TASKS, ...more })).toBeNull();
  });

  const PICTURE = {
    small: "https://a.example.test/s.jpg",
    large: "https://a.example.test/l.jpg",
    caption: "Phòng khách",
  };
  it("bring a photo with its addresses and its words, or without", async () => {
    const some = [
      message({ body: { kind: "photo", picture: PICTURE } }),
      message({ body: { kind: "photo", picture: { ...PICTURE, caption: undefined } } }),
      message({ body: { kind: "photo", picture: { ...PICTURE, set: { id: "7", index: 0 } } } }),
      message({ body: { kind: "photo" } }),
    ];
    expect(await messages(...some)).toEqual(some);
  });

  it.each([
    ["a field we do not know", { ...PICTURE, name: "x" }],
    ["one address", { small: PICTURE.small }],
    ["an address that is none", { ...PICTURE, large: "x" }],
    ["an address of another kind", { ...PICTURE, large: "http://a.example.test/l.jpg" }],
    ["an address no row can hold", { ...PICTURE, large: `${PICTURE.large}${"a".repeat(2_048)}` }],
    ["an address with a zero in it", { ...PICTURE, large: `${PICTURE.large}\u0000` }],
    ["half an emoji in an address", { ...PICTURE, large: `${PICTURE.large}\ud83d` }],
    ["no picture at all", null],
  ])("keep a photo without its picture when that has %s", async (_, picture) => {
    expect(await messages(message({ body: { kind: "photo", picture } }))).toEqual([
      message({ body: { kind: "photo" } }),
    ]);
  });

  it.each([
    ["are empty", "", undefined],
    ["are longer than a row", "a".repeat(2_001), undefined],
    ["hold what the database refuses", "a\u0000b\ud83d", "ab\ufffd"],
  ])("keep a photo whose words %s", async (_, caption, kept) => {
    expect(
      await messages(message({ body: { kind: "photo", picture: { ...PICTURE, caption } } })),
    ).toEqual([message({ body: { kind: "photo", picture: { ...PICTURE, caption: kept } } })]);
  });

  it.each([
    ["no place", { id: "7" }],
    ["a place no row can hold", { id: "7", index: 40_000 }],
    ["an id no row can hold", { id: "\u0000", index: 0 }],
  ])("keep a photo and its picture when its set has %s", async (_, set) => {
    expect(
      await messages(message({ body: { kind: "photo", picture: { ...PICTURE, set } } })),
    ).toEqual([message({ body: { kind: "photo", picture: PICTURE } })]);
  });

  it("keep one odd message from blocking the others", async () => {
    expect(
      await messages(
        message(),
        message({ messageRef: "m2", body: { kind: "poll", options: [] } }),
        message({ messageRef: "m3", from: 7 }),
      ),
    ).toEqual([
      message(),
      message({ messageRef: "m2", body: { kind: "unreadable" } }),
      { messageRef: "m3" },
    ]);
  });

  it("leave out what the database refuses in a text, and keep its lines", async () => {
    const text = "Dòng 1\nDòng 2\u0000 \ud83d 🏠";
    expect(await messages(message({ body: { kind: "text", text } }))).toEqual([
      message({ body: { kind: "text", text: "Dòng 1\nDòng 2 \ufffd 🏠" } }),
    ]);
  });

  // An id comes from the provider: one that no row can hold ends its own result, or the report would come back forever.
  it("end a lookup whose person no row can hold, and keep the results beside it", async () => {
    const [sent, , found] = TASKS.results!;
    const report = await read({
      ...TASKS,
      results: [sent!, { ...found, taskId: OTHER, user: "u".repeat(101) } as never, found!],
    });
    expect(report?.results).toEqual([
      sent,
      { taskId: OTHER, outcome: "unclear", why: "unsupported" },
      found,
    ]);
  });

  it("take the longest id a row can hold", async () => {
    const [sent, , found] = TASKS.results!;
    const results = [
      { ...sent, messageRef: "m".repeat(200) },
      { ...found, user: "u".repeat(100) },
    ] as never;
    expect((await read({ ...TASKS, results }))?.results).toEqual(results);
  });

  it("drop the id of a message that went out when no row can hold it: the message still went", async () => {
    const [sent] = TASKS.results!;
    const results = [{ ...sent, messageRef: "m".repeat(201) }] as never;
    expect((await read({ ...TASKS, results }))?.results).toEqual([
      { ...sent, messageRef: undefined },
    ]);
  });

  it("give back only the ref of a message whose ids no row can hold, so that it is not sent again", async () => {
    const long = "m".repeat(201);
    expect(
      await messages(message(), message({ messageRef: "m2", from: "u".repeat(101) }), {
        ...message({ messageRef: long }),
      }),
    ).toEqual([message(), { messageRef: "m2" }, { messageRef: long }]);
  });

  it("drop a code no row can hold, not the refusal", async () => {
    const refused = TASKS.results![5];
    for (const code of [2 ** 31, 1.5])
      expect(
        (await read({ ...TASKS, results: [{ ...refused, code }] as never }))?.results,
        String(code),
      ).toEqual([{ ...refused, code: undefined }]);
  });

  it("drop a picture or a number that is none, not the result", async () => {
    const [, , found, profile] = TASKS.results!;
    const report = await read({
      ...TASKS,
      results: [
        { ...found, avatarUrl: "javascript:alert(1)" },
        { ...profile, phone: "84900000001" },
      ],
    });
    expect(report?.results).toEqual([
      { ...found, avatarUrl: undefined },
      { ...profile, phone: undefined },
    ]);
  });
});
