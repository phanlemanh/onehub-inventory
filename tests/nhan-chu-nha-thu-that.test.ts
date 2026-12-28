// Row ZL-5, eval E12: the reader of the owner's trial with the real Zalo, on a made-up trial. The real one is read by
// _acceptance/nhan-chu-nha-tu-hom-nay/rang/chay.sh E12 with the same rules.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import * as reader from "../_acceptance/nhan-chu-nha-tu-hom-nay/rang/doc-thu-that.mjs";
import { tempDir } from "./support/temp-dir";

const { accepted, breaks, changedSince, PATHS, problems, says, STEPS } = reader;
type Line = Record<string, string>;
const trial = (): Line[] =>
  (STEPS as [string, string][]).map(([step, source], i) => ({
    step,
    source,
    at: new Date(Date.UTC(2026, 11, 24, 8, 0, i * 5)).toISOString(),
    adapter: "zca-js@2.4.0",
    env: "trial",
    commit: "0".repeat(40),
  }));
const none = () => [];

describe("the trial with the real Zalo", () => {
  it("passes whole", () => {
    expect(problems(trial(), none)).toEqual([]);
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
});

/** One file of each way a question or its answer takes: a change of any makes the trial old. */
const ON_THE_WAY = [
  "_acceptance/nhan-chu-nha-tu-hom-nay/rang/doc-thu-that.mjs",
  "_acceptance/nhan-chu-nha-tu-hom-nay/rang/playwright.config.ts",
  "_acceptance/nhan-chu-nha-tu-hom-nay/rang/thu-that.mjs",
  "_acceptance/nhan-chu-nha-tu-hom-nay/rang/thu-that.pw.ts",
  "db/migrations/072_hop_thu_zalo.sql",
  "db/migrations/079_nhan_chu_nha_dau_tien.sql",
  "services/zalo/package-lock.json",
  "services/zalo/src/zalo-adapter.ts",
  "src/app/(app)/inbox/[[...contact]]/page.tsx",
  "src/app/(app)/page.tsx",
  "src/app/(app)/today/source.ts",
  "src/app/api/v1/messaging/asks/[listing]/route.ts",
  "src/modules/listings/kept-units.ts",
  "src/modules/listings/today-data.ts",
  "src/modules/listings/today-queue.ts",
  "src/modules/listings/today-read.ts",
  "src/modules/messaging/ask-store.ts",
  "src/modules/messaging/ui/ask/use-ask.ts",
  "src/modules/workspace/ui/use-asks.ts",
  "tests/e2e-db/nhan-chu-nha-san.ts",
];
/** Files of the same folders that nothing the owner tried runs through. */
const BESIDE_IT = [
  "_acceptance/nhan-chu-nha-tu-hom-nay/rang/pha-bang.mjs",
  "services/zalo/README.md",
  "services/zalo/test/service-loop.test.ts",
  "src/modules/messaging/ask-store.test.ts",
];

describe("which change makes the trial old", () => {
  const git = (tree: string, ...args: string[]) =>
    execFileSync("git", ["-C", tree, ...args], { encoding: "utf8" });

  it("any file on the way of a question, a new one among them, and no test", () => {
    const tree = tempDir("thu-that-");
    const put = (file: string) => {
      mkdirSync(dirname(join(tree, file)), { recursive: true });
      writeFileSync(join(tree, file), "as tried\n");
    };
    [...ON_THE_WAY, ...BESIDE_IT].forEach(put);
    git(tree, "init", "-q");
    git(tree, "add", "-A");
    git(tree, "-c", "user.name=t", "-c", "user.email=t@example.test", "commit", "-qm", "tried");
    const commit = git(tree, "rev-parse", "HEAD").trim();
    expect(changedSince(commit, tree)).toEqual([]);
    for (const file of [...ON_THE_WAY, ...BESIDE_IT]) appendFileSync(join(tree, file), "other\n");
    put("src/modules/messaging/new.ts");
    put("src/modules/messaging/new.test.ts");
    expect([...changedSince(commit, tree)].sort()).toEqual(
      [...ON_THE_WAY, "src/modules/messaging/new.ts"].sort(),
    );
  });

  it("a file the owner accepted after the trial counts at that content alone, and only by their word on this trial", () => {
    const tree = tempDir("thu-that-");
    const [one, other] = ["src/modules/messaging/ask-store.ts", "src/modules/messaging/ask.ts"];
    const hash = (file: string) =>
      createHash("sha256")
        .update(readFileSync(join(tree, file)))
        .digest("hex");
    mkdirSync(join(tree, dirname(one!)), { recursive: true });
    for (const file of [one!, other!]) writeFileSync(join(tree, file), "as tried\n");
    git(tree, "init", "-q");
    git(tree, "add", "-A");
    git(tree, "-c", "user.name=t", "-c", "user.email=t@example.test", "commit", "-qm", "tried");
    const commit = git(tree, "rev-parse", "HEAD").trim();
    for (const file of [one!, other!]) appendFileSync(join(tree, file), "mended\n");
    const line = { by: "owner", word: "giữ", trial: commit, files: { [one!]: hash(one!) } };
    const left = (...lines: object[]) => changedSince(commit, tree, accepted(lines, commit));
    expect(left(line)).toEqual([other]);
    for (const [what, more] of [
      ["no word", { word: " " }],
      ["not the owner", { by: "machine" }],
      ["another trial", { trial: "f".repeat(40) }],
    ] as const)
      expect(left({ ...line, ...more }), what).toEqual([one, other]);
    appendFileSync(join(tree, one!), " ");
    expect(left(line), "one byte more").toEqual([one, other]);
    rmSync(join(tree, one!));
    expect(left(line), "the file is gone").toEqual([one, other]);
  });

  it("the files named here and every path asked for are in this repository", () => {
    const held = git(".", "ls-files", "--", ...PATHS).split("\n");
    expect(ON_THE_WAY.filter((file) => !held.includes(file))).toEqual([]);
    const all = git(
      ".",
      "ls-files",
      "--",
      "_acceptance/nhan-chu-nha-tu-hom-nay",
      "services/zalo",
      "src/modules/messaging",
    ).split("\n");
    expect(BESIDE_IT.filter((file) => !all.includes(file))).toEqual([]);
    expect(BESIDE_IT.filter((file) => held.includes(file))).toEqual([]);
    const folders = (PATHS as string[]).filter((path) => !path.startsWith(":"));
    expect(folders.filter((path) => !held.some((file) => file.startsWith(path)))).toEqual([]);
  });
});
