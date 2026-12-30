// Row NT-K2 (nap-tep-ai-siet-bai-canh): each tightened check of what the column guess sends to Claude, run on a broken
// subject. A check counts only when breaking exactly what it guards turns it red with the pinned message. The real runs
// live in the suites they tighten; the subject here is passed in, the rule's source is never touched.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, matchesGlob } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { NUMBER_FIELD_WORDS } from "@/modules/imports/known-words";
import { NUMBER_GAP, redactCell, redactText, VIET_SURNAMES } from "@/modules/imports/redact";
import { headerToSend } from "@/modules/imports/send-rule";

import {
  beforeCopy,
  copyDifferences,
  DECLARED_PERSON_HEADERS,
  headerChanges,
  leakReaderReadsRule,
  sentHeadersOfFixtures,
  surnameCases,
  surnameLeaks,
  surnameListMismatch,
  wordsWithoutSource,
} from "./support/siet-bai";

const ROOT = join(import.meta.dirname, "..");

/** Cases of the surname matrix, pinned from the first run: a matrix that shrinks fails here. */
const SURNAME_CASES = 5232;

describe("AC-1 break trials", () => {
  it("counts the surname matrix", () => {
    const cases = surnameCases().length;
    console.info(`[E1] ${cases} ca`);
    expect(cases).toBe(SURNAME_CASES);
  });
  it("names the surname a rule without it misses", () =>
    expect(surnameListMismatch(VIET_SURNAMES.filter((s) => s !== "Phạm"))).toEqual([
      "surname missing from the rule: Phạm",
    ]));
  it("names a surname the rule holds and the test list does not", () =>
    expect(surnameListMismatch([...VIET_SURNAMES, "Đinh"])).toEqual([
      "surname not in the test list: Đinh",
    ]));
  it("names a word of the name a mask leaves beside its mark", () =>
    expect(surnameLeaks((s) => redactCell(s).replace("[Tên]", "[Tên] Mẫu"))[0]).toMatch(
      /^original word survived: mẫu/,
    ));
  it("names a surname the mask does not read at all", () =>
    expect(surnameLeaks((s) => s)[0]).toBe("not masked: Nguyễn (title) «Nguyễn Mẫu»"));
});

// AC-2. The signs a person puts between the groups of a phone or an account, written here: every printable ASCII sign,
// the spaces, dashes and dots office tools put in, a line break, a zero-width space, a combining mark and an emoji.
const GAPS: readonly string[] = [
  ...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).filter((c) =>
    /[^A-Za-z0-9]/.test(c),
  ),
  ...["\t", "\u00a0", "\u2002", "\u2009", "\u202f", "\u3000"],
  ...["–", "—", "‒", "−", "·", "•", "‧", "／", "＿"],
  ...["\n", "\u200b", "\u0301", "📞"],
];
const NUMBERS = {
  phone: { groups: ["0900", "000", "012"], mark: "[SĐT]" },
  account: { groups: ["0071", "0001", "23456"], mark: "[STK]" },
} as const;

/** Each sign at each slot between two groups, the other slot joined plain; and the same signs in numbers of no one. */
function gapLeaks(redact: (raw: string) => string, gaps: readonly string[]): string[] {
  const out: string[] = [];
  for (const sign of gaps) {
    for (const [kind, { groups, mark }] of Object.entries(NUMBERS))
      for (const slot of [1, 2]) {
        const raw =
          slot === 1
            ? `${groups[0]}${sign}${groups[1]}${groups[2]}`
            : `${groups[0]}${groups[1]}${sign}${groups[2]}`;
        if (redact(raw) !== mark)
          out.push(`gap not read: ${JSON.stringify(sign)} at slot ${slot} of ${kind}`);
      }
    for (const control of [`75${sign}5`, `A${sign}12${sign}05`])
      if (redact(control) !== control.normalize("NFC"))
        out.push(`control masked: ${JSON.stringify(control)}`);
  }
  return out;
}

/** Each sign of the test's list the rule's gap does not take. */
const gapsNotInRule = (gapSource: string, gaps: readonly string[]) => {
  const gap = new RegExp(`^${gapSource}$`, "u");
  return gaps.filter((g) => !gap.test(g)).map((g) => `gap not in the rule: ${JSON.stringify(g)}`);
};

const CATEGORIES = [
  ...["Cn", "Co", "Lo", "So", "Mn", "Ll", "Lu", "Nd", "No", "Sm", "Po", "Mc", "Nl", "Lm", "Cf"],
  ...["Ps", "Pe", "Pd", "Sk", "Sc", "Lt", "Pi", "Pf", "Me", "Cc", "Zs", "Pc", "Zl", "Zp", "Cs"],
] as const;
/** The test's own statement of the gap: every General Category but the five of letters (the surrogates aside). */
const GAP_CATEGORIES = new Set(
  CATEGORIES.filter((c) => !["Lu", "Ll", "Lt", "Lm", "Lo", "Cs"].includes(c)),
);
const MAX_CODE_POINT = 0x10ffff;
const isSurrogate = (cp: number) => cp >= 0xd800 && cp <= 0xdfff;

/** The General Categories of the code points the gap takes, against the test's statement, each way. */
function gapCategoryMismatch(gapSource: string): string[] {
  const gap = new RegExp(`^${gapSource}$`, "u");
  const probes = new Map(CATEGORIES.map((c) => [c, new RegExp(`^\\p{gc=${c}}$`, "u")]));
  const found = new Set<string>();
  let rest = new RegExp(`^[${CATEGORIES.map((c) => `\\p{gc=${c}}`).join("")}]$`, "u");
  for (let cp = 0; cp <= MAX_CODE_POINT; cp += 1) {
    if (isSurrogate(cp)) continue;
    const ch = String.fromCodePoint(cp);
    if (!gap.test(ch) || !rest.test(ch)) continue;
    found.add(CATEGORIES.find((c) => probes.get(c)!.test(ch))!);
    const left = CATEGORIES.filter((c) => !found.has(c));
    rest = left.length
      ? new RegExp(`^[${left.map((c) => `\\p{gc=${c}}`).join("")}]$`, "u")
      : /(?!)/u;
  }
  return CATEGORIES.filter((c) => found.has(c) !== GAP_CATEGORIES.has(c)).map(
    (c) => `gap category differs: ${c}`,
  );
}

const DECIMAL = /^\p{Nd}$/u;
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
/** A Roman numeral in capitals or small letters, or null. */
function romanValue(text: string): number | null {
  const letters = text.toUpperCase();
  if (!/^[IVXLCDM]+$/.test(letters)) return null;
  return [...letters].reduce((sum, l, i) => {
    const v = ROMAN[l]!;
    return sum + (v < (ROMAN[letters[i + 1] ?? ""] ?? 0) ? -v : v);
  }, 0);
}
const range = (from: number, values: readonly number[]): [number, number][] =>
  values.map((v, i) => [from + i, v]);
const oneToTen = Array.from({ length: 10 }, (_, i) => i + 1);
/**
 * The values of the numerals people type that the engine cannot value, from the Unicode charts: the dingbat circled
 * digits (U+2776–2793), the circled numbers past ten and the double-circled digits (U+24EB–24FF), and 〇 (U+3007).
 */
const ANCHORS = new Map<number, number>([
  ...range(0x2776, [...oneToTen, ...oneToTen, ...oneToTen]),
  ...range(0x24eb, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, ...oneToTen, 0]),
  [0x3007, 0],
]);
type ValueSource = "decimal" | "nfkc" | "roman" | "anchor";
/** A numeral's value from the engine and the charts, never from the rule's table; null when none of them values it. */
function numeralOf(cp: number): { value: number; source: ValueSource } | null {
  const ch = String.fromCodePoint(cp);
  if (DECIMAL.test(ch)) {
    let zero = cp;
    while (DECIMAL.test(String.fromCodePoint(zero - 1))) zero -= 1;
    return { value: (cp - zero) % 10, source: "decimal" };
  }
  const compatible = ch.normalize("NFKC");
  const digits = /^[^\p{L}\p{N}]*([0-9]+)[^\p{L}\p{N}]*$/u.exec(compatible);
  if (digits) return { value: Number(digits[1]), source: "nfkc" };
  const roman = romanValue(compatible);
  if (roman !== null) return { value: roman, source: "roman" };
  const anchor = ANCHORS.get(cp);
  return anchor === undefined ? null : { value: anchor, source: "anchor" };
}
const ACCOUNT_DIGITS = 9;
/** Every numeral the engine or the charts value, read between two letters, against that value. */
function numeralMisreads(redact: (raw: string) => string): {
  misreads: string[];
  counts: Record<ValueSource, number>;
} {
  const counts: Record<ValueSource, number> = { decimal: 0, nfkc: 0, roman: 0, anchor: 0 };
  const misreads: string[] = [];
  for (let cp = 0; cp <= MAX_CODE_POINT; cp += 1) {
    if (isSurrogate(cp)) continue;
    const ch = String.fromCodePoint(cp);
    if (!/^\p{N}$/u.test(ch) || /^[0-9]$/.test(ch)) continue;
    const known = numeralOf(cp);
    if (!known) continue;
    counts[known.source] += 1;
    const digits = String(known.value);
    const want = digits.length >= ACCOUNT_DIGITS ? "a[STK]b" : `a${digits}b`;
    const got = redact(`a${ch}b`);
    if (got !== want)
      misreads.push(
        `numeral misread: U+${cp.toString(16).toUpperCase().padStart(4, "0")} ${ch} want ${want} got ${got}`,
      );
  }
  return { misreads, counts };
}

describe("AC-2 gaps at every slot, numeral values from the engine", () => {
  it("reads every sign of the list at both slots of a phone and of an account, and leaves controls as written", () => {
    const leaks = gapLeaks(redactCell, GAPS);
    console.info(
      `[E2] ${GAPS.length} dấu × 2 khe × 2 loại số = ${GAPS.length * 4} ca, ${GAPS.length * 2} đối chứng`,
    );
    expect(leaks.slice(0, 10), `${leaks.length} leak(s)`).toEqual([]);
  });
  it("holds the rule's gap to the test's list of signs", () =>
    expect(gapsNotInRule(NUMBER_GAP, GAPS)).toEqual([]));
  it("holds the rule's gap to every General Category but the letters", () =>
    expect(gapCategoryMismatch(NUMBER_GAP)).toEqual([]));
  it("reads every numeral the engine values as that value", () => {
    const { misreads, counts } = numeralMisreads(redactCell);
    console.info(
      `[E2] chữ số lạ: ${counts.decimal} thập phân, ${counts.nfkc} NFKC, ${counts.roman} La Mã, ${counts.anchor} bảng neo`,
    );
    expect(misreads.slice(0, 10), `${misreads.length} misread(s)`).toEqual([]);
    expect(counts.decimal + counts.nfkc + counts.roman + counts.anchor).toBeGreaterThan(900);
  });
});

describe("AC-2 break trials", () => {
  it("names the sign and the slot a narrowed gap misses", () =>
    expect(gapLeaks((s) => redactCell(s.replaceAll("/", "x")), GAPS)).toContain(
      'gap not read: "/" at slot 1 of phone',
    ));
  it("names a sign of the list the rule's gap no longer takes", () =>
    expect(gapsNotInRule("[^\\p{L}0-9/]", GAPS)).toEqual(['gap not in the rule: "/"']));
  it("names a category the gap lost", () =>
    expect(gapCategoryMismatch("[^\\p{L}0-9\\p{Pd}]")).toEqual(["gap category differs: Pd"]));
  it("names a category the gap gained", () =>
    expect(gapCategoryMismatch("[^\\p{Lu}\\p{Ll}\\p{Lt}\\p{Lm}0-9]")).toEqual([
      "gap category differs: Lo",
    ]));
  it("names the numeral a skewed table reads wrong", () =>
    expect(numeralMisreads((s) => redactCell(s.replace("❶", "2"))).misreads[0]).toMatch(
      /^numeral misread: U\+2776 ❶/,
    ));
});

describe("AC-3 break trials", () => {
  it("names a fixture's column name a rule that masks one more word sends changed", async () => {
    const { sent } = await sentHeadersOfFixtures();
    const broken = sent.map((p) => ({
      ...p,
      sent: headerToSend(p.typed).replace("Note", "[Tên]"),
    }));
    expect(headerChanges(broken, DECLARED_PERSON_HEADERS)).toContain(
      "masked a header word: evals/nap-tep-ai/d-08.csv «Ghi chú / Note» → «Ghi chú / [Tên]»",
    );
  }, 60_000);
  it("names «chú Nam» when the exception of the column name also runs in a cell", () => {
    const differs = copyDifferences(
      beforeCopy().cases,
      (s) => redactText(s, { plainAfterHonorific: () => true }),
      headerToSend,
    );
    expect(differs.filter((d) => d.startsWith("cell differs: «chú Nam» "))).toEqual([
      "cell differs: «chú Nam» chú [Tên] → chú Nam",
    ]);
  });
});

const leakCheck = readFileSync(join(ROOT, "tests", "nap-tep-ai-ro-ri.test.ts"), "utf8");
describe("AC-5 where the words sent as typed come from", () => {
  it("the reader of the leak check builds its field words without the rule's list", () =>
    expect(leakReaderReadsRule(leakCheck)).toEqual([]));
});

describe("AC-5 break trials", () => {
  it("names a word with no source added to the number fields", () =>
    expect(wordsWithoutSource("NUMBER_FIELD_WORDS", [...NUMBER_FIELD_WORDS, "Hoa"])).toEqual([
      "word without a source: Hoa",
    ]));
  it("opens a reason for its own list only", () =>
    expect(wordsWithoutSource("HEADER_PHRASES", ["dt"])).toEqual(["word without a source: dt"]));
  it("names the rule's list when the leak reader imports it again", () =>
    expect(
      leakReaderReadsRule(
        `import { NUMBER_FIELD_WORDS, WORD_GROUPS } from "@/modules/imports/known-words";\n${leakCheck}`,
      ),
    ).toEqual(["leak reader reads the rule: NUMBER_FIELD_WORDS"]));
});

// AC-6 and AC-8 read YAML with the repository's own loader (tools/repo_ontology.py), written here rather than taken from
// tests/support so that the files E6 and E8 watch hold the whole measure.
const LOAD_YAML = [
  "import json, sys",
  "sys.path.insert(0, 'tools')",
  "from pathlib import Path",
  "from repo_ontology import load_yaml_file",
  "print(json.dumps(load_yaml_file(Path(sys.argv[1])), default=str))",
].join("\n");
const yamlOf = (path: string): unknown =>
  JSON.parse(execFileSync("python3", ["-c", LOAD_YAML, path], { cwd: ROOT, encoding: "utf8" }));

interface OntologyRule {
  id?: string;
  description?: string;
  implemented_in?: string;
  functions?: string[];
}
/** The two send rules of row NT-E, and the files their functions must live in, written here from the contract. */
const SEND_RULES: Record<string, readonly string[]> = {
  "ai-send-allow-list": ["src/modules/imports/redact.ts", "src/modules/imports/send-rule.ts"],
  "named-number-column-measure": ["src/modules/imports/guess.ts"],
};
const declares = (text: string, name: string) =>
  new RegExp(`\\b(?:function|const)\\s+${name}\\b`).test(text);
/** What the entity's rules miss of the two send rules: a rule, its file, a function it names, its set of files. */
function ruleProblems(entity: { rules?: OntologyRule[] }, root: string): string[] {
  const out: string[] = [];
  for (const [id, files] of Object.entries(SEND_RULES)) {
    const rule = (entity.rules ?? []).find((r) => r.id === id);
    if (!rule) {
      out.push(`rule missing: ${id}`);
      continue;
    }
    if (!rule.description?.trim()) out.push(`description missing: ${id}`);
    const at = rule.implemented_in ?? "";
    if (!existsSync(join(root, at)) || !at) out.push(`implemented_in not found: ${id} ${at}`);
    if (!files.includes(at)) out.push(`implemented_in not a file of the rule: ${id} ${at}`);
    const named = (rule.functions ?? []).map((f) => f.split("#") as [string, string?]);
    for (const [file, name] of named) {
      const path = join(root, file);
      if (!name || !existsSync(path) || !declares(readFileSync(path, "utf8"), name))
        out.push(`function not declared: ${id} ${file}#${name ?? ""}`);
    }
    const inRule = [...new Set(named.map(([file]) => file))].sort();
    if (inRule.join("|") !== [...files].sort().join("|")) out.push(`files differ: ${id}`);
  }
  return out;
}

describe("AC-6 the send rules in ImportRun.yaml", () => {
  const importRun = () => yamlOf("ontology/entities/ImportRun.yaml") as { rules?: OntologyRule[] };
  it("writes both rules, each in the files and functions that do it", () =>
    expect(ruleProblems(importRun(), ROOT)).toEqual([]));
});

describe("AC-6 break trials", () => {
  const importRun = yamlOf("ontology/entities/ImportRun.yaml") as { rules: OntologyRule[] };
  it("names a file implemented_in points to that does not exist", () => {
    const rules = importRun.rules.map((r) =>
      r.id === "ai-send-allow-list"
        ? { ...r, implemented_in: "src/modules/imports/nowhere.ts" }
        : r,
    );
    expect(ruleProblems({ rules }, ROOT)).toEqual([
      "implemented_in not found: ai-send-allow-list src/modules/imports/nowhere.ts",
      "implemented_in not a file of the rule: ai-send-allow-list src/modules/imports/nowhere.ts",
    ]);
  });
  it("names the rule that is gone", () =>
    expect(
      ruleProblems(
        { rules: importRun.rules.filter((r) => r.id !== "named-number-column-measure") },
        ROOT,
      ),
    ).toEqual(["rule missing: named-number-column-measure"]));
  it("names a function the file does not declare", () => {
    const rules = importRun.rules.map((r) =>
      r.id === "named-number-column-measure"
        ? { ...r, functions: [...(r.functions ?? []), "src/modules/imports/guess.ts#nowhere"] }
        : r,
    );
    expect(ruleProblems({ rules }, ROOT)).toEqual([
      "function not declared: named-number-column-measure src/modules/imports/guess.ts#nowhere",
    ]);
  });
});

// AC-8. The files that decide who may ask the column guess, built by reading the code from the route of the call, never
// listed by hand, and each held to a glob of E8's paths.
const IMPORT_FROM =
  /(?:^|[\s;])(?:import|export)\s+(?:type\s+)?(?:[^;'"]*?\sfrom\s+)?["']([^"']+)["']/g;
const SOURCE_ENDINGS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
/** The file of the repository an import names, inside src/, or null for a package. */
function resolveImport(root: string, from: string, spec: string): string | null {
  const base = spec.startsWith("@/")
    ? join("src", spec.slice(2))
    : spec.startsWith(".")
      ? join(dirname(from), spec)
      : null;
  if (!base) return null;
  for (const ending of SOURCE_ENDINGS) {
    const file = `${base}${ending}`;
    if (file.startsWith("src/") && /\.tsx?$/.test(file) && existsSync(join(root, file)))
      return file;
  }
  return null;
}
/** Every file of src/ the given files reach through their static imports and re-exports, the given ones included. */
function importClosure(root: string, starts: readonly string[]): string[] {
  const seen = new Set<string>();
  const todo = [...starts];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    for (const [, spec] of readFileSync(join(root, file), "utf8").matchAll(IMPORT_FROM)) {
      const next = resolveImport(root, file, spec!);
      if (next && !seen.has(next)) todo.push(next);
    }
  }
  return [...seen].sort();
}

const CALL_STARTS = [
  "src/app/api/v1/imports/suggest/route.ts",
  "src/modules/imports/imports-http.ts",
];
/** The permission table of the API (AC-8): the doors of src/ these two files import are starts too, read from them. */
const TABLE_FILES = ["tests/db/bang-quyen-api.db.test.ts", "tests/db/bang-quyen-world.ts"];
/** The files of src/ the permission table imports, as its own imports say. */
const tableStarts = (root: string): string[] =>
  TABLE_FILES.flatMap((from) =>
    [...readFileSync(join(root, from), "utf8").matchAll(IMPORT_FROM)].flatMap(
      ([, spec]) => resolveImport(root, from, spec!) ?? [],
    ),
  );
const ACCESS_MARKERS = [
  "withCompany(",
  "openDoor(",
  "actionDoor(",
  "guarded(",
  "app.allowed",
  "ACTIONS",
];
const SQL_TABLE = /\b(?:from|join|into|update|table)\s+(?:public\.)?([a-z_][a-z0-9_]*)/gi;
const APP_CALL = /\bapp\.([a-z_][a-z0-9_]*)\s*\(/g;
interface PermissionFile {
  group: string;
  file: string;
}
/** The files that decide the permission of the call to the column guess, by group. */
function permissionFiles(root: string): PermissionFile[] {
  const closure = importClosure(root, [...CALL_STARTS, ...tableStarts(root)]);
  const texts = new Map(closure.map((f) => [f, readFileSync(join(root, f), "utf8")]));
  const out: PermissionFile[] = [];
  for (const file of closure) {
    if (file.startsWith("src/modules/identity/")) out.push({ group: "identity door", file });
    else if (
      !file.startsWith("src/modules/imports/") &&
      ACCESS_MARKERS.some((m) => texts.get(file)!.includes(m))
    )
      out.push({ group: "other module door", file });
  }
  out.push(
    { group: "actions", file: "ontology/actions.yaml" },
    { group: "roles", file: "ontology/roles.yaml" },
  );
  const all = [...texts.values()].join("\n");
  const tables = new Set([...all.matchAll(SQL_TABLE)].map((m) => m[1]!.toLowerCase()));
  const calls = new Set([...all.matchAll(APP_CALL)].map((m) => m[1]!));
  const migrations = readdirSync(join(root, "db", "migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const name of migrations) {
    const sql = readFileSync(join(root, "db", "migrations", name), "utf8").toLowerCase();
    const policyOn = [
      ...sql.matchAll(/create\s+policy\s+\S+\s+on\s+(?:public\.)?([a-z_][a-z0-9_]*)/g),
    ];
    const functions = [
      ...sql.matchAll(/create\s+(?:or\s+replace\s+)?function\s+app\.([a-z_][a-z0-9_]*)/g),
    ];
    if (policyOn.some((m) => tables.has(m[1]!)) || functions.some((m) => calls.has(m[1]!)))
      out.push({ group: "row rules", file: `db/migrations/${name}` });
  }
  return out;
}

/** The paths of an eval of this row's evals.yaml. */
function pathsOf(evalsPath: string, id: string): string[] {
  const { evals } = yamlOf(evalsPath) as { evals: { id: string; paths?: string[] }[] };
  return evals.find((e) => e.id === id)?.paths ?? [];
}
/** Each permission file no glob of the paths holds. */
const outside = (files: readonly PermissionFile[], globs: readonly string[]) =>
  files
    .filter(({ file }) => !globs.some((g) => matchesGlob(file, g)))
    .map(({ file }) => `permission file outside paths: ${file}`);

/** The doors of other modules the list holds today, by module, pinned: a module whose doors shrink fails here. */
const MODULE_DOOR_FLOORS: Record<string, number> = {
  "src/generated/ontology.ts": 1,
  "src/modules/company-config/": 3,
  "src/modules/contacts/": 4,
  "src/modules/listings/": 9,
  "src/modules/sharing/": 3,
};
/** The least each group of the list holds today, pinned: a builder that stops finding them fails here. */
const GROUP_FLOORS: [string, number, (f: PermissionFile) => boolean][] = [
  ["identity door", 26, (f) => f.group === "identity door"],
  ["actions", 1, (f) => f.file === "ontology/actions.yaml"],
  ["roles", 1, (f) => f.file === "ontology/roles.yaml"],
  ["row rules", 32, (f) => f.group === "row rules"],
  [
    "row rules of import_runs",
    1,
    (f) =>
      f.group === "row rules" &&
      /create\s+policy\s+\S+\s+on\s+(?:public\.)?import_runs\b/i.test(
        readFileSync(join(ROOT, f.file), "utf8"),
      ),
  ],
  ...Object.entries(MODULE_DOOR_FLOORS).map(
    ([at, least]): [string, number, (f: PermissionFile) => boolean] => [
      `other module door ${at}`,
      least,
      (f) => f.group === "other module door" && f.file.startsWith(at),
    ],
  ),
];
const groupsTooSmall = (files: readonly PermissionFile[]) =>
  GROUP_FLOORS.filter(([, least, isOf]) => files.filter(isOf).length < least).map(
    ([group]) => `group too small: ${group}`,
  );

const EVALS = "_acceptance/nap-tep-ai-siet-bai-canh/evals.yaml";
describe("AC-8 permission files", () => {
  const files = permissionFiles(ROOT);
  it("builds the permission files of the call from the code, each group at least as large as today", () => {
    console.info(
      `[E8] ${files.length} tệp quyền:\n${files.map((f) => `  ${f.group}: ${f.file}`).join("\n")}`,
    );
    expect(groupsTooSmall(files)).toEqual([]);
  });
  it("holds every permission file to a glob of E8's paths", () =>
    expect(outside(files, pathsOf(EVALS, "E8"))).toEqual([]));
});

describe("AC-8 break trials", () => {
  const files = permissionFiles(ROOT);
  it("names the migration a glob taken out of the paths leaves outside", () =>
    expect(
      outside(
        files,
        pathsOf(EVALS, "E8").filter((g) => g !== "db/migrations/**"),
      ),
    ).toContain("permission file outside paths: db/migrations/015_nhap_excel.sql"));
  it("names the sharing doors a paths without the sharing module leaves outside", () =>
    expect(
      outside(
        files,
        pathsOf(EVALS, "E8").filter((g) => g !== "src/modules/sharing/**"),
      ),
    ).toEqual([
      "permission file outside paths: src/modules/sharing/create-share-link.ts",
      "permission file outside paths: src/modules/sharing/list-share-links.ts",
      "permission file outside paths: src/modules/sharing/server.ts",
    ]));
  it("names the module whose doors the builder no longer finds", () =>
    expect(
      groupsTooSmall(files.filter((f) => !f.file.startsWith("src/modules/sharing/list-"))),
    ).toEqual(["group too small: other module door src/modules/sharing/"]));
  it("names a group the builder no longer finds", () =>
    expect(groupsTooSmall(files.filter((f) => f.group !== "identity door"))).toEqual([
      "group too small: identity door",
    ]));
});
