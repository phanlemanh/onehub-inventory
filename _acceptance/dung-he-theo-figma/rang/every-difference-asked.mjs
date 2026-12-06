// AC-2: every spot where the Figma file differs from main (colour roles, font weights, corner radius)
// has a question file on the sheet, or is named out of scope in the contract.
import { existsSync } from "node:fs";
import path from "node:path";
import { build } from "./matrix.mjs";
import { readText, rootOf, say, fail } from "./lib.mjs";

const root = rootOf();
const m = await build(root);
if (!m) fail("every-difference-asked: no .fig here", 3);
const asked = (id) => id && existsSync(path.join(root, "design/waiting", `${id}.json`));
const contract = readText(root, "_acceptance/dung-he-theo-figma/contract.md");
const outOfScope = contract.split("## Out of scope")[1]?.split("\n## ")[0] ?? "";

const differences = [];
for (const r of m.rows)
  if (r.figma && r.figma !== r.main) differences.push({ what: `${r.role} ${r.mode}`, role: r.role, mode: r.mode, question: r.question });
for (const k of ["normal", "semibold"])
  if (m.weights.figma[k] !== m.weights.main[k]) differences.push({ what: `font weight ${k}`, question: m.weights.question });
if (m.radius.figma !== m.radius.main) differences.push({ what: "corner radius", question: m.radius.question });
// The card's own 12px corner is named out of scope.
differences.push({ what: "card corner radius 12px", outOfScope: /12px/.test(outOfScope) });

const lost = differences.filter((d) => !(d.outOfScope || asked(d.question)));
// One line per role: "chart-1 differs and has no question (dark)".
const byRole = new Map();
for (const d of lost) {
  const [role, mode] = d.mode ? [d.role, d.mode] : [d.what, null];
  byRole.set(role, [...(byRole.get(role) ?? []), mode].filter(Boolean));
}
if (lost.length)
  fail([...byRole].map(([role, modes]) => `every-difference-asked: ${role} differs and has no question${modes.length ? ` (${modes.join(", ")})` : ""}`));
say(`every-difference-asked: ${differences.length} differences, each with one question or named out of scope`);
