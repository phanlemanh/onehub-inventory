// A trial with the real Zalo (tests/e2e-db/chay-thu-that.mjs, rows ZL-8a and ZL-8) types the number of a real phone into the product. The
// number may stay nowhere once the trial is over, however it ends: finished, interrupted, killed, or with the machine switched off.
import { execFileSync, spawn, spawnSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { afterEach, expect, it } from "vitest";

// @ts-expect-error a plain .mjs script without types
import * as start from "../e2e-db/chay-thu-that.mjs";
import { tempDir } from "../support/temp-dir";

const { runFolder } = start as { runFolder: (base: string) => string };
const PHONE = "0900000091";
const TRIAL = resolve("tests/e2e-db/chay-thu-that.mjs");
const docker = (...args: string[]) => execFileSync("docker", args, { encoding: "utf8" }).trim();
const there = (name: string) =>
  docker("ps", "--all", "--quiet", "--filter", `name=^${name}$`) !== "";

/** What the browser run of a trial does here: keeps a number in the database it was given, says so, and stays. */
const RUN = (stubborn: boolean) => `
  import { spawn } from "node:child_process";
  import pg from "pg";
  const { DB_LANE, DB_PORT } = process.env;
  const db = new pg.Client({ connectionString: "postgres://postgres:local-only@127.0.0.1:" + DB_PORT + "/postgres" });
  db.on("error", () => {});
  await db.connect();
  await db.query("create table so (phone text)");
  await db.query("insert into so values ('${PHONE}')");
  ${stubborn ? 'process.on("SIGINT", () => {}); process.on("SIGTERM", () => {}); process.on("SIGHUP", () => {});' : ""}
  // As Playwright starts the product and the browser: in a group of their own, which a signal to the run does not reach.
  const server = spawn(process.execPath, ["-e", "for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => {}); setInterval(() => {}, 1000)"], { detached: true, stdio: "ignore" });
  console.log("run " + process.pid + " onehub-inventory-db-" + DB_LANE + " " + server.pid);
  process.stdin.resume();
  setInterval(() => {}, 1000);
`;

type Trial = {
  child: ChildProcess;
  name: string;
  run: number;
  /** What the run started, in a group of its own. */
  server: number;
  over: Promise<number | null>;
};
let open: Trial[] = [];
async function trial(stubborn = false): Promise<Trial> {
  const file = join(tempDir("thu-that-"), "chay.mjs");
  writeFileSync(
    file,
    `import { trialRun } from ${JSON.stringify(TRIAL)};
     process.exit(await trialRun(process.execPath, ["--input-type=module", "-e", ${JSON.stringify(RUN(stubborn))}], {}, 1000));`,
  );
  const child = spawn(process.execPath, [file], { stdio: ["ignore", "pipe", "inherit"] });
  const over = new Promise<number | null>((done) => child.once("exit", (status) => done(status)));
  const said = await new Promise<string>((done, fail) => {
    let text = "";
    child.stdout.on("data", (part: Buffer) => {
      text += String(part);
      if (/^run \d+ \S+ \d+\n/m.test(text)) done(text);
    });
    void over.then(() => fail(new Error("the trial never started")));
  });
  const [, run, name, server] = /^run (\d+) (\S+) (\d+)$/m.exec(said)!;
  const made = { child, name: name!, run: Number(run), server: Number(server), over };
  open.push(made);
  return made;
}
const alive = (pid: number) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};
afterEach(() => {
  for (const { child, run, server, name } of open) {
    for (const pid of [child.pid!, run, server]) if (alive(pid)) process.kill(pid, "SIGKILL");
    // A red case leaves one that would hold the run open.
    if (there(name)) spawnSync("docker", ["rm", "--force", "--volumes", name]);
  }
  open = [];
});
const gone = (name: string) =>
  expect
    .poll(() => there(name), {
      timeout: 20_000,
      interval: 250,
      message: "the number is still kept",
    })
    .toBe(false);
const kept = (name: string) =>
  docker("exec", name, "psql", "-U", "postgres", "-Atc", "select phone from so");

it.each<[string, NodeJS.Signals]>([
  ["Ctrl-C", "SIGINT"],
  ["the window of the Terminal is closed", "SIGHUP"],
  ["the machine is told to stop", "SIGTERM"],
  ["the trial is killed", "SIGKILL"],
])("keeps no number: %s", async (_, signal) => {
  const { child, name } = await trial();
  expect(kept(name)).toBe(PHONE);
  child.kill(signal);
  await gone(name);
});

it("keeps no number when what it runs does not listen, and leaves nothing running", async () => {
  const { child, name, run, server, over } = await trial(true);
  child.kill("SIGINT");
  await gone(name);
  await over;
  expect(alive(run), "what the trial started goes on").toBe(false);
  expect(alive(server), "the product of the trial goes on, and keeps its port").toBe(false);
});

it("keeps no number when what it runs ends by itself, and says how that ended", async () => {
  const { name, run, over } = await trial();
  process.kill(run, "SIGKILL");
  expect(await over, "a run that died counts as passed").not.toBe(0);
  expect(there(name), "the number is still kept").toBe(false);
});

// Nothing can be run when the power goes: the number must never have been on a disk.
it("has the number in memory only, so a machine that is switched off keeps none", async () => {
  const { name } = await trial();
  expect(kept(name)).toBe(PHONE);
  const [box] = JSON.parse(docker("inspect", name)) as {
    Mounts: unknown[];
    HostConfig: { AutoRemove: boolean; LogConfig: { Type: string } };
  }[];
  expect(
    docker("exec", name, "stat", "-f", "-c", "%T", "/var/lib/postgresql/data"),
    "the number is on a disk",
  ).toBe("tmpfs");
  expect(box!.Mounts, "a volume outlives the trial").toEqual([]);
  expect(box!.HostConfig, "it stays when Docker starts again, or its log does").toMatchObject({
    ...{ AutoRemove: true, LogConfig: { Type: "none" } },
  });
});

it("removes the folder of a trial that died, and not the one of a trial that runs", () => {
  const base = tempDir("thu-that-");
  const [dead, runs] = [join(base, "dead"), join(base, "runs")];
  for (const [folder, pid] of [
    [dead, 2 ** 30],
    [runs, process.pid],
  ] as const) {
    mkdirSync(folder);
    writeFileSync(join(folder, ".chu"), `${pid}\n`);
  }
  const mine = runFolder(base);
  expect([existsSync(dead), existsSync(runs), existsSync(mine)]).toEqual([false, true, true]);
});
