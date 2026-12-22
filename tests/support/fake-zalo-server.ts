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

export async function startFakeZalo() {
  const sessions = new Set<string>();
  const listeners = new Set<ServerResponse>();
  let code: ServerResponse | null = null;
  let name = "";
  let down = false;
  let most = 0;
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
      return say(response, { type: "code", image: CODE_IMAGE });
    }
    if (url.pathname === "/listen") {
      const session = request.headers.authorization ?? "";
      if (!sessions.has(session)) return void response.writeHead(401).end();
      listeners.add(response);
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
    message(options: { group?: boolean; at?: number } = {}) {
      const event = {
        type: "message",
        group: options.group ?? false,
        at: options.at ?? Date.now(),
      };
      for (const response of listeners) say(response, event);
    },
    /** The line falls and stays down until restore(). */
    drop() {
      down = true;
      endAll();
    },
    restore: () => void (down = false),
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
