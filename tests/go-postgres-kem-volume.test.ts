// Removing a disposable Postgres must also remove its data volume (record go-postgres-kem-volume, AC-4). The scan
// exempts no file, this one included, so every sample below is joined when the test runs.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  findContainerRemovals,
  KNOWN_SITES,
  lostSites,
  scanCode,
  withoutVolumes,
} from "./support/lenh-go-container";
import { tempDir } from "./support/temp-dir";

const ROOT = resolve(__dirname, "..");
const D = "docker";
const RM = `${D} rm`;
const complaint = (file: string, line: number) => `${file}:${line} ${RM} thiếu -v`;
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const problems = (file: string, text: string) => withoutVolumes(findContainerRemovals(file, text));

describe("the code of the repository", () => {
  const found = scanCode(ROOT);

  it("removes no container without its anonymous volumes", () => {
    expect(withoutVolumes(found)).toEqual([]);
  });

  it("still holds the six known places", () => {
    expect(lostSites(found)).toEqual([]);
    expect(KNOWN_SITES.reduce((n, s) => n + s.count, 0)).toBe(6);
  });

  it("break: a new file is read before git tracks it, and an ignored one is not", () => {
    const dir = tempDir("go-vol-");
    execFileSync("git", ["init", "-q", dir]);
    writeFileSync(join(dir, ".gitignore"), "bo-qua.sh\n");
    writeFileSync(join(dir, "moi.sh"), `${RM} -f x\n`);
    writeFileSync(join(dir, "bo-qua.sh"), `${RM} -f x\n`);
    expect(withoutVolumes(scanCode(dir))).toEqual([complaint("moi.sh", 1)]);
  });

  it.each(KNOWN_SITES.map((s) => s.file))("break: %s gone from the scan is named", (file) => {
    expect(lostSites(found.filter((r) => r.file !== file))).toEqual([`mất chỗ gỡ: ${file}`]);
  });
});

describe("break: each known place without the flag is named with its line", () => {
  const places = KNOWN_SITES.flatMap(({ file, count }) =>
    Array.from({ length: count }, (_, nth) => ({ file, nth })),
  );

  it.each(places)("$file, place $nth", ({ file, nth }) => {
    const text = read(file);
    const line = findContainerRemovals(file, text)[nth]!.line;
    const lines = text.split("\n");
    const old = lines[line - 1]!.replace(/ -v\b|"-v", /, "");
    expect(old).not.toBe(lines[line - 1]);
    const broken = lines.map((l, i) => (i === line - 1 ? old : l)).join("\n");
    expect(problems(file, broken)).toEqual([complaint(file, line)]);
  });
});

describe("break: other spellings without the flag are caught", () => {
  it.each([
    ["the long form of the command", `${D} container rm -f x`],
    ["the alias of the long form", `${D} container remove -f x`],
    ["the flag -f after the name", `${RM} x -f`],
    ["a global option before the verb", `${D} --context c rm -f x`],
    ["a recipe line that ignores failure", `\t-${RM} -f x`],
    ["a path to the program", `/usr/bin/${RM} -f x`],
    ["a name that ends in -v", `${RM} -f lane-v`],
    ["a -v of the next command", `${RM} -f x; grep -v y`],
    ["a -v after a pipe", `${RM} -f x | grep -v y`],
    ["a -v after a redirect", `${RM} -f x 2>/dev/null && ls -v`],
    ["a -v in a comment after the command", `${RM} -f x # keep -v out`],
    ["an arm of a shell case", `  *) ${RM} -f x ;;`],
    ["an arm of a shell case with a pattern", `  *.sql) ${RM} -f x ;;`],
    ["names that come from xargs", `${D} ps -q | xargs ${RM} -f`],
    ["a command in a string", `execSync("${RM} -f x", { env: "-v" });`],
    ["a call with a list", `spawnSync("${D}", ["rm", "-f", x], { stdio: "ignore" });`],
    ["a call of a helper named after the program", `${D}(["rm", "-f", x]);`],
    ["a list that starts with the program", `subprocess.run(["${D}", "rm", "-f", x])`],
  ])("%s", (_name, sample) => {
    expect(problems("tests/tep-la.ts", `first\n${sample}\n`)).toEqual([
      complaint("tests/tep-la.ts", 2),
    ]);
  });

  it("a shell command that goes on after a backslash", () => {
    expect(problems("a.sh", `set -e\n${D} \\\n  rm \\\n  -f x\nls -v\n`)).toEqual([
      complaint("a.sh", 2),
    ]);
  });

  it("a list on several lines", () => {
    const text = `const a = 1;\nspawnSync("${D}", [\n  "rm",\n  "-f",\n  name,\n]);\n`;
    expect(problems("a.ts", text)).toEqual([complaint("a.ts", 2)]);
  });
});

describe("green: the flag in any form, and what is no removal", () => {
  it.each([
    ["-f -v", `${RM} -f -v x`],
    ["-v -f", `${RM} -v -f x`],
    ["-fv", `${RM} -fv x`],
    ["-vf", `${RM} -vf x`],
    ["--volumes", `${RM} --force --volumes x`],
    ["the flag after the name", `${RM} -f x -v`],
    ["a call with a list", `spawnSync("${D}", ["rm", "-f", "-v", x]);`],
    ["after a backslash", `${RM} -f \\\n  -v x`],
    ["before a comment", `${RM} -f -v x # gone`],
    ["a name with a # inside", `${RM} -f x#1 -v`],
  ])("%s", (_name, sample) => {
    const found = findContainerRemovals("a.sh", sample);
    expect(found).toHaveLength(1);
    expect(withoutVolumes(found)).toEqual([]);
  });

  it.each([
    ["a whole-line comment in shell", `  # ${RM} -f x`],
    ["a whole-line comment in TypeScript", `  // ${RM} -f x`],
    ["a line of a block comment", `  * ${RM} -f x`],
    ["the first line of a block comment", `  /** ${RM} -f x */`],
    ["a container that removes itself", `${D} run --rm x`],
    ["a volume or an image", `${D} volume rm x; ${D} image rm y`],
    ["a file removed inside a container", `${D} exec c rm -f /tmp/x`],
  ])("%s is no removal", (_name, sample) => {
    expect(findContainerRemovals("a.sh", sample)).toEqual([]);
  });

  it("a seventh place written with the flag passes beside the six", () => {
    const more = findContainerRemovals("tools/moi.sh", `${RM} -f -v "$TEN"`);
    const all = [...scanCode(ROOT), ...more];
    expect(lostSites(all)).toEqual([]);
    expect(withoutVolumes(all).filter((c) => c.startsWith("tools/moi.sh"))).toEqual([]);
    expect(more[0]!.target).toBe("$TEN");
  });
});
