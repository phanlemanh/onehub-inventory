// The way a picture takes in the browser tests of row ZL-7 (tests/support/pictures-from-fake-zalo.mjs), read in a process of its own:
// what a scene believes of «no other host was asked» stands on this file.
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import { afterAll, beforeAll, expect, it } from "vitest";

import { startFakeZalo, type FakePicture } from "./support/fake-zalo-server";
import { tempDir } from "./support/temp-dir";

const PRELOAD = resolve("tests/support/pictures-from-fake-zalo.mjs");
let zalo: Awaited<ReturnType<typeof startFakeZalo>>;
beforeAll(async () => {
  zalo = await startFakeZalo();
});
afterAll(() => zalo.stop());

/** Calls as the product would, and says what came back and which places were asked. */
async function call(address: string, redirect: RequestRedirect = "manual") {
  const log = join(tempDir("pictures-"), "log.jsonl");
  const script = `fetch(${JSON.stringify(address)}, { redirect: ${JSON.stringify(redirect)} })
    .then(async (r) => console.log(r.status, Buffer.from(await r.arrayBuffer()).toString("latin1")), (e) => console.log(e.message))`;
  const { stdout } = await promisify(execFile)(process.execPath, ["-e", script], {
    env: {
      PATH: process.env["PATH"],
      NODE_OPTIONS: `--import=${PRELOAD}`,
      PICTURES_LOG: log,
    } as never,
  });
  let asked: string[] = [];
  try {
    asked = readFileSync(log, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => (JSON.parse(line) as { host: string }).host);
  } catch {
    // No picture was asked for.
  }
  return { said: stdout.trim(), asked };
}
const port = () => new URL(zalo.url).port;
const kept = (how: FakePicture = "picture") => zalo.addPicture(Buffer.from("bytes-of-it"), how);

it("a picture of the chat app's host comes from the stand-in", async () => {
  const host = `p${port()}.zdn.vn`;
  expect(await call(`https://${host}${kept()}`)).toEqual({
    said: "200 bytes-of-it",
    asked: [host],
  });
});

it("a picture anywhere else is written down and never fetched, this machine's own address too", async () => {
  for (const host of ["anh.example.test", `127.0.0.1:${port()}`, `p${port()}.zdn.vn.example.test`])
    expect(await call(`https://${host}${kept()}`)).toEqual({ said: "fetch failed", asked: [host] });
});

it("a redirect is handed back; a caller that follows it is seen where it went", async () => {
  const host = `p${port()}.zdn.vn`;
  const path = kept("elsewhere");
  expect(await call(`https://${host}${path}`)).toEqual({ said: "302", asked: [host] });
  expect(await call(`https://${host}${path}`, "follow")).toEqual({
    said: "fetch failed",
    asked: [host, "example.test"],
  });
});

it("any other call goes on untouched and is not written down", async () => {
  const { said, asked } = await call(`${zalo.url}/recent`);
  expect(said).toBe("200 []");
  expect(asked).toEqual([]);
});
