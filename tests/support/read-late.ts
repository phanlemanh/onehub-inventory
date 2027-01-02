// A reader that comes late. A pipe takes only so much before someone reads it (on Linux about 171 short lines,
// 2026-12-31), and a busy CI runner reads late: a command that ends with process.exit then drops the rest of its lines.
import { spawn } from "node:child_process";

/**
 * Runs a node command and reads its output only once it has ended. A command that keeps its lines cannot end unread:
 * give `readAfterMs` for it, and the reading starts then at the latest.
 */
export async function readLate(args: string[], cwd: string, readAfterMs?: number) {
  const child = spawn(process.execPath, args, { cwd, stdio: ["ignore", "pipe", "ignore"] });
  let text = "";
  const closed = new Promise<number | null>((done) => child.on("close", done));
  const ended = new Promise((done) => child.on("exit", done));
  child.stdout.setEncoding("utf8").on("data", (d: string) => (text += d));
  child.stdout.pause();
  const waited =
    readAfterMs === undefined ? [] : [new Promise((done) => setTimeout(done, readAfterMs))];
  await Promise.race([ended, ...waited]);
  child.stdout.resume();
  return { status: await closed, text };
}
