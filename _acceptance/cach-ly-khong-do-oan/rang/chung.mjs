// Shared by the measures: the files of before this row, a disposable Postgres, and how a measure ends.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

export const REC = "_acceptance/cach-ly-khong-do-oan";
const BEFORE = readFileSync(`${REC}/rang/goc.txt`, "utf8").trim();
/** The text of a file at the commit this row starts from. */
export const before = (path) =>
  execFileSync("git", ["show", `${BEFORE}:${path}`], { encoding: "utf8", maxBuffer: 1 << 26 });

const undo = [];
process.on("exit", () => {
  for (const f of undo.splice(0).reverse()) f();
});
for (const [signal, code] of [["SIGTERM", 143], ["SIGINT", 130]]) process.on(signal, () => process.exit(code));
export const onExit = (f) => undo.push(f);

/** A work folder inside the repository, so that a copied test still finds node_modules above it. */
export function workDir(label) {
  const parent = `${process.cwd()}/.acceptance-runs/cach-ly-khong-do-oan`;
  mkdirSync(parent, { recursive: true });
  const dir = mkdtempSync(join(parent, `${label}-`));
  onExit(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

const docker = (...args) =>
  execFileSync("docker", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

/** Starts a Postgres named as a lane of its own; returns the environment that points the scripts and tests at it. */
export function startPg(label) {
  const lane = `cl${label}${process.pid}`;
  const name = `onehub-inventory-db-${lane}`;
  onExit(() => spawnSync("docker", ["rm", "-f", "-v", name], { stdio: "ignore" }));
  docker("run", "-d", "--rm", "--name", name, "-e", "POSTGRES_PASSWORD=local-only", "-p", "127.0.0.1::5432", "postgres:16");
  const port = docker("port", name, "5432/tcp").split("\n")[0].split(":").at(-1);
  const deadline = Date.now() + 60_000;
  // Over TCP inside the container: the image's first-start server listens on the socket only, then restarts.
  while (spawnSync("docker", ["exec", name, "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-q"]).status !== 0) {
    if (Date.now() > deadline) throw new Error(`${name} is not ready after 60 seconds`);
    spawnSync("sleep", ["0.3"]);
  }
  const env = { ...process.env, DB_LANE: lane, DB_PORT: port };
  // The migrations make the shared roles of a new cluster; two runs at once would both try, and one would die. One
  // database with the migrations, made first and dropped, leaves the roles there, as a lane in use has them.
  docker("exec", name, "psql", "-U", "postgres", "-qc", "create database vai_dung_chung");
  execFileSync("bash", ["db/scripts/migrate.sh", "vai_dung_chung"], { env, stdio: ["ignore", "ignore", "pipe"] });
  docker("exec", name, "psql", "-U", "postgres", "-qc", "drop database vai_dung_chung");
  return { name, env };
}

/** Prints every fault as `chay.sh <id>: <fault>` and ends with 1, or says the measure holds and ends with 0. */
export function end(id, faults) {
  for (const f of faults) console.error(`chay.sh ${id}: ${f}`);
  if (faults.length === 0) console.log(`chay.sh ${id}: đạt`);
  process.exit(faults.length ? 1 : 0);
}
