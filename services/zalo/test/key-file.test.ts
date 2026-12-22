import { randomBytes } from "node:crypto";
import { mkdtemp, readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  checkSecret,
  KeyFileError,
  listKeys,
  readKey,
  removeKey,
  WrongSecret,
  writeKey,
} from "../src/key-file.ts";

vi.mock("node:fs/promises", async (original) => {
  const real = await original<typeof import("node:fs/promises")>();
  return { ...real, rename: vi.fn(real.rename) };
});

const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";
const MARK = "marker-of-the-session";
const KEY = { cookie: [{ key: "zpsid", value: MARK }], imei: "device-1", userAgent: "agent" };

let dir: string;
let secret: Buffer;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "zalo-key-"));
  secret = randomBytes(32);
});

async function everyByte(): Promise<string> {
  const names = await readdir(dir);
  const parts = await Promise.all(names.map((n) => readFile(join(dir, n), "latin1")));
  return names.join("\n") + parts.join("\n");
}

describe("the session key file", () => {
  it("gives back the key and its generation", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 7 }, KEY);
    expect(await readKey(dir, secret, A)).toEqual({ generation: 7, key: KEY });
  });

  it("is readable by its owner only", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    const [name] = await readdir(dir);
    expect((await stat(join(dir, name!))).mode & 0o777).toBe(0o600);
  });

  it("never holds the session in clear", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    const bytes = await everyByte();
    expect(bytes).not.toContain(MARK);
    expect(bytes).not.toContain("device-1");
  });

  it("does not open with another secret", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    await expect(readKey(dir, randomBytes(32), A)).rejects.toBeInstanceOf(KeyFileError);
  });

  it("does not open as the key of another company", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    const [name] = await readdir(dir);
    await writeFile(join(dir, name!.replace(A, B)), await readFile(join(dir, name!)));
    await expect(readKey(dir, secret, B)).rejects.toBeInstanceOf(KeyFileError);
  });

  it("does not open when any one byte changed", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    const [name] = await readdir(dir);
    const good = await readFile(join(dir, name!));
    for (let i = 0; i < good.length; i++) {
      const bad = Buffer.from(good);
      bad[i]! ^= 1;
      await writeFile(join(dir, name!), bad);
      await expect(readKey(dir, secret, A), `byte ${i}`).rejects.toBeInstanceOf(KeyFileError);
    }
  });

  it("keeps the old key when a write stops before the rename", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    vi.mocked(rename).mockRejectedValueOnce(new Error("power cut"));
    await expect(
      writeKey(dir, secret, { companyId: A, generation: 2 }, { ...KEY, imei: "device-2" }),
    ).rejects.toThrow("power cut");
    expect(await readKey(dir, secret, A)).toEqual({ generation: 1, key: KEY });
  });

  it("is null when there is none, also after it was removed twice", async () => {
    expect(await readKey(dir, secret, A)).toBeNull();
    await writeKey(dir, secret, { companyId: A, generation: 1 }, KEY);
    await removeKey(dir, A);
    await removeKey(dir, A);
    expect(await readKey(dir, secret, A)).toBeNull();
    expect(await readdir(dir)).toEqual([]);
  });

  it("refuses a company id that is not one, so no path can be built from it", async () => {
    await expect(
      writeKey(dir, secret, { companyId: "../a", generation: 1 }, KEY),
    ).rejects.toBeInstanceOf(KeyFileError);
    await expect(removeKey(dir, "../a")).rejects.toBeInstanceOf(KeyFileError);
  });

  it("lists the keys it can open and leaves out damaged ones and other files", async () => {
    await writeKey(dir, secret, { companyId: A, generation: 3 }, KEY);
    await writeKey(dir, randomBytes(32), { companyId: B, generation: 4 }, KEY);
    await writeFile(join(dir, "instance"), "x");
    expect(await listKeys(dir, secret)).toEqual([{ companyId: A, generation: 3 }]);
  });
});

describe("the check of the secret", () => {
  it("accepts the same secret again and refuses another one", async () => {
    await checkSecret(dir, secret);
    await checkSecret(dir, secret);
    await expect(checkSecret(dir, randomBytes(32))).rejects.toBeInstanceOf(WrongSecret);
  });
});
