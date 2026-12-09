#!/usr/bin/env node
// english-query-words-12b, E3 (AC-1): the reads the signed scan of english-query-words does not see. That scan matches
// eleven written contexts (`?w=`, `query.w`, …); a word read by destructuring an address object
// (`const { state, vai } = await searchParams`) or by a property of `searchParams` slips past it — row 12b's prototype
// read its role that way. This scan looks for those two shapes in src/ for the same nine words, which it reads from the
// signed scan's own source, never from a copy.
//
//   node doc-tach-khoa.mjs --root <repo>    «doc-tach-khoa: <n> tep · cham: N»; exit 1 when N > 0
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const args = process.argv.slice(2);
const at = args.indexOf("--root");
const ROOT = at >= 0 ? args[at + 1] : process.cwd();
const SIGNED = join(ROOT, "_acceptance/english-query-words/rang/query-words.mjs");

const line = readFileSync(SIGNED, "utf8").match(/export const WORDS = (\[[^\]]*\]);/);
if (!line) {
  console.error("doc-tach-khoa: WORDS not found in the signed scan");
  process.exit(2);
}
const WORDS = JSON.parse(line[1]);

// An address object: the page's searchParams (awaited or not, alone or as props.searchParams) or a `query` of them.
const SOURCE = String.raw`(?:await\s+)?(?:[\w.]*\.)?(?:searchParams|query)\b`;
const DESTRUCTURE = new RegExp(String.raw`(?:const|let|var)\s*\{([^}]*)\}\s*=\s*${SOURCE}`, "g");
const PROPERTY = /\bsearchParams\??\.([A-Za-z_][\w]*)\b|\bsearchParams\??\[\s*["'`]([\w-]+)["'`]\s*\]/g;
const METHODS = new Set(["get", "getAll", "has", "set", "append", "delete", "entries", "keys", "values", "forEach", "toString", "size", "sort", "then"]);

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx|mjs|js)$/.test(name)) files.push(p);
  }
};
walk(join(ROOT, "src"));

const hits = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const lineOf = (i) => text.slice(0, i).split("\n").length;
  for (const m of text.matchAll(DESTRUCTURE)) {
    const keys = m[1].split(",").map((k) => k.trim().split(/[:=\s]/)[0].replace(/^["']|["']$/g, ""));
    for (const k of keys) if (WORDS.includes(k)) hits.push(`${relative(ROOT, file)}:${lineOf(m.index)}: ${k}`);
  }
  for (const m of text.matchAll(PROPERTY)) {
    const k = m[1] ?? m[2];
    if (!METHODS.has(k) && WORDS.includes(k)) hits.push(`${relative(ROOT, file)}:${lineOf(m.index)}: ${k}`);
  }
}
for (const h of hits) console.log(`doc-tach-khoa: ${h}`);
console.log(`doc-tach-khoa: ${files.length} tep · cham: ${hits.length}`);
process.exit(hits.length ? 1 : 0);
