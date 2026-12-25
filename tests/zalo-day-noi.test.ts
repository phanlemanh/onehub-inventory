// The line between the service and the product that the browser tests of Zalo run on (tests/e2e-db/zalo-san.ts). A test
// clears its company once the line has stopped: a report the product is still writing then would leave rows behind.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, expect, it } from "vitest";

import { startLine } from "./e2e-db/zalo-san";

const DOOR = "/api/v1/messaging/service";
let close = async () => {};
afterEach(() => close());

/** A product that hears a report at once and takes its time to write it. */
async function product() {
  let heard!: () => void;
  const report = new Promise<void>((done) => (heard = done));
  const written = { done: false };
  const server = createServer((request, response) => {
    request.resume();
    heard();
    setTimeout(() => {
      written.done = true;
      response.writeHead(200, { "content-type": "application/json" }).end("{}");
    }, 150);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  close = async () => {
    server.closeAllConnections();
    await new Promise((done) => server.close(done));
  };
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, report, written };
}

it.each(["is still waiting for the answer", "was killed after it asked"])(
  "stops only once the product has written what it was told, though the service %s",
  async (service) => {
    const { url, report, written } = await product();
    const line = await startLine(url);
    const dies = new AbortController();
    const asked = fetch(new URL(DOOR, line.url), {
      method: "POST",
      body: "{}",
      signal: dies.signal,
    }).catch(() => null);
    await report;
    if (service.startsWith("was killed")) dies.abort();
    await line.stop();
    expect(written.done, "a report was still being written").toBe(true);
    await asked;
  },
);
