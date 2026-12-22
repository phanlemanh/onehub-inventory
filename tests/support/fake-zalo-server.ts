// A stand-in for Zalo that lives outside the process of the Zalo service, so that a test can stop and start the service
// and still ask how many connections are open. Its client is services/zalo/test/fake-adapter.ts. It is driven by the
// test that starts it; nothing here talks to the real Zalo.
import { randomUUID } from "node:crypto";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

export type FakeZalo = Awaited<ReturnType<typeof startFakeZalo>>;

/** A 1×1 PNG. */
export const CODE_IMAGE =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

export async function startFakeZalo({ picture = CODE_IMAGE } = {}) {
  const sessions = new Set<string>();
  const listeners = new Set<ServerResponse>();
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
    for (const response of listeners) {
      if (event) response.end(`${JSON.stringify(event)}\n`);
      else response.destroy();
    }
    listeners.clear();
  };
  const endCode = (event: object) => {
    code?.end(`${JSON.stringify(event)}\n`);
    code = null;
  };

  const server = createServer((request, response) => {
    if (down) return void request.socket.destroy();
    const url = new URL(request.url ?? "/", "http://zalo.test");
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
    if (url.pathname === "/listen") {
      tried++;
      const session = request.headers.authorization ?? "";
      if (!sessions.has(session)) return void response.writeHead(401).end();
      if (hanging > 0) return void hanging--; // no answer, not even a refusal
      listeners.add(response);
      opened++;
      most = Math.max(most, listeners.size);
      response.on("close", () => listeners.delete(response));
      return say(response, { type: "open" });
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
    /** The person confirms on the phone. Gives the session, so that a test can look for it where it must not be. */
    confirm(): string {
      const session = `session-${randomUUID()}`;
      sessions.add(session);
      endCode({ type: "login", session, name });
      return session;
    },
    decline: () => endCode({ type: "declined" }),
    expireCode: () => endCode({ type: "expired" }),
    /** `text` stands for what a message says and who sent it: it must never leave the service. */
    message(options: { group?: boolean; at?: number; text?: string } = {}) {
      const event = {
        type: "message",
        group: options.group ?? false,
        at: options.at ?? Date.now(),
        text: options.text,
        from: options.text,
      };
      for (const response of listeners) say(response, event);
    },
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
