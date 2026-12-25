// The pictures of the stand-in for Zalo, read by the product's own reader (row ZL-7): each way it answers is the one the browser
// tests lean on. The preload of those tests sends a picture host to the stand-in; here `send` does the same.
import { afterAll, beforeAll, expect, it } from "vitest";

import { readPicture } from "@/lib/pictures/read";
import { startFakeZalo, type FakePicture, type FakeZalo } from "./support/fake-zalo-server";

const RULES = { hosts: ["pictures.example"], maxBytes: 20 * 1024 ** 2, silenceMs: 1_200 };
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(996, 7)]);
let zalo: FakeZalo;
beforeAll(async () => void (zalo = await startFakeZalo()));
afterAll(() => zalo.stop());

const send = ((url: URL, init: RequestInit) =>
  fetch(new URL(url.pathname, zalo.url), init)) as typeof fetch;

async function seen(how: FakePicture) {
  const path = zalo.addPicture(JPEG, how);
  const read = await readPicture(`https://a.pictures.example${path}`, RULES, send);
  const calls = zalo.pictureCalls.filter((c) => c.path === path);
  if (read.kind !== "picture") return { kind: read.kind as string, calls };
  try {
    const bytes = await new Response(read.body).arrayBuffer();
    return { kind: "picture", bytes: bytes.byteLength, calls };
  } catch {
    return { kind: "stopped halfway", calls };
  }
}

it.each<[FakePicture, string, number?]>([
  ["picture", "picture", 1_000],
  ["later", "picture", 1_000],
  ["cut-short", "picture", 500],
  ["endless", "picture", RULES.maxBytes + 1],
  ["broken-off", "stopped halfway"],
  ["never-ready", "failed"],
  ["empty", "failed"],
  ["refused", "failed"],
  ["silent", "failed"],
  ["elsewhere", "failed"],
  ["gone", "gone"],
  ["too-large", "too-large"],
  ["no-picture", "not-a-picture"],
])("a picture that is «%s» reads as %s", async (how, kind, bytes) => {
  const got = await seen(how);
  expect(got).toMatchObject({ kind, ...(bytes && { bytes }) });
  for (const { method, headers } of got.calls) {
    expect(method).toBe("GET");
    expect([headers.cookie, headers.authorization, headers.referer]).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  }
});

it("answers one that was taken away as gone, though it was there before", async () => {
  const path = zalo.addPicture(JPEG);
  const address = `https://a.pictures.example${path}`;
  expect((await readPicture(address, RULES, send)).kind).toBe("picture");
  zalo.changePicture(path, "gone");
  expect((await readPicture(address, RULES, send)).kind).toBe("gone");
});
