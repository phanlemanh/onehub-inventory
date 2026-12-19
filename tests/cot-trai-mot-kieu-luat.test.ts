// Row BH-3 (cot-trai-mot-kieu), E7: the design rules the row changes say what the left column now is, and the capitals
// by style stay the left column's alone. Each check returns what is wrong in words; each runs on the repository (no
// words) and on a broken copy of the text it reads (its pinned words).
//   (a) design/ia.md C-2 names the left column the screen's main division and keeps «a screen of one page has no
//       column»; C-3 names the one look. Breaks: «ia.md C-2 does not name the left column the main division».
//   (b) design/decisions.yaml widens second-column-only-places and holds left-column-one-look, pointing at row BH-3 of
//       the roadmap, waiting on the decision sheet or carrying the answer the sheet wrote. Breaks: «decisions.yaml has no
//       left-column-one-look pointing at row BH-3, waiting on the sheet or answered there».
//   (c) design/language.md «Viết hoa» names the one exception. Breaks: «language.md has no exception for left-column
//       heads».
//   (d) the class `uppercase` (or text-transform: uppercase) appears in src/ only at the left column's group head, and
//       at the places that predate the row, named below as a debt that may only shrink. Breaks: «uppercase outside the
//       left column: <tệp>», «uppercase debt <tệp> is gone: take it off the list».
//   (e) no source file turns shadcn/no-restyle off for the left column. Breaks: «no-restyle disabled at <tệp>».
// The sheet's own words for «nobody confirmed it» and for an answer, from the repository's copy of the tool (one rule,
// one place). The tool ships no types, so the module is read by path.
const WAITING = "../tools/design-assembly/waiting.mjs";
const { STAMP, UNCONFIRMED } = (await import(WAITING)) as { STAMP: RegExp; UNCONFIRMED: RegExp };
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(f, "utf8");

/** The one place capitals by style belong: the left column's group head (design/language.md, «Viết hoa»). */
const HEAD = "src/components/templates/app-shell/second-column.tsx";
/**
 * Places in capitals by style that predate row BH-3, outside its zone: a named debt, not an allowance. A new place is
 * red; a listed place that lost its capitals is red too, so the list only shrinks.
 */
const DEBT = [
  "src/app/(app)/proto/[slug]/record-showcase.tsx",
  "src/modules/listings/ui/listing-record-full.tsx",
  "src/modules/listings/ui/record-parts/history.tsx",
];

const CAPS = /(^|[\s"'`])uppercase([\s"'`]|$)|text-transform:\s*uppercase/m;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory())
      return path === "src/components/ui" || path === "src/components/reui" ? [] : sources(path);
    return /\.(tsx?|css)$/.test(name) ? [path] : [];
  });
}

export function checkIa(ia: string): string[] {
  const row = (code: string) => ia.split("\n").find((l) => l.startsWith(`| ${code} |`)) ?? "";
  const c2 = row("C-2");
  const c3 = row("C-3");
  const errors: string[] = [];
  if (!c2.includes("cách chia chính của màn"))
    errors.push("ia.md C-2 does not name the left column the main division");
  if (!/một trang.*không có cột/.test(c2))
    errors.push("ia.md C-2 lost «a screen of one page has no column»");
  for (const word of ["in hoa", "biểu tượng", "chấm", "một lề", "số"])
    if (!c3.includes(word)) errors.push(`ia.md C-3 does not say «${word}»`);
  return errors;
}

export function checkDecisions(yaml: string): string[] {
  const entry = (id: string) => {
    const at = yaml.indexOf(`  - id: ${id}\n`);
    if (at < 0) return "";
    const next = yaml.indexOf("\n  - id: ", at + 1);
    return yaml.slice(at, next < 0 ? undefined : next);
  };
  const errors: string[] = [];
  if (!entry("second-column-only-places").includes("main division"))
    errors.push("decisions.yaml does not widen second-column-only-places");
  // The owner's words reach the ledger only through the decision sheet (design-assembly `decision-sheet`): the row points
  // at row BH-3 of the roadmap, where his words of 2026-12-16 stand, and either waits on the sheet (G-1912-8) or carries
  // the answer the sheet wrote. Both states last: the owner's answer at the evidence gate keeps this check green.
  const look = entry("left-column-one-look");
  const note = (/\n {4}note: "?(.*?)"?$/m.exec(look)?.[1] ?? "").trim();
  const NO_ROW =
    "decisions.yaml has no left-column-one-look pointing at row BH-3, waiting on the sheet or answered there";
  if (!look.includes("2026-12-16") || !look.includes("row BH-3 of docs/plan/lo-trinh.json")) {
    errors.push(NO_ROW);
    return errors;
  }
  // Waiting: the clause that says nobody confirmed it, naming the sheet. Answered: no such clause, and the sheet's stamp,
  // read by its verb as the repository's tools read it (root-colour.mjs skips «refused»). A refusal means the look the
  // code holds is one the owner turned down: red until the code follows his words.
  const stamp = STAMP.exec(note);
  if (UNCONFIRMED.test(note)) {
    if (!note.includes("decision sheet")) errors.push(NO_ROW);
  } else if (stamp?.[1] === "refused") {
    errors.push(
      "the owner refused left-column-one-look on the decision sheet: the left column must follow his words",
    );
  } else if (!stamp) {
    errors.push(NO_ROW);
  }
  return errors;
}

export function checkLanguage(language: string): string[] {
  const row = language.split("\n").find((l) => l.startsWith("| Viết hoa")) ?? "";
  return /Ngoại lệ.*cột trái/.test(row)
    ? []
    : ["language.md has no exception for left-column heads"];
}

export function checkCaps(files: Record<string, string>): string[] {
  const errors: string[] = [];
  const found = Object.entries(files)
    .filter(([, text]) => CAPS.test(text))
    .map(([f]) => f);
  for (const f of found)
    if (f !== HEAD && !DEBT.includes(f)) errors.push(`uppercase outside the left column: ${f}`);
  for (const f of DEBT)
    if (!found.includes(f)) errors.push(`uppercase debt ${f} is gone: take it off the list`);
  if (!found.includes(HEAD)) errors.push(`left column heads are not in capitals: ${HEAD}`);
  return errors;
}

export function checkNoRestyle(files: Record<string, string>): string[] {
  return Object.entries(files)
    .filter(
      ([f, text]) => f.includes("app-shell") && /eslint-disable[^\n]*shadcn\/no-restyle/.test(text),
    )
    .map(([f]) => `no-restyle disabled at ${f}`);
}

describe("E7 — the design rules of the left column", () => {
  const files = Object.fromEntries(sources("src").map((f) => [f, read(f)]));

  it("(a) ia.md C-2 and C-3", () => {
    expect(checkIa(read("design/ia.md"))).toEqual([]);
    expect(checkIa(read("design/ia.md").replace("cách chia chính của màn", "nơi"))).toContain(
      "ia.md C-2 does not name the left column the main division",
    );
  });

  it("(b) decisions.yaml", () => {
    expect(checkDecisions(read("design/decisions.yaml"))).toEqual([]);
    // The cases below build their own ledger, so they keep their meaning when the owner's answer rewrites the real note.
    // The answered notes take the shape the sheet writes (design-assembly answeredNote: the waiting clause taken out,
    // «; <verb> by <who> on <day>[: <words>]» put last).
    const told =
      "the trial is the owner's choice of 2026-12-16, recorded on row BH-3 of docs/plan/lo-trinh.json, and the scope gate signed it";
    const ledger = (note: string) =>
      [
        "decisions:",
        "  - id: second-column-only-places",
        '    source: "IA-3, widened by row BH-3: the left column is the main division"',
        "  - id: left-column-one-look",
        "    layer: brand",
        `    note: "${note}"`,
        "  - id: another-row",
        '    note: "confirmed by [Tên] on 2026-12-01"',
      ].join("\n");
    const NO_ROW =
      "decisions.yaml has no left-column-one-look pointing at row BH-3, waiting on the sheet or answered there";
    const waiting = `${told}. A person has not confirmed it on the decision sheet: the owner answers it at the evidence gate`;
    expect(checkDecisions(ledger(waiting))).toEqual([]);
    expect(checkDecisions(ledger(`${told}; confirmed by [Tên] on 2026-12-20`))).toEqual([]);
    expect(
      checkDecisions(ledger(`${told}; answered by [Tên] on 2026-12-20: Chốt như bản thử`)),
    ).toEqual([]);
    // Red: refused on the sheet, written by hand with no stamp, waiting without naming the sheet, no pointer at BH-3.
    expect(checkDecisions(ledger(`${told}; refused by [Tên] on 2026-12-20: không`))).toEqual([
      "the owner refused left-column-one-look on the decision sheet: the left column must follow his words",
    ]);
    expect(checkDecisions(ledger(`${told}. The owner agreed`))).toEqual([NO_ROW]);
    expect(checkDecisions(ledger(`${told}. A person has not confirmed it`))).toEqual([NO_ROW]);
    expect(
      checkDecisions(ledger(waiting.replace("row BH-3 of docs/plan/lo-trinh.json", "the roadmap"))),
    ).toEqual([NO_ROW]);
    // Another row's stamp is not this row's answer.
    expect(checkDecisions(ledger(`${told}. The owner agreed`).replace("another-row", "x"))).toEqual(
      [NO_ROW],
    );
  });

  it("(c) language.md «Viết hoa»", () => {
    expect(checkLanguage(read("design/language.md"))).toEqual([]);
    expect(checkLanguage(read("design/language.md").replace(/Ngoại lệ duy nhất[^|]*/, ""))).toEqual(
      ["language.md has no exception for left-column heads"],
    );
  });

  it("(d) capitals by style only at the left column's heads, and the named debt", () => {
    const where = Object.keys(files).filter((f) => CAPS.test(files[f]!));
    console.log(`uppercase in src/: ${where.join(", ")}`);
    expect(checkCaps(files)).toEqual([]);
    const grid = "src/components/candidate/data-region.tsx";
    expect(
      checkCaps({ ...files, [grid]: `${files[grid]}\n<span className="uppercase" />` }),
    ).toContain(`uppercase outside the left column: ${grid}`);
    const shrunk = { ...files, [DEBT[0]!]: files[DEBT[0]!]!.replaceAll("uppercase", "") };
    expect(checkCaps(shrunk)).toContain(`uppercase debt ${DEBT[0]} is gone: take it off the list`);
  });

  it("(e) shadcn/no-restyle is not turned off for the left column", () => {
    expect(checkNoRestyle(files)).toEqual([]);
    expect(
      checkNoRestyle({
        ...files,
        [HEAD]: `// eslint-disable-next-line shadcn/no-restyle\n${files[HEAD]}`,
      }),
    ).toEqual([`no-restyle disabled at ${HEAD}`]);
  });
});
