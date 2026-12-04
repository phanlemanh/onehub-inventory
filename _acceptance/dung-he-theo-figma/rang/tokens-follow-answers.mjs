// AC-3: each role holds the value the answer of its question asks for, in light and dark; font
// weights and corner radius likewise; the type scale is unchanged when kept.
import { pathToFileURL } from "node:url";
import { build } from "./matrix.mjs";
import { headColors, readText, rootOf, say, fail } from "./lib.mjs";

export async function check(root) {
  const m = await build(root);
  if (!m) return { code: 3, lines: ["tokens-follow-answers: no .fig here"] };
  const { colors: head, tokens } = await headColors(root);
  const bad = [];
  const counts = {};
  const off = [];
  for (const r of m.rows) {
    const now = head[r.role]?.[r.mode] ?? null;
    const c = (counts[r.question] ??= { answer: r.answer, n: 0, figma: 0, main: 0, open: 0 });
    c.n++;
    if (r.target === r.figma && r.figma !== r.main) c.figma++;
    else c.main++;
    // A role the answer decides: Figma and main differ and Figma has a value.
    const decided = r.figma && r.figma !== r.main;
    if (decided) c.open++;
    if (now !== r.target) off.push({ ...r, now, decided });
  }
  // Every decided role of a question holds the other side: the answer and the stylesheet disagree as a
  // whole (the answer was flipped, or the stylesheet never followed it). Otherwise single roles drifted.
  for (const [q, c] of Object.entries(counts)) {
    const mine = off.filter((r) => r.question === q);
    const flipped = c.open > 0 && mine.filter((r) => r.decided).length === c.open;
    for (const r of mine)
      bad.push(
        flipped && r.decided
          ? `tokens-follow-answers: ${q} answered ${r.answer} but --${r.role} ${r.mode} holds ${r.now}`
          : `tokens-follow-answers: --${r.role} ${r.mode} is ${r.now} but ${q} asks ${r.target}`,
      );
  }
  const css = readText(root, "src/app/globals.css");
  const weight = (name) => Number(new RegExp(`--font-weight-${name}:\\s*(\\d+)`).exec(css)?.[1] ?? m.weights.main[name]);
  for (const k of ["normal", "semibold"])
    if (weight(k) !== m.weights.target[k])
      bad.push(`tokens-follow-answers: font weight ${k} is ${weight(k)} but ${m.weights.question} asks ${m.weights.target[k]}`);
  if (!/body\s*\{[^}]*font-normal/.test(css) && m.weights.answer === "keep")
    bad.push("tokens-follow-answers: body text does not take the normal weight");
  const px = (v) => (String(v).endsWith("rem") ? parseFloat(v) * 16 : parseFloat(v));
  const radius = px(tokens.radius.lg.$value);
  if (radius !== m.radius.target)
    bad.push(`tokens-follow-answers: corner radius is ${radius}px but ${m.radius.question} asks ${m.radius.target}px`);
  if (m.typeScale.answer === "keep" && JSON.stringify(tokens.text) !== JSON.stringify(m.typeScale.main))
    bad.push(`tokens-follow-answers: the type scale changed but ${m.typeScale.question} keeps it`);
  if (bad.length) return { code: 1, lines: bad };
  const lines = Object.entries(counts).map(
    ([q, c]) => `tokens-follow-answers: ${q} ${c.answer} — ${c.n} role-modes hold their target (${c.figma} figma, ${c.main} main)`,
  );
  lines.push(`tokens-follow-answers: font weights ${m.weights.target.normal}/${m.weights.target.semibold}, corner radius ${m.radius.target}px, type scale kept`);
  return { code: 0, lines };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { code, lines } = await check(rootOf());
  if (code) fail(lines, code);
  for (const l of lines) say(l);
}
