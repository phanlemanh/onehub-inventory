// A stand-in for Zalo that lives outside the process of the Zalo service, so that a test can stop and start the service
// and still ask how many connections are open. Its client is services/zalo/test/fake-adapter.ts. It is driven by the
// test that starts it; nothing here talks to the real Zalo.
import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

import type { InboundPicture } from "../../src/modules/messaging/service-protocol.ts";

/** One person on the stand-in. `phone` is the number that finds them, `shows` the one their profile gives away. */
export type FakePerson = {
  user: string;
  phone: string;
  name?: string;
  avatarUrl?: string;
  /** What Zalo says of the two; `unknown` when it does not say. */
  relation?: "friend" | "asked" | "asked-us" | "none" | "unknown";
  shows?: string;
};
export type FakeCall = {
  kind: "send-text" | "find-user" | "read-profile" | "ask-friend";
  [field: string]: unknown;
};
/** How a call ends: as asked, as asked but late, with Zalo's number for no, or in one of the ways nobody can read. */
export type FakeAnswer =
  "accept" | { lateMs: number } | { refuse: number } | "broken" | "unreadable" | "silence";

/** One answer for a picture. Every other one is given at every call; `later` is what the real one does: nothing at first. */
export type FakePicture =
  | "picture"
  | "later"
  | "never-ready"
  | "empty"
  | "gone"
  | "refused"
  | "silent"
  | "broken-off"
  | "too-large"
  | "endless"
  | "no-picture"
  | "cut-short"
  | "elsewhere";
/** The one byte past what the product takes from one picture. */
const TOO_LARGE = 21 * 1024 ** 2;

export type FakeZalo = Awaited<ReturnType<typeof startFakeZalo>>;

/** What Zalo tells of everybody it finds and nobody here asked for (row ZL-4, AC-8): each can be looked for where it must not be. */
export const UNASKED = {
  gender: "chuoi-gioi-tinh",
  sdob: "chuoi-ngay-sinh",
  cover: "https://chuoi-anh-bia.zdn.vn/b.png",
};

/** A 1×1 PNG. */
export const CODE_IMAGE =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

export async function startFakeZalo({ picture = CODE_IMAGE } = {}) {
  const sessions = new Map<string, string>();
  const people: FakePerson[] = [];
  const calls: FakeCall[] = [];
  /** `said`: what an accepted call was told, whatever the client keeps of it. */
  const answered: { own: string; how: FakeAnswer; at: number; said?: object }[] = [];
  const answers: FakeAnswer[] = [];
  const recent: { to?: string }[] = [];
  let asked = 0;
  /** Each open connection, with the account it belongs to. */
  const listeners = new Map<ServerResponse, string>();
  let code: ServerResponse | null = null;
  let name = "";
  let down = false;
  let most = 0;
  let opened = 0;
  let tried = 0;
  let hanging = 0;
  let codes = 0;

  const say = (response: ServerResponse, event: object) =>
    void response.write(`${JSON.stringify(event)}\n`);
  const endAll = (event?: object) => {
    for (const response of listeners.keys()) {
      if (event) response.end(`${JSON.stringify(event)}\n`);
      else response.destroy();
    }
    listeners.clear();
  };
  const ownOf = (request: IncomingMessage) => sessions.get(request.headers.authorization ?? "");
  const isFor = (own: string | undefined, { to }: { to?: string }) => !to || !own || to === own;
  const endCode = (event: object) => {
    code?.end(`${JSON.stringify(event)}\n`);
    code = null;
  };

  function answerTo(call: FakeCall): object {
    if (call.kind === "send-text") return { ref: `sent-${calls.length}` };
    // The person added last holds the number: a test gives it to someone else by adding them.
    if (call.kind === "find-user") {
      const person = people.findLast((p) => p.phone === call.phone);
      return person ? { ...person, ...UNASKED } : {};
    }
    if (call.kind === "ask-friend") {
      // Whoever had asked us is a friend at once; the next look-up says what this one did.
      const person = people.find((p) => p.user === call.to);
      const now = ["friend", "asked-us"].includes(person?.relation ?? "") ? "friend" : "asked";
      if (person) person.relation = now;
      return { now };
    }
    return { phone: people.find((p) => p.user === call.user)?.shows };
  }

  /** The pictures by the path they are asked for, and every call for one, with what it carried. */
  const pictures = new Map<string, { how: FakePicture; bytes: Buffer; type: string }>();
  const pictureCalls: { path: string; method: string; headers: IncomingMessage["headers"] }[] = [];

  function givePicture(request: IncomingMessage, response: ServerResponse, path: string): void {
    const { method = "", headers } = request;
    const before = pictureCalls.filter((c) => c.path === path).length;
    pictureCalls.push({ path, method, headers });
    const { how, bytes, type } = pictures.get(path) ?? {
      how: "gone" as const,
      bytes: null,
      type: "",
    };
    if (how === "gone" || !bytes) return void response.writeHead(404).end();
    if (how === "refused") return void response.writeHead(403).end();
    if (how === "silent") return;
    if (how === "never-ready" || (how === "later" && before === 0))
      return void response.writeHead(202).end();
    if (how === "elsewhere")
      return void response.writeHead(302, { location: "https://example.test/a.jpg" }).end();
    if (how === "no-picture")
      return void response.writeHead(200, { "content-type": type }).end("<html></html>");
    if (how === "too-large")
      return void response
        .writeHead(200, { "content-type": type, "content-length": TOO_LARGE })
        .write(bytes);
    response.writeHead(200, { "content-type": type });
    if (how === "empty") return void response.end();
    if (how === "endless")
      return void response.end(Buffer.concat([bytes, Buffer.alloc(TOO_LARGE - bytes.length)]));
    if (how === "cut-short") return void response.end(bytes.subarray(0, bytes.length >> 1));
    if (how === "broken-off")
      return void response.write(bytes.subarray(0, bytes.length >> 1), () => response.destroy());
    response.end(bytes);
  }

  const server = createServer(async (request, response) => {
    if (down) return void request.socket.destroy();
    const url = new URL(request.url ?? "/", "http://zalo.test");
    if (url.pathname.startsWith("/picture/")) return givePicture(request, response, url.pathname);
    if (url.pathname === "/code") {
      codes++;
      code = response;
      response.on("close", () => {
        if (code === response) code = null;
      });
      // Another code is another picture: a PNG reader stops at the end mark, so what follows it changes only the bytes.
      const image = Buffer.concat([
        Buffer.from(picture, "base64"),
        Buffer.from(codes > 1 ? `${codes}` : ""),
      ]).toString("base64");
      return say(response, { type: "code", image });
    }
    if (url.pathname === "/recent") {
      asked++;
      return void response.end(JSON.stringify(recent.filter((m) => isFor(ownOf(request), m))));
    }
    if (url.pathname === "/call") {
      let body = "";
      for await (const piece of request) body += String(piece);
      const call = JSON.parse(body) as FakeCall;
      calls.push(call);
      const how = answers.shift() ?? "accept";
      const answer: (typeof answered)[number] = { own: ownOf(request) ?? "", how, at: Date.now() };
      answered.push(answer);
      if (how === "silence") return;
      if (how === "broken") return void response.writeHead(500).end();
      if (how === "unreadable") return void response.end("<html>");
      if (typeof how === "object" && "lateMs" in how)
        await new Promise((resolve) => setTimeout(resolve, how.lateMs));
      else if (how !== "accept") return void response.writeHead(409).end(JSON.stringify(how));
      // Copied: whoever asked to be a friend changes afterwards.
      answer.said = structuredClone(answerTo(call));
      return void response.end(JSON.stringify(answer.said));
    }
    if (url.pathname === "/listen") {
      tried++;
      const own = ownOf(request);
      if (own === undefined) return void response.writeHead(401).end();
      if (hanging > 0) return void hanging--; // no answer, not even a refusal
      listeners.set(response, own);
      opened++;
      most = Math.max(most, listeners.size);
      response.on("close", () => listeners.delete(response));
      return say(response, { type: "open", own });
    }
    response.writeHead(404).end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    openConnections: () => listeners.size,
    /** The most that were ever open at the same time. */
    maxOpen: () => most,
    /** How many connections were ever opened. */
    opened: () => opened,
    /** How many times a service asked for a connection, refused or not. */
    tried: () => tried,
    codesGiven: () => codes,
    codeOpen: () => code !== null,
    scan(by: string) {
      name = by;
      if (code) say(code, { type: "scanned", name });
    },
    /** Every call to send, look up, read a profile or ask to be friends, in order, whatever became of it. */
    calls,
    /** Beside each call: the account it came from, how it ended and when. */
    answered,
    /** How many times a service asked for the recent messages. */
    askedForRecent: () => asked,
    addPerson: (person: FakePerson) => void people.push(person),
    /** How the next calls end, one each; after them every call is accepted. */
    answerNext: (...how: FakeAnswer[]) => void answers.push(...how),
    /** The person confirms on the phone. Gives the session, so that a test can look for it where it must not be. */
    confirm(own = "own-1"): string {
      const session = `session-${randomUUID()}`;
      sessions.set(session, own);
      endCode({ type: "login", session, name });
      return session;
    },
    decline: () => endCode({ type: "declined" }),
    expireCode: () => endCode({ type: "expired" }),
    /** Without a `from`, `text` stands for the sender too; without a `to`, every connected account gets it. While no service listens the message waits in the recent ones. */
    message(
      options: {
        group?: boolean;
        at?: number;
        text?: string;
        from?: string;
        to?: string;
        kind?: "photo" | "file" | "voice" | "sticker" | "other";
        /** Where a photo is; without it the message is a photo nobody can show. */
        picture?: InboundPicture;
        ref?: string;
      } = {},
    ): string {
      const event = {
        type: "message",
        ref: options.ref ?? randomUUID(),
        group: options.group ?? false,
        at: options.at ?? Date.now(),
        text: options.text ?? "",
        from: options.from ?? options.text ?? "person-1",
        kind: options.kind,
        picture: options.picture,
        to: options.to,
      };
      recent.push(event);
      for (const [response, own] of listeners) if (isFor(own, event)) say(response, event);
      return event.ref;
    },
    /** Keeps a picture, and gives the path it is asked for at. The host in front of it is the test's to say. */
    addPicture(bytes: Buffer, how: FakePicture = "picture", type = "image/jpeg"): string {
      const path = `/picture/${randomUUID()}.jpg`;
      pictures.set(path, { how, bytes, type });
      return path;
    },
    /** From now on the picture at this path is answered so. */
    changePicture(path: string, how: FakePicture): void {
      pictures.get(path)!.how = how;
    },
    pictureCalls,
    /** The line falls and stays down until restore(). */
    drop() {
      down = true;
      endAll();
    },
    restore: () => void (down = false),
    /** The next login gets no answer at all. */
    hangNextLogin: () => void hanging++,
    /** Zalo no longer accepts any session it gave. */
    refuse() {
      sessions.clear();
      endAll();
    },
    kick() {
      sessions.clear();
      endAll({ type: "closed", cause: "kicked" });
    },
    openElsewhere: () => endAll({ type: "closed", cause: "opened-elsewhere" }),
    async stop() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
