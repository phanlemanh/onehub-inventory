// VP10-4 khuon-tao-moi-va-luat-truong, E8 — AC-8 (decision:field-rules): design/behaviors.md has a section «Trường»
// with exactly the ten field rules T1–T10, in order, each naming one case «T<n> · <name>» that the browser checks of
// the round use as a test title. The rules' measures in pixels are those browser cases; this file holds the ledger.
//   Healthy: the real behaviors.md → no problem.
//   Break: a copy without T7 → «rule T7 missing from «Trường»».
// Each case is also a test title of tests/e2e/khuon-tao-moi.spec.ts or tests/e2e/sua-ca-ho-so.spec.ts (Task 6).
//   Break: a copy of the specs with T3's test renamed → «case «T3 · ô cao bằng nhau» is no test title in …».
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..");
const RULES = Array.from({ length: 10 }, (_, i) => `T${i + 1}`);

/** The rules of «Trường», each with the case it names: one list item `- **T<n> — …** … Ca đo: «T<n> · …»`. */
function fieldRules(text: string): { id: string; kase: string | null }[] | null {
  const start = text.search(/^## Trường$/m);
  if (start < 0) return null;
  const rest = text.slice(start).split("\n").slice(1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  const items: string[] = [];
  for (const line of end < 0 ? rest : rest.slice(0, end)) {
    if (line.startsWith("- ")) items.push(line);
    else if (line.startsWith("  ") && items.length > 0)
      items[items.length - 1] += ` ${line.trim()}`;
  }
  return items.flatMap((item) => {
    const id = /^- \*\*(T\d+)\b/.exec(item)?.[1];
    if (!id) return [];
    return [{ id, kase: /Ca đo: «(T\d+ · [^»]+)»/.exec(item)?.[1] ?? null }];
  });
}

/** What is wrong with the section «Trường» of a behaviors page. */
function fieldRuleProblems(text: string): string[] {
  const rules = fieldRules(text);
  if (rules === null) return ["no section «Trường»"];
  const out: string[] = [];
  const ids = rules.map((r) => r.id);
  for (const id of RULES) if (!ids.includes(id)) out.push(`rule ${id} missing from «Trường»`);
  for (const id of ids) if (!RULES.includes(id)) out.push(`rule ${id} is not one of T1–T10`);
  const known = ids.filter((id) => RULES.includes(id));
  const ordered = [...known].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  if (known.join() !== ordered.join() || new Set(known).size !== known.length)
    out.push("rules of «Trường» out of order");
  for (const { id, kase } of rules) {
    if (kase === null) out.push(`rule ${id} names no case`);
    else if (!kase.startsWith(`${id} · `))
      out.push(`rule ${id} names the case of another rule: ${kase}`);
  }
  const cases = rules.flatMap((r) => (r.kase ? [r.kase] : []));
  if (new Set(cases).size !== cases.length) out.push("two rules name the same case");
  return out;
}

const behaviors = readFileSync(resolve(ROOT, "design/behaviors.md"), "utf8");

/** The browser specs of the round, where each rule's case is a test (Task 6). */
const SPEC_FILES = ["tests/e2e/khuon-tao-moi.spec.ts", "tests/e2e/sua-ca-ho-so.spec.ts"];
const specs = SPEC_FILES.map((file) => readFileSync(resolve(ROOT, file), "utf8"));

/** The titles of the `test(…)` calls of a spec, written as one string literal. */
function testTitles(spec: string): string[] {
  return [...spec.matchAll(/\btest\(\s*(["'`])((?:(?!\1).)*)\1/g)].map((m) => m[2]!);
}

/** The cases of «Trường» that no spec of the round has as a test title. */
function casesWithoutTest(text: string, specTexts: readonly string[]): string[] {
  const titles = new Set(specTexts.flatMap(testTitles));
  return (fieldRules(text) ?? []).flatMap(({ kase }) =>
    kase !== null && !titles.has(kase)
      ? [`case «${kase}» is no test title in ${SPEC_FILES.join(" or ")}`]
      : [],
  );
}

describe("E8 · the ten field rules of «Trường»", () => {
  it("has exactly T1–T10 in order, each naming its own case", () => {
    expect(fieldRuleProblems(behaviors)).toEqual([]);
    const rules = fieldRules(behaviors) ?? [];
    expect(rules.map((r) => r.id)).toEqual(RULES);
    for (const { kase } of rules) expect(kase).toMatch(/^T\d+ · \S/);
  });

  it("the check fails on a copy without T7", () => {
    const copy = behaviors.replace(/^- \*\*T7\b[^\n]*\n(?: {2}[^\n]*\n)*/m, "");
    expect(copy).not.toBe(behaviors);
    expect(fieldRuleProblems(copy)).toEqual(["rule T7 missing from «Trường»"]);
  });

  it("every rule's case is a test title of the round's browser specs", () => {
    expect(casesWithoutTest(behaviors, specs)).toEqual([]);
  });

  it("the check fails on a copy of the specs where T3's test is renamed", () => {
    const copy = specs.map((s) => s.replaceAll('"T3 · ô cao bằng nhau"', '"T3 · ô cao"'));
    expect(copy).not.toEqual(specs);
    expect(casesWithoutTest(behaviors, copy)).toEqual([
      "case «T3 · ô cao bằng nhau» is no test title in tests/e2e/khuon-tao-moi.spec.ts or tests/e2e/sua-ca-ho-so.spec.ts",
    ]);
  });

  it("the check fails on a copy whose rule names another rule's case", () => {
    const copy = behaviors.replace("Ca đo: «T3 ·", "Ca đo: «T2 ·");
    expect(fieldRuleProblems(copy)).toContain(
      "rule T3 names the case of another rule: T2 · ô cao bằng nhau",
    );
  });
});
