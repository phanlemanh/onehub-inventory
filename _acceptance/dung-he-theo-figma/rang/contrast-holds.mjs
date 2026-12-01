// AC-6: with figma-contrast-holds kept, the spots held for contrast equal main at 5f7fc488, and each
// has exactly one row of design/decisions.yaml naming the Figma value and its ratio.
import { build } from "./matrix.mjs";
import { answers, headColors, readText, rootOf, say, fail } from "./lib.mjs";

const root = rootOf();
const m = await build(root);
if (!m) fail("contrast-holds: no .fig here", 3);
const sheet = answers(root);
if (sheet["figma-contrast-holds"]?.answer !== "keep") fail("contrast-holds: figma-contrast-holds is not kept; nothing to hold", 2);
const { colors: head } = await headColors(root);
const ledger = readText(root, "design/decisions.yaml");
const ROW = { "primary:dark": "figma-hold-primary-dark", "ring:light": "figma-hold-ring-light", "destructive:dark": "figma-hold-destructive-dark" };
const bad = [];
const named = [];
for (const key of m.holds) {
  const [role, mode] = key.split(":");
  if (role === "destructive" && sheet["figma-status-tones"]?.answer !== "keep") continue;
  const label = `${mode} ${role}`;
  named.push(label);
  if (head[role][mode] !== m.main[role][mode]) bad.push(`contrast-holds: ${label} is ${head[role][mode]}, not ${m.main[role][mode]} of 5f7fc488`);
  const id = ROW[key];
  const rows = id ? ledger.split(/\n(?= {2}- id: )/).filter((b) => b.startsWith(`  - id: ${id}\n`)) : [];
  const pair = m.pairs.find((p) => p.fg === role && p.mode === mode && p.ratio < p.min);
  if (rows.length !== 1) bad.push(`contrast-holds: ${label} has ${rows.length === 0 ? "no" : rows.length} ledger row${rows.length === 0 ? "" : "s"}`);
  else if (!rows[0].includes(pair.figma) || !rows[0].includes(`${pair.ratio.toFixed(2)}:1`))
    bad.push(`contrast-holds: the ledger row of ${label} does not name ${pair.figma} and ${pair.ratio.toFixed(2)}:1`);
}
if (bad.length) fail(bad);
say(`contrast-holds: ${named.join(", ")} equal 5f7fc488, each with one ledger row naming the Figma value and its ratio`);
