// The folder of the service belongs to one process: two on one folder would share an instance name, and the product
// could not tell them apart.
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const LOCK = "lock";
const TRIES = 8;

/** When a process started, or null when there is none. A process number alone is reused, with this it is not. */
function startOf(pid: number): string | null {
  try {
    const env = { ...process.env, LC_ALL: "C", TZ: "UTC" };
    return (
      execFileSync("ps", ["-o", "lstart=", "-p", String(pid)], {
        encoding: "utf8",
        env,
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() || null
    );
  } catch {
    return null;
  }
}

function isHeld(lock: string): boolean {
  try {
    const { pid, started } = JSON.parse(lock) as { pid: number; started: string };
    return Number.isSafeInteger(pid) && startOf(pid) === started;
  } catch {
    return false; // cut off while it was written
  }
}

async function readOr(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/**
 * Takes the folder, or throws naming the lock that holds it. Gives the way to leave it.
 *
 * Each process writes a claim under a name of its own, then looks for other claims, so two that start together may both
 * step back but can never both stay. A claim of a dead process is removed by whoever finds it: its name is never used
 * again, so this cannot hit a live one. (One shared file could: between reading a dead lock and removing it, another
 * start may have replaced it.)
 */
export async function takeFolder(dir: string): Promise<() => Promise<void>> {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const started = startOf(process.pid);
  if (!started)
    throw new Error("cannot read the start time of a process: the command ps is needed");
  const mine = `${LOCK}.${randomUUID()}`;
  const leave = () => rm(join(dir, mine), { force: true });
  const draft = join(dir, `draft.${randomUUID()}`);
  let holder = "";
  for (let i = 0; i < TRIES; i++) {
    if (i > 0) await sleep(50 + Math.random() * 250);
    await writeFile(draft, JSON.stringify({ pid: process.pid, started }), { mode: 0o600 });
    await rename(draft, join(dir, mine)); // seen whole or not at all
    holder = "";
    for (const name of await readdir(dir)) {
      if (name === mine || !name.startsWith(LOCK)) continue;
      const claim = await readOr(join(dir, name));
      if (claim === null) continue;
      if (isHeld(claim)) holder = name;
      else await rm(join(dir, name), { force: true });
    }
    if (!holder) return leave;
    await leave();
  }
  throw new Error(`another process of the service uses this folder: ${join(dir, holder)}`);
}

/** The name the product knows this folder by; made once. */
export async function instanceName(dir: string): Promise<string> {
  const path = join(dir, "instance");
  const known = (await readOr(path))?.trim();
  if (known) return known;
  const name = randomUUID();
  await writeFile(path, name, { mode: 0o600 });
  return name;
}
