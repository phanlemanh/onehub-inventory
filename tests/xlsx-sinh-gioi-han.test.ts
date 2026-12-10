// The child deflate of the .xlsx fixture writer (row xlsx-sinh-lenh-con-treo): a child past its limit is killed with a
// named error, it reads its part from a file and never from a pipe, no temporary file outlives a call, and its bytes are
// the bytes fflate writes in this process. Fake children stand in for the real one, so no case waits on a real limit.
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  ChildDeflateTimeout,
  deflateInChild,
  FFLATE_PATH,
  manyNumbers,
} from "./fixtures/nhap-excel/xlsx-sinh";

/** A part of at least 1 MiB, the size from which the writer deflates in a child. */
const PART = new TextEncoder().encode(
  manyNumbers(200_000)
    .map((r) => r.join(","))
    .join("\n"),
);
const LIMIT = 300;

/** Fake children. Each gets the fflate path and the part's path as argv[1] and argv[2], like the real one. */
const SLEEPS = "setTimeout(() => {}, 5000);";
// stdin set to "ignore" is /dev/null, a character device; a stdin the parent writes to is a pipe or, on macOS, a socket.
// The fake drains such a stdin before it answers, so a writer that still sends the part there fails on this check and
// not on a broken pipe.
const REPORTS_INPUT = `const fs = require("node:fs");
const st = fs.fstatSync(0);
const piped = st.isFIFO() || st.isSocket();
if (piped) fs.readFileSync(0);
const p = process.argv[2];
process.stdout.write(JSON.stringify({
  pipe: piped,
  devNull: st.isCharacterDevice(),
  size: p && fs.existsSync(p) ? fs.statSync(p).size : -1,
}));`;
const FAILS = "process.exit(3);";

const isAlive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code !== "ESRCH";
  }
};

/** The error a call throws, or undefined when it returns. */
const thrown = (call: () => unknown): unknown => {
  try {
    call();
    return undefined;
  } catch (e) {
    return e;
  }
};

let tmpRoot = "";
beforeEach(() => {
  tmpRoot = mkdtempSync(join(tmpdir(), "xlsx-sinh-gioi-han-"));
});
afterEach(() => {
  rmSync(tmpRoot, { recursive: true, force: true });
});

describe("xlsx-sinh: the child deflate is bounded and leaves nothing behind", () => {
  it("the part is at least 1 MiB", () => {
    expect(PART.length).toBeGreaterThanOrEqual(1024 * 1024);
  });

  it("AC-1 a child past its limit is killed and named", () => {
    const err = thrown(() => deflateInChild(PART, { limitMs: LIMIT, script: SLEEPS, tmpRoot }));
    expect(err, "the child was not cut at its limit").toBeInstanceOf(ChildDeflateTimeout);
    const timeout = err as ChildDeflateTimeout;
    expect(timeout.message).toContain("xlsx-sinh.ts");
    expect(timeout.message).toContain(`${PART.length}-byte part`);
    expect(timeout.message).toContain(`${LIMIT} ms`);
    expect(timeout.pid, "the error names no child pid").toBeGreaterThan(0);
    expect(isAlive(timeout.pid ?? 0), "the killed child is still alive").toBe(false);
  });

  it("AC-2 the child reads its part from a file, not a pipe", () => {
    const seen = JSON.parse(
      new TextDecoder().decode(deflateInChild(PART, { script: REPORTS_INPUT, tmpRoot })),
    ) as { pipe: boolean; devNull: boolean; size: number };
    expect(seen.pipe, "the child read its part from a pipe").toBe(false);
    expect(seen.devNull, "the child's stdin is not /dev/null").toBe(true);
    expect(seen.size, "the child found no file of the part's size").toBe(PART.length);
  });

  it("AC-3 no temporary file is left after done, killed or failed", () => {
    deflateInChild(PART, { tmpRoot });
    expect(readdirSync(tmpRoot), "temporary files left behind (done)").toEqual([]);

    thrown(() => deflateInChild(PART, { limitMs: LIMIT, script: SLEEPS, tmpRoot }));
    expect(readdirSync(tmpRoot), "temporary files left behind (killed)").toEqual([]);

    const failed = thrown(() => deflateInChild(PART, { script: FAILS, tmpRoot }));
    expect(readdirSync(tmpRoot), "temporary files left behind (failed)").toEqual([]);
    expect(failed, "a failing child threw nothing").toBeInstanceOf(Error);
    expect((failed as Error).message).toContain("xlsx-sinh.ts");
    expect((failed as Error).message).toContain("code 3");
  });

  it("AC-4 the child writes the same bytes as fflate in this process", () => {
    const fflate = createRequire(import.meta.url)(FFLATE_PATH) as typeof import("fflate");
    const want = fflate.deflateSync(PART, { level: 9 });
    const got = deflateInChild(PART, { tmpRoot });
    expect(
      Buffer.from(got).equals(Buffer.from(want)),
      "the child wrote other bytes than fflate",
    ).toBe(true);
  });
});
