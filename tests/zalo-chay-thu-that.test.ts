// What a trial with the real Zalo asks before it starts anything (tests/e2e-db/chay-thu-that.mjs, rows ZL-8a and ZL-8): it costs the
// owner their time and a number that has met nobody, so it runs the very commit that is going to be graded, or not at all.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { keepThenStop, type Line } from "./e2e-db/nhat-ky-thu";

// @ts-expect-error a plain .mjs script without types
import * as start from "./e2e-db/chay-thu-that.mjs";
import { tempDir } from "./support/temp-dir";

const { looseFiles, mayNotStart } = start as {
  looseFiles: (root: string, record: string) => string[];
  mayNotStart: (
    tip: string | undefined,
    head: string,
    loose: string[],
    hasLibrary: boolean,
  ) => string | null;
};
const [TIP, OTHER] = ["a".repeat(40), "b".repeat(40)] as const;

describe("a trial with the real Zalo", () => {
  it("starts on the commit to be graded, with nothing loose and the library there", () => {
    expect(mayNotStart(TIP, TIP, [], true)).toBeNull();
  });

  it.each<[string, Parameters<typeof mayNotStart>, string]>([
    ["no commit was named", [undefined, TIP, [], true], "Thiếu mã commit đem chấm"],
    ["a short one", [TIP.slice(0, 9), TIP, [], true], "Thiếu mã commit đem chấm"],
    ["the folder holds another", [TIP, OTHER, [], true], `không phải commit đem chấm ${TIP}`],
    ["a file is not committed", [TIP, TIP, [" M services/zalo/src/main.ts"], true], "main.ts"],
    ["the library is not there", [TIP, TIP, [], false], "Thiếu thư viện Zalo"],
  ])("does not start: %s", (_, asked, why) => {
    expect(mayNotStart(...asked), "it started all the same").toContain(why);
  });
});

describe("the folder a trial runs from", () => {
  const RECORD = "ho-so";
  const LOG = `_acceptance/${RECORD}/evidence/thu-that.jsonl`;
  const write = (root: string, file: string, text: string) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  function folder(): string {
    const root = tempDir("zl8a-thu-");
    const git = (...args: string[]) => execFileSync("git", ["-C", root, ...args]);
    git("init", "-q");
    write(root, "src/modules/messaging/ui/today.tsx", "one");
    write(root, LOG, "{}");
    git("add", ".");
    const who = ["-c", "user.name=[Tên]", "-c", "user.email=thu@example.invalid"];
    git(...who, "commit", "-qm", "test: a folder", "--no-gpg-sign");
    return root;
  }

  it("has nothing loose when all of it is committed", () => {
    expect(looseFiles(folder(), RECORD)).toEqual([]);
  });

  // The screens are not among the files a trial is held to afterwards, but the owner compares them with the phone (AC-11).
  it.each([
    ["a screen that was changed", "src/modules/messaging/ui/today.tsx"],
    ["a file nobody added yet", "src/modules/messaging/ui/new.tsx"],
    ["a file of another module", "src/modules/contacts/people.ts"],
    ["the log of another record", "_acceptance/khac/evidence/thu-that.jsonl"],
  ])("counts %s", (_, file) => {
    const root = folder();
    write(root, file, "two");
    expect(looseFiles(root, RECORD).join(), "the trial would start").toContain(file);
  });

  it("leaves out the log of an earlier trial of this record, which the next one writes over", () => {
    const root = folder();
    write(root, LOG, '{"step":"found"}');
    expect(looseFiles(root, RECORD)).toEqual([]);
  });
});

describe("the log of a trial", () => {
  const line: Line = {
    ...{ step: "invited", at: "2026-12-28T08:00:00.000Z", result: "đạt", received: 1 },
    ...{ adapter: "zca-js@2.0.4", commit: TIP },
  };

  it("is on disk before anything is cleaned up, and stays when the cleaning fails", async () => {
    const file = join(tempDir("zl8a-nhat-ky-"), "evidence/thu-that.jsonl");
    let there = false;
    const stop = () => {
      there = existsSync(file);
      return Promise.reject(new Error("the service would not stop"));
    };
    await expect(keepThenStop(file, [line], true, stop)).rejects.toThrow("would not stop");
    expect(there, "cleaned up first").toBe(true);
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual(line);
  });

  it("is not written when nothing went to the phone, and what was started is stopped all the same", async () => {
    const file = join(tempDir("zl8a-nhat-ky-"), "thu-that.jsonl");
    let stopped = false;
    await keepThenStop(file, [line], false, () => Promise.resolve(void (stopped = true)));
    expect([existsSync(file), stopped]).toEqual([false, true]);
  });

  it("stops what was started when the log cannot be written", async () => {
    const root = tempDir("zl8a-nhat-ky-");
    writeFileSync(join(root, "evidence"), "a file where the folder should be");
    let stopped = false;
    const stop = () => Promise.resolve(void (stopped = true));
    await expect(
      keepThenStop(join(root, "evidence/x.jsonl"), [line], true, stop),
    ).rejects.toThrow();
    expect(stopped, "the database with the number in it stays").toBe(true);
  });
});
