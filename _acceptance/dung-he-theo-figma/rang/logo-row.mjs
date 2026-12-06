// AC-8: logo-logo kept → one logo row pins the two files at their present hash, and the gate holds
// the logo-pins check; otherwise no logo row.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { answers, readText, rootOf, say, fail } from "./lib.mjs";

const root = rootOf();
const answer = answers(root)["logo-logo"]?.answer ?? null;
const folder = path.join(root, "design/sources");
const logos = existsSync(folder)
  ? readdirSync(folder).filter((n) => n.endsWith(".json")).map((n) => JSON.parse(readFileSync(path.join(folder, n), "utf8"))).filter((s) => s.kind === "logo")
  : [];
if (answer !== "keep") {
  if (logos.length) fail(`logo-row: logo-logo is ${answer ?? "waiting"} but a logo row is there`);
  say("logo-row: no logo row, as answered");
  process.exit(0);
}
if (logos.length !== 1) fail(`logo-row: logo-logo is kept but there ${logos.length === 0 ? "is no logo row" : `are ${logos.length} logo rows`}`);
const files = logos[0].pin?.files ?? [];
const want = ["public/brand/logo-mark.svg", "public/brand/logo-horizontal.svg"];
const bad = [];
for (const f of want) {
  const e = files.find((x) => x.file === f);
  if (!e) { bad.push(`logo-row: ${f} is not pinned`); continue; }
  const sha = createHash("sha256").update(readFileSync(path.join(root, f))).digest("hex");
  if (sha !== e.sha256) bad.push(`logo-row: ${f} differs from its pin`);
}
const theme = JSON.parse(readText(root, "design/theme.json"));
const held = Object.values(theme.checks ?? {}).flat().some((c) => c.kind === "logo-pins");
if (!held) bad.push("logo-row: the gate does not hold logo-pins");
if (bad.length) fail(bad);
say("logo-row: two files pinned, the gate holds logo-pins");
