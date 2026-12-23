import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createProductClient, DoorRefused, ProductFault } from "../src/product-client.ts";

const REQUEST = { instance: "i", holds: [], channels: [], attempts: [] };
const ANSWER = { channels: [], attempts: [], accepted: [] };

let server: Server;
let url: string;
let seen: { request: IncomingMessage; body: string }[];
let reply: { status: number; body: string; headers?: Record<string, string> };
beforeEach(async () => {
  seen = [];
  reply = { status: 200, body: JSON.stringify(ANSWER) };
  server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += String(chunk);
    seen.push({ request, body });
    response.writeHead(reply.status, reply.headers).end(reply.body);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterEach(() => {
  server.closeAllConnections();
  server.close();
});
const client = (bypassSecret?: string) =>
  createProductClient({ productUrl: url, serviceKey: "k".repeat(32), bypassSecret });

describe("the call to the product", () => {
  it("posts the report with the key in a header, never in the address", async () => {
    expect(await client()(REQUEST)).toEqual(ANSWER);
    const [{ request, body }] = seen as [(typeof seen)[0]];
    expect(request.method).toBe("POST");
    expect(request.url).toBe("/api/v1/messaging/service");
    expect(request.headers.authorization).toBe(`Bearer ${"k".repeat(32)}`);
    expect(request.headers).not.toHaveProperty("x-vercel-protection-bypass");
    expect(JSON.parse(body)).toEqual(REQUEST);
  });

  it("passes the protection of the trial address when it is given", async () => {
    await client("b")(REQUEST);
    expect(seen[0]!.request.headers["x-vercel-protection-bypass"]).toBe("b");
  });

  it.each([401, 403])("tells %i apart from a fault", async (status) => {
    reply = { status, body: "" };
    await expect(client()(REQUEST)).rejects.toBeInstanceOf(DoorRefused);
  });

  it.each([400, 500])("keeps the status %i of an answer it cannot use", async (status) => {
    reply = { status, body: "{}" };
    const failure = await client()(REQUEST).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ProductFault);
    expect(failure).toMatchObject({ status });
  });

  it("does not carry the key to another address", async () => {
    reply = { status: 307, body: "", headers: { location: `${url}/elsewhere` } };
    await expect(client()(REQUEST)).rejects.toThrow();
    expect(seen).toHaveLength(1);
  });

  it.each([
    ["a fault", 500, "{}"],
    ["a page", 200, "<html>"],
    ["another shape", 200, "{}"],
    ["a wish it does not know", 200, JSON.stringify({ ...ANSWER, channels: [{ want: "send" }] })],
    ["an attempt with no company", 200, JSON.stringify({ ...ANSWER, attempts: [{}] })],
    ["an acceptance with no number", 200, JSON.stringify({ ...ANSWER, accepted: [{}] })],
  ])("fails on %s", async (_what, status, body) => {
    reply = { status, body };
    const failure = await client()(REQUEST).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(Error);
    expect(failure).not.toBeInstanceOf(DoorRefused);
  });
});
