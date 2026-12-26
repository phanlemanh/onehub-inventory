// Row ZL-4, eval E11: the reader of the owner's trial with the real Zalo, on a made-up trial. The real one is read by
// _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E11 with the same rules.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/so-co-zalo-va-ket-ban/rang/doc-thu-that.mjs";
// @ts-expect-error a plain .mjs grading script without types
import { keeping } from "../_acceptance/so-co-zalo-va-ket-ban/rang/thu-that-ghi.mjs";
import { tempDir } from "./support/temp-dir";

const { breaks, changedSince, PATHS, problems, says, STEPS, TO_ZALO, WAITING } = reader;
type Line = Record<string, string | number>;
const trial = (): Line[] =>
  (STEPS as [string, string, number][]).map(([step, source], i) => ({
    step,
    source,
    at: new Date(Date.UTC(2026, 11, 25, 8, 0, i * 5)).toISOString(),
    adapter: "zca-js@2.4.0",
    env: "trial",
    product: "0".repeat(40),
    service: "0".repeat(40),
    ...(step === WAITING && { isFriend: 0, isRequested: 1, isRequesting: 0 }),
  }));
const none = () => [];

describe("the trial of an invitation with the real Zalo", () => {
  it("passes whole, and holds each of the owner's six steps", () => {
    expect(problems(trial(), none)).toEqual([]);
    const steps = (STEPS as [string, string, number][]).map(([, , of]) => of);
    expect([...new Set(steps)]).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it.each(breaks(trial()) as [string, Line[], () => string[], string][])(
    "is refused: %s",
    (_, copy, changed, want) => {
      expect(says(problems(copy, changed), want), want).toBe(true);
    },
  );

  it("says every one of its refusals only when the rule is broken", () => {
    const found = problems(trial(), none);
    for (const [, , , want] of breaks(trial())) expect(says(found, want)).toBe(false);
  });

  it("a trial of no commit is not taken for one whose files stayed", () => {
    expect(changedSince("")).toEqual(["no commit"]);
  });

  // The server's side asks for a new trial, all of it; what shows or reads the answer is rehearsed on the graded tree.
  it("holds every file of the server between the screens and Zalo, and only leaves out what shows and reads", () => {
    const files = (paths: string[]) =>
      execFileSync("git", ["ls-files", "--", ...paths], { encoding: "utf8" })
        .split("\n")
        .filter(Boolean);
    const [held, all] = [files(TO_ZALO), files(PATHS)];
    expect(held).toEqual(
      expect.arrayContaining([
        "services/zalo/package-lock.json",
        "services/zalo/src/zalo-adapter.ts",
        "src/modules/messaging/greeting.ts",
        "src/modules/messaging/people-http.ts",
        "src/modules/messaging/service-protocol.ts",
        "src/modules/messaging/tasks.ts",
        "src/app/api/v1/messaging/invitations/route.ts",
        "src/app/api/v1/messaging/lookups/number/route.ts",
        "src/app/api/v1/messaging/service/route.ts",
        "db/migrations/073_quan_he_zalo.sql",
      ]),
    );
    expect(all).toEqual(expect.arrayContaining(held));
    const shown =
      /^(src\/modules\/(messaging|contacts)\/ui\/|db\/migrations\/073_tinh_chu_nha_mot_lan\.sql$|_acceptance\/so-co-zalo-va-ket-ban\/rang\/thu-that)/;
    expect(all.filter((f) => !held.includes(f) && !shown.test(f))).toEqual([]);
    expect(held.filter((f) => shown.test(f))).toEqual([]);
  });

  it("is rehearsed whole and with ten things wrong, none of them left out", () => {
    const text = readFileSync("_acceptance/so-co-zalo-va-ket-ban/rang/thu-that.pw.ts", "utf8");
    const list = /const REHEARSALS[^=]*= \[\n([^]*?)\n\];/.exec(text)![1]!;
    expect(list.split("\n").filter((l) => /^ {2}\["/.test(l))).toHaveLength(11);
    expect(text).not.toMatch(/\.(skip|only|fixme)\b/);
  });
});

// The invitation went to a real person: what was seen must outlive everything that can still fail (the record of the owner's
// trial itself is never touched here).
describe("what is kept of a trial", () => {
  let folder: string;
  let file: string;
  beforeEach(() => {
    folder = tempDir("ket-ban-ghi-");
    file = join(folder, "evidence/thu-that.jsonl");
  });

  const kept = () =>
    readFileSync(file, "utf8")
      .trimEnd()
      .split("\n")
      .map((l) => JSON.parse(l) as Line);
  const end = (lines: Line[], run: () => Promise<void>, clean: () => Promise<void>) =>
    (keeping as (f: string, l: Line[], r: typeof run, c: typeof clean) => Promise<void>)(
      file,
      lines,
      run,
      clean,
    );
  const fine = () => Promise.resolve();
  const fails = (why: string) => () => Promise.reject(new Error(why));

  it("whole, in the order of time", async () => {
    await end([...trial()].reverse(), fine, fine);
    expect(kept()).toEqual(trial());
  });

  it("the cleaning fails: the record is there, and the failure is still told", async () => {
    await expect(end(trial(), fine, fails("no cleaning"))).rejects.toThrow("no cleaning");
    expect(kept()).toEqual(trial());
  });

  it("the cleaning never ends, or the window is closed on it: the record is there already", async () => {
    let there = false;
    const clean = async () => {
      there = existsSync(file);
    };
    await end(trial(), fine, clean);
    expect(there, "cleaned before the record was kept").toBe(true);
  });

  it("the record cannot be written: it is told, and the cleaning is done all the same", async () => {
    mkdirSync(file, { recursive: true });
    const clean = vi.fn(fine);
    await expect(end(trial(), fine, clean)).rejects.toThrow();
    expect(clean).toHaveBeenCalledOnce();
  });

  it("the trial stops and the cleaning fails too: why it stopped is told first", async () => {
    const seen = trial().slice(0, 9);
    await expect(end(seen, fails("215"), fails("no cleaning"))).rejects.toThrow(
      /215[^]*no cleaning/,
    );
    expect(kept()).toEqual(seen);
  });

  it("stopped before Zalo's numbers were read: nothing is kept, and it is cleaned", async () => {
    const clean = vi.fn(fine);
    await expect(end(trial().slice(0, 3), fails("closed"), clean)).rejects.toThrow("closed");
    expect(existsSync(file)).toBe(false);
    expect(clean).toHaveBeenCalledOnce();
  });
});
