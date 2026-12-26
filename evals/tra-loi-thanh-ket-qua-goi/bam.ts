/** The hashes of the reading (row ZL-6): `npx tsx evals/tra-loi-thanh-ket-qua-goi/bam.ts [--write]`. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

import { REPLY_SYSTEM } from "../../src/ai/owner-reply";
import {
  READING_FILES,
  READING_PARTS,
  READING_ROOTS,
} from "../../src/modules/messaging/reply/reading-hash";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

/** The text of one function of a file, from its first word to the brace that closes it at the start of a line. */
export function functionText(source: string, name: string): string {
  const at = source.search(new RegExp(`^(?:export )?(?:async )?function ${name}\\(`, "m"));
  const end = at === -1 ? -1 : source.indexOf("\n}\n", at);
  if (end === -1) throw new Error(`no function ${name}`);
  return source.slice(at, end + 2);
}

/**
 * One function of a file with all of that file that can bear on it: what it names, what names it, and so on until
 * nothing is added; a statement that declares nothing runs on loading, so it is always in. It takes more than is used
 * and never less. Left out is only what shares no name with it.
 */
export function connected(
  source: string,
  root: string,
): { names: ReadonlySet<string>; imports: ReadonlySet<string>; text: string } {
  const file = ts.createSourceFile("part.ts", source, ts.ScriptTarget.Latest, false);
  const wordsOf = (node: ts.Node, into = new Set<string>()): Set<string> => {
    if (ts.isIdentifier(node)) into.add(node.text);
    ts.forEachChild(node, (child) => void wordsOf(child, into));
    return into;
  };
  const imported = new Map<string, string>();
  const blocks: { declares: string[]; words: Set<string>; text: string; in: boolean }[] = [];
  for (const node of file.statements) {
    const text = node.getText(file);
    if (ts.isImportDeclaration(node) && node.importClause) {
      for (const word of wordsOf(node.importClause)) imported.set(word, text);
      continue;
    }
    const declares = ts.isVariableStatement(node)
      ? node.declarationList.declarations.flatMap((d) => [...wordsOf(d.name)])
      : (ts.isFunctionDeclaration(node) ||
            ts.isClassDeclaration(node) ||
            ts.isInterfaceDeclaration(node) ||
            ts.isTypeAliasDeclaration(node) ||
            ts.isEnumDeclaration(node)) &&
          node.name
        ? [node.name.text]
        : [];
    blocks.push({ declares, words: wordsOf(node), text, in: declares.length === 0 });
  }
  if (!blocks.some((b) => b.declares.includes(root))) throw new Error(`no function ${root}`);
  const local = new Set(blocks.flatMap((b) => b.declares));
  const names = new Set([root]);
  for (let before = -1; before !== names.size;) {
    before = names.size;
    for (const b of blocks) {
      b.in ||= [...b.words].some((w) => names.has(w));
      if (b.in) for (const w of b.words) if (local.has(w)) names.add(w);
    }
  }
  const kept = blocks.filter((b) => b.in);
  const imports = new Set(kept.flatMap((b) => [...b.words].filter((w) => imported.has(w))));
  const from = new Set([...imports].map((w) => imported.get(w)!));
  return { names, imports, text: [...from, ...kept.map((b) => b.text)].join("\n") };
}

export type ReadFile = (path: string) => string;
const fromDisk: ReadFile = (path) => readFileSync(join(ROOT, path), "utf8");

export function readingHash(read: ReadFile = fromDisk): { words: string; code: string } {
  const parts = [
    ...[...READING_FILES].sort().map((f) => `${f}\n${read(f)}`),
    ...READING_PARTS.map((p) => `${p.file}#${p.name}\n${functionText(read(p.file), p.name)}`),
    ...READING_ROOTS.map((p) => `${p.file}#${p.name}+\n${connected(read(p.file), p.name).text}`),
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
