// Exporter of E3 (record gom-nhan-ghi-chu): every word the five product text files give out, as one JSON on stdout.
// Usage: npx tsx --tsconfig <root>/tsconfig.json _acceptance/gom-nhan-ghi-chu/rang/xuat-chu.mjs <root>
// <root> is a tree with src/ and tsconfig.json: the repository itself (HEAD) or a copy of the base under
// .acceptance-runs/gom-nhan-ghi-chu/. Strings are taken as they are, objects and arrays are walked, and a function is
// called with stock arguments by its arity (each argument is a function that also reads as text), so a word built inside
// a function is compared too. Calls named in the record come on top: CALL_MODE_COPY.problem with every problem code, and
// unitErrorReport with a basis and with an empty one. HEADER_PHRASES is sorted. A call that throws is recorded as
// «<throws>», the same on both sides, never as a word.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(process.argv[2] ?? ".");
const FILES = {
  "call-mode-copy": "src/modules/listings/ui/record-parts/call-mode-copy.ts",
  "contacts-copy": "src/modules/contacts/ui/contacts-copy.ts",
  "ask-copy": "src/modules/listings/ui/ask-copy.ts",
  messages: "src/modules/listings/messages.ts",
  "known-words": "src/modules/imports/known-words.ts",
};
const PROBLEMS = [
  "no-outcome",
  "deal",
  "price",
  "unchanged",
  "close-price",
  "note",
  "floor-unreadable",
  "floor-range",
];
const REPORT = {
  reportLabel: "R",
  unitLabel: "U",
  unitNumber: "A-01",
  building: "B",
  subdivision: "S",
  buildingLabel: "BL",
  subdivisionLabel: "SL",
  field: "F",
  shown: "X",
  right: " Y ",
  basis: "",
};

/** A stock argument: callable as a word lookup, and read as text where a template or a join needs one. */
function arg(i) {
  const f = (code) => `«${String(code)}»`;
  f[Symbol.toPrimitive] = () => `ARG${i}`;
  f.toString = () => `ARG${i}`;
  return f;
}

function call(fn, args) {
  try {
    return fn(...args);
  } catch {
    return "<throws>";
  }
}

function walk(value, depth = 0) {
  if (depth > 12) return "<deep>";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || value === null || value === undefined)
    return value ?? null;
  if (typeof value === "function") {
    const args = Array.from({ length: value.length }, (_, i) => arg(i));
    return { "(call)": walk(call(value, args), depth + 1) };
  }
  if (Array.isArray(value)) return value.map((v) => walk(v, depth + 1));
  if (value instanceof Set) return [...value].map((v) => walk(v, depth + 1));
  if (value instanceof Map) return Object.fromEntries([...value].map(([k, v]) => [String(k), walk(v, depth + 1)]));
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, walk(value[k], depth + 1)]),
    );
  }
  return String(value);
}

const out = {};
for (const [name, file] of Object.entries(FILES)) {
  const mod = await import(pathToFileURL(resolve(root, file)).href);
  out[name] = Object.fromEntries(
    Object.keys(mod)
      .sort()
      .map((k) => [k, walk(k === "HEADER_PHRASES" ? [...mod[k]].sort() : mod[k])]),
  );
  if (name === "call-mode-copy") {
    const problem = mod.CALL_MODE_COPY.problem;
    out[name]["CALL_MODE_COPY.problem(*)"] = Object.fromEntries(
      PROBLEMS.flatMap((p) =>
        ["", "abc"].map((typed) => [`${p}|${typed}`, walk(call(problem, [p, arg(1), typed]))]),
      ),
    );
  }
  if (name === "messages") {
    out[name]["unitErrorReport(*)"] = {
      basis: call(mod.unitErrorReport, [{ ...REPORT, basis: "  Sổ hồng  " }]),
      empty: call(mod.unitErrorReport, [REPORT]),
    };
  }
}
process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
