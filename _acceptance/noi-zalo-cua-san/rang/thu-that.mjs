#!/usr/bin/env node
// The owner's ten-minute trial with the real Zalo (AC-11): `node _acceptance/noi-zalo-cua-san/rang/thu-that.mjs`. Starts
// the product and the real service on this machine, opens a browser the owner follows, and writes evidence/thu-that.jsonl.
// Only the owner scans the code. The keys are made for this run and never shown; the scratch database and the folder of
// the session are removed at the end. A failed run makes Playwright write down the page it saw, with the name of the
// account on it: that goes to a folder of this run, removed too. Lane Postgres: DB_LANE, DB_PORT.
// `thu-that.mjs dien-lai` rehearses it with the fake Zalo and nobody at the machine: the whole trial passes and its log
// reads well but for the library, and each step on the screen turns red when its cause is left out.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
if (!existsSync(resolve(root, "services/zalo/node_modules/zca-js/package.json"))) {
  console.error("Thiếu thư viện Zalo: chạy npm ci --prefix services/zalo");
  process.exit(1);
}
const PLAYWRIGHT = [
  ...["playwright", "test", "-c", "_acceptance/noi-zalo-cua-san/rang/playwright.config.ts"],
  "--output",
];
const LANE = { DB_LANE: process.env.DB_LANE ?? "v", DB_PORT: process.env.DB_PORT ?? "5593" };

/** The cause left out of a rehearsal, and what the trial must then say. */
const CAUSES = {
  du: null,
  tin: "the page never showed the message",
  dung: "the page never showed the lost connection",
  "noi-lai": "the page never showed the connection again",
  "het-phien": "no notice; the product was left on /",
};

async function rehearse() {
  const { problems } = await import("./doc-thu-that.mjs");
  mkdirSync(resolve(root, ".acceptance-runs/noi-zalo-cua-san/dien-lai"), { recursive: true });
  const runs = Object.entries(CAUSES).map(async ([name, want]) => {
    const folder = mkdtempSync(join(tmpdir(), "zalo-dien-lai-"));
    const env = { ...process.env, ...LANE, ZALO_RANG: "thu-that.pw.ts", ZALO_DIEN_LAI: name };
    const child = spawn("npx", [...PLAYWRIGHT, folder], { cwd: root, env });
    let out = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (text) => (out += text));
    const status = await new Promise((done) => child.on("close", done));
    rmSync(folder, { recursive: true, force: true });
    let ok = want ? status !== 0 && out.includes(want) : status === 0;
    let said = want ? `red with «${want}»` : "every step seen";
    if (ok && !want) {
      const file = resolve(root, `.acceptance-runs/noi-zalo-cua-san/dien-lai/${name}.jsonl`);
      const lines = readFileSync(file, "utf8").split("\n").filter(Boolean);
      const wrong = problems(lines.map((line) => JSON.parse(line)), () => []);
      ok = wrong.length === lines.length && wrong.every((w) => w.endsWith("not the real library"));
      said += ok ? ", and the log is not taken for the real Zalo" : `, but: ${wrong.join("; ")}`;
    }
    console.log(`${name}: ${ok ? said : `NOT AS EXPECTED (exit ${status})\n${out.slice(-4000)}`}`);
    return ok;
  });
  return (await Promise.all(runs)).every(Boolean);
}

if (process.argv[2] === "dien-lai") process.exit((await rehearse()) ? 0 : 1);

const output = mkdtempSync(join(tmpdir(), "zalo-thu-that-"));
const run = spawnSync(
  "npx",
  [...PLAYWRIGHT, output, "--headed"],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      ...LANE,
      ZALO_RANG: "thu-that.pw.ts",
      // This run writes into the record on purpose (tests/e2e-db/canh-ho-so.ts).
      ZALO_THU_CHUP: "1",
    },
  },
);
rmSync(output, { recursive: true, force: true });
process.exit(run.status ?? 1);
