// Shared reading for the measurements of dung-he-theo-figma: the Figma file through design-assembly's
// own reader, the repository's tokens and stylesheet, the answers on the decision sheet, and the
// value each role must hold once the answers are read. Nothing here writes into the repository.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BASE = "5f7fc488";
export const SLUG = "dung-he-theo-figma";

export function rootOf(argv = process.argv) {
  const at = argv.indexOf("--root");
  return path.resolve(at > -1 ? argv[at + 1] : process.cwd());
}

export const FIG =
  process.env.FIG ?? path.join(homedir(), "Downloads", "🦄 OMRE - OneHub Design System.fig");
export const DA_PLUGIN =
  process.env.DA_PLUGIN ??
  path.join(homedir(), ".claude/plugins/cache/design-assembly/design-assembly/0.110.0");

// The export of the Figma file's variables, read by design-assembly 0.110.0's reader of a saved
// design file. The reader takes a minute on a file of 200 MB, so its output is kept outside the
// repository, keyed by the file's size and time. Null when the file is not on this machine.
export async function figmaExport() {
  if (!existsSync(FIG)) return null;
  const { size, mtimeMs } = statSync(FIG);
  const key = createHash("sha256").update(`${FIG}|${size}|${mtimeMs}`).digest("hex").slice(0, 16);
  const cacheDir = path.join(tmpdir(), "dung-he-theo-figma");
  const cached = path.join(cacheDir, `${key}.json`);
  if (existsSync(cached)) {
    const kept = JSON.parse(readFileSync(cached, "utf8"));
    if (kept?.meta?.variables) return kept;
  }
  const reader = await import(pathToFileURL(path.join(DA_PLUGIN, "scripts/saved-design-file.mjs")));
  const read = reader.readSavedDesignFile(FIG);
  const exported = read.data ?? read;
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(cached, JSON.stringify(exported));
  return exported;
}

// The Theme collections the roles are read from, in order: the first that resolves a name wins.
const THEMES = [
  { id: "VariableCollectionId:1376:13477", light: "1376:9", dark: "1376:10" },
  { id: "VariableCollectionId:6088:60933", light: "1376:9", dark: "1376:10" },
];

function hexOfRgba(c) {
  if (!c || typeof c !== "object" || !("r" in c)) return null;
  if (c.a !== undefined && c.a < 1) return null;
  return `#${[c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")}`;
}

function resolveValue(V, value, mode, depth = 0) {
  if (value === undefined || depth > 20) return undefined;
  if (value && value.type === "VARIABLE_ALIAS") {
    const target = V[value.id];
    if (!target) return undefined;
    const next = target.valuesByMode[mode] ?? Object.values(target.valuesByMode)[0];
    return resolveValue(V, next, mode, depth + 1);
  }
  return value;
}

// The colour a Figma variable holds in one mode, as #rrggbb, or null when the file does not resolve
// it (an alias to a library the file does not carry, or no value in that mode).
export function figmaColor(exported, name, mode) {
  const { variableCollections: C, variables: V } = exported.meta;
  for (const theme of THEMES) {
    const collection = C[theme.id];
    if (!collection) continue;
    for (const id of collection.variableIds) {
      const v = V[id];
      if (!v || v.name !== name) continue;
      const hex = hexOfRgba(resolveValue(V, v.valuesByMode[theme[mode]], theme[mode]));
      if (hex) return hex;
    }
  }
  return null;
}

// A number a Figma variable holds, from any collection: the first instance of the name that resolves
// to a number.
export function figmaNumber(exported, name) {
  const { variables: V } = exported.meta;
  for (const v of Object.values(V)) {
    if (v.name !== name) continue;
    for (const [mode, value] of Object.entries(v.valuesByMode)) {
      const n = resolveValue(V, value, mode);
      if (typeof n === "number") return n;
    }
  }
  return null;
}

// ---- the repository -------------------------------------------------------------------------------

async function colorTools(root) {
  return import(pathToFileURL(path.join(root, "tools/design-assembly/color.mjs")));
}

// The hex a CSS colour paints, or null for one the colour tools cannot read.
export async function hexOf(root, css) {
  if (css == null) return null;
  const { tokenHex, parseColor, toHex } = await colorTools(root);
  const token = tokenHex(css);
  if (token) return token.toLowerCase();
  const parsed = parseColor(String(css));
  return parsed ? toHex(parsed).toLowerCase() : null;
}

export async function contrastOf(root, a, b) {
  const { parseColor, contrast } = await colorTools(root);
  const pa = parseColor(a);
  const pb = parseColor(b);
  return pa && pb ? contrast(pa, pb) : null;
}

// Every colour role of a tokens file, light and dark, as #rrggbb (#rrggbbaa with an alpha).
export async function tokenColors(root, text) {
  const tokens = JSON.parse(text);
  const out = {};
  for (const [role, token] of Object.entries(tokens.color ?? {})) {
    const dark = token.$extensions?.["design-assembly"]?.dark;
    out[role] = {
      light: String(token.$value).toLowerCase(),
      dark: dark === undefined ? String(token.$value).toLowerCase() : await hexOf(root, dark),
    };
  }
  return { colors: out, tokens };
}

export async function headColors(root) {
  return tokenColors(root, readFileSync(path.join(root, "design/tokens.json"), "utf8"));
}

// A changed copy made by two-way.mjs has no .git: it reads main from the repository it was copied from.
const gitRoot = (root) => process.env.RANG_GIT_ROOT ?? root;

export async function baseColors(root) {
  const text = execFileSync("git", ["-C", gitRoot(root), "show", `${BASE}:design/tokens.json`], {
    encoding: "utf8",
  });
  return tokenColors(root, text);
}

export function baseFile(root, file) {
  return execFileSync("git", ["-C", gitRoot(root), "show", `${BASE}:${file}`], { encoding: "utf8" });
}

// The answers on the sheet: id → "keep" | "refuse" | "value" with what was said, or null if waiting.
export function answers(root) {
  const folder = path.join(root, "design/waiting");
  const out = {};
  if (!existsSync(folder)) return out;
  for (const name of readdirSync(folder).filter((n) => n.endsWith(".json"))) {
    const j = JSON.parse(readFileSync(path.join(folder, name), "utf8"));
    out[j.id ?? name.replace(/\.json$/, "")] = j.answer
      ? { answer: j.answer, said: j.said ?? j.value ?? null, file: `design/waiting/${name}` }
      : { answer: null, file: `design/waiting/${name}` };
  }
  return out;
}

export function readText(root, file) {
  return readFileSync(path.join(root, file), "utf8");
}

export const say = (line) => process.stdout.write(`${line}\n`);
export const fail = (lines, code = 1) => {
  for (const line of [].concat(lines)) process.stdout.write(`${line}\n`);
  process.exit(code);
};
