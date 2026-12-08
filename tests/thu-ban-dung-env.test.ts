// tools/deploy/thu-ban-dung.sh (eval E15 of english-route-names, E9 of english-query-words): the production build and
// server start from a clean environment, and read no .env* file of the checkout either. `env -i` empties the shell's
// variables; __NEXT_PROCESSED_ENV, a variable internal to @next/env, tells it the environment is already loaded so it
// reads no file. Being internal, it can change with Next: the second case loads a real .env.local through @next/env, in
// a folder outside the repository, and goes red the day the flag stops keeping the file out.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(__dirname, "..");
const SCRIPT = join(ROOT, "tools", "deploy", "thu-ban-dung.sh");
const FLAG = "__NEXT_PROCESSED_ENV";

/** The body of the script's prod_env function. */
function prodEnv(): string {
  const text = readFileSync(SCRIPT, "utf8");
  const start = text.indexOf("prod_env() {");
  expect(start, "thu-ban-dung.sh has a prod_env function").toBeGreaterThan(-1);
  return text.slice(start, text.indexOf("\n}", start));
}

/** The command that starts the positive control's `next dev`, from `env -i` to the line that keeps its pid. */
function devControl(): string {
  const text = readFileSync(SCRIPT, "utf8");
  const section = text.indexOf("positive control on a dev server");
  expect(section, "thu-ban-dung.sh has a positive control on a dev server").toBeGreaterThan(-1);
  const start = text.indexOf("env -i ", section);
  const end = text.indexOf("DEV_PID=$!", start);
  expect(
    [start, end].every((i) => i > section),
    "the control starts next dev from env -i",
  ).toBe(true);
  return text.slice(start, end);
}

/** What a fresh process sees of one variable of a folder's .env.local after @next/env loads it as `next build` does. */
function loadedFrom(dir: string, flag: boolean): string {
  // As prod_env: NODE_ENV=production, so @next/env picks the production files (.env.local among them).
  const env = {
    PATH: process.env["PATH"] ?? "",
    NODE_ENV: "production" as const,
    ...(flag ? { [FLAG]: "true" } : {}),
  };
  const code = `require("@next/env").loadEnvConfig(process.argv[1], false, { info() {}, error() {} });
process.stdout.write(process.env.MOI_THU ?? "vang");`;
  return execFileSync(process.execPath, ["-e", code, dir], { cwd: ROOT, env, encoding: "utf8" });
}

describe("thu-ban-dung reads no .env file", () => {
  it("prod_env starts from env -i and sets the flag that keeps @next/env off the checkout's files", () => {
    const body = prodEnv();
    expect(body).toMatch(/^\s*prod_env\(\) \{\n\s*env -i /);
    expect(body).toContain(`${FLAG}=true`);
  });

  it("the dev positive control also reads no .env file, so it runs on the sample company as on CI", () => {
    const cmd = devControl();
    expect(cmd).toContain(`${FLAG}=true`);
    expect(cmd).toContain(" dev -p ");
  });

  it("@next/env loads a folder's .env.local without the flag, and nothing with it", () => {
    const dir = tempDir("thu-ban-dung-env-");
    writeFileSync(join(dir, ".env.local"), "MOI_THU=co\n");
    expect([loadedFrom(dir, false), loadedFrom(dir, true)]).toEqual(["co", "vang"]);
  });
});
