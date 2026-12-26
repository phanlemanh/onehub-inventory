/** The hashes of the reading (row ZL-6): `npx tsx evals/tra-loi-thanh-ket-qua-goi/bam.ts [--write]`. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { REPLY_SYSTEM } from "../../src/ai/owner-reply";
import { READING_FILES, READING_PARTS } from "../../src/modules/messaging/reply/reading-hash";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

/** The text of one exported function, from its `export` to the brace that closes it at the start of a line. */
export function functionText(source: string, name: string): string {
  const at = source.search(new RegExp(`^export (?:async )?function ${name}\\(`, "m"));
  const end = at === -1 ? -1 : source.indexOf("\n}\n", at);
  if (end === -1) throw new Error(`no exported function ${name}`);
  return source.slice(at, end + 2);
}

export type ReadFile = (path: string) => string;
const fromDisk: ReadFile = (path) => readFileSync(join(ROOT, path), "utf8");

export function readingHash(read: ReadFile = fromDisk): { words: string; code: string } {
  const parts = [
    ...[...READING_FILES].sort().map((f) => `${f}\n${read(f)}`),
    ...READING_PARTS.map((p) => `${p.file}#${p.name}\n${functionText(read(p.file), p.name)}`),
  ];
  return { words: sha(REPLY_SYSTEM), code: sha(parts.join("\n\u0000\n")) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hash = readingHash();
  if (process.argv.includes("--write")) {
    const path = join(ROOT, "src/modules/messaging/reply/reading-hash.ts");
    const text = readFileSync(path, "utf8");
    writeFileSync(
      path,
      text
        .replace(/^ {2}words:\s*"[0-9a-f]*",$/m, `  words: "${hash.words}",`)
        .replace(/^ {2}code:\s*"[0-9a-f]*",$/m, `  code: "${hash.code}",`),
    );
  }
  console.log(JSON.stringify(hash));
}
