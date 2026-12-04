// Two-way pairs: each case copies the repository (the files git sees) to a temporary folder, runs
// its measurement there and wants it green, breaks exactly one real thing, runs it again and wants
// it red with a pinned message. A case that stays green on the broken copy fails the pair.
// Usage: node two-way.mjs [--root DIR] [--only CASE[,CASE]]
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { rootOf } from "./lib.mjs";

const root = rootOf();
const RANG = "_acceptance/dung-he-theo-figma/rang";
const at = process.argv.indexOf("--only");
const only = at > -1 ? process.argv[at + 1].split(",") : null;

const edit = (dir, file, from, to) => {
  const full = path.join(dir, file);
  const text = readFileSync(full, "utf8");
  if (!text.includes(from)) throw new Error(`${file} has no ${JSON.stringify(from)} to change`);
  writeFileSync(full, text.replace(from, to));
};
const tokens = (dir) => execFileSync("node", ["tools/design-assembly/tokens.mjs", "--write"], { cwd: dir, stdio: "pipe" });
const measure = (script) => (dir) => run(dir, "node", [`${RANG}/${script}`, "--root", dir]);
const gate = (dir) => run(dir, "node", ["tools/design-assembly/check.mjs"]);

const CASES = {
  "screen-sizes": {
    run: measure("screen-sizes.mjs"),
    break: (d) => edit(d, "design/screen-sizes.json", "414", "400"),
    want: "screen-sizes: width 400 is not a playwright project",
  },
  "every-difference-asked": {
    run: measure("every-difference-asked.mjs"),
    break: (d) => unlinkSync(path.join(d, "design/waiting/figma-chart-colors.json")),
    want: "every-difference-asked: chart-1 differs and has no question",
  },
  "tokens-follow-answers": {
    run: measure("tokens-follow-answers.mjs"),
    break: (d) => {
      edit(d, "src/app/globals.css", "--border: var(--onehub-neutral-200);", "--border: var(--color-neutral-200);");
      tokens(d);
    },
    want: "tokens-follow-answers: --border light is #e5e5e5 but figma-neutral-roles asks #d9dbdf",
  },
  "tokens-follow-answers-flipped": {
    run: measure("tokens-follow-answers.mjs"),
    break: (d) => edit(d, "design/waiting/figma-chart-colors.json", '"answer": "keep"', '"answer": "refuse"'),
    want: "tokens-follow-answers: figma-chart-colors answered refuse but --chart-2 light holds #823b00",
  },
  contrast: {
    run: gate,
    break: (d) => {
      edit(d, "src/styles/dark.css", "--primary: color-mix(in oklch, var(--onehub-blue) 60%, white);", "--primary: var(--onehub-blue);");
      tokens(d);
    },
    want: /--primary.*dark|dark.*--primary/,
  },
  "contrast-holds": {
    run: measure("contrast-holds.mjs"),
    break: (d) => {
      const file = path.join(d, "design/decisions.yaml");
      const text = readFileSync(file, "utf8");
      const kept = text.split(/\n(?= {2}- id: )/).filter((b) => !b.startsWith("  - id: figma-hold-ring-light\n"));
      writeFileSync(file, kept.join("\n"));
    },
    want: "contrast-holds: light ring has no ledger row",
  },
  "contrast-holds-2": {
    run: measure("contrast-holds.mjs"),
    break: (d) => {
      const file = path.join(d, "design/decisions.yaml");
      const text = readFileSync(file, "utf8");
      const kept = text.split(/\n(?= {2}- id: )/).filter((b) => !b.startsWith("  - id: figma-hold-popover-dark\n"));
      writeFileSync(file, kept.join("\n"));
    },
    want: "contrast-holds: dark popover has no ledger row",
  },
  "contrast-holds-2-value": {
    run: measure("contrast-holds.mjs"),
    break: (d) => edit(d, "design/decisions.yaml", "#292b30", "#2a2b30"),
    want: "contrast-holds: the ledger row of dark card does not name #292b30",
  },
  "contrast-holds-2-ratio": {
    run: measure("contrast-holds.mjs"),
    break: (d) => edit(d, "design/decisions.yaml", "reads 6.03:1", "reads 4.21:1"),
    want: "contrast-holds: the ledger row of dark secondary-foreground does not name 6.03:1",
  },
  "logo-row": {
    run: gate,
    break: (d) => {
      const file = path.join(d, "public/brand/logo-mark.svg");
      writeFileSync(file, `${readFileSync(file, "utf8")} `);
    },
    want: "public/brand/logo-mark.svg",
  },
};

function run(cwd, cmd, args) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", env: { ...process.env, RANG_GIT_ROOT: root } });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

function copy() {
  const dir = mkdtempSync(path.join(tmpdir(), "two-way-"));
  const files = execFileSync("git", ["-C", root, "ls-files", "-co", "--exclude-standard", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter((f) => f && existsSync(path.join(root, f)));
  const list = path.join(dir, ".files");
  writeFileSync(list, files.join("\n"));
  execFileSync("rsync", ["-a", `--files-from=${list}`, `${root}/`, `${dir}/`]);
  symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"));
  return dir;
}

let failed = 0;
for (const [name, c] of Object.entries(CASES)) {
  if (only && !only.some((o) => name === o || name.startsWith(`${o}-`))) continue;
  const dir = copy();
  try {
    const before = c.run(dir);
    if (before.code !== 0) {
      failed++;
      console.log(`two-way: ${name} is not green on the whole copy (exit ${before.code})\n${before.out}`);
      continue;
    }
    c.break(dir);
    const after = c.run(dir);
    const said = typeof c.want === "string" ? after.out.includes(c.want) : c.want.test(after.out);
    if (after.code === 0 || !said) {
      failed++;
      console.log(`two-way: ${name} broken copy gave exit ${after.code} without the pinned message\n${after.out}`);
      continue;
    }
    const line = after.out.split("\n").find((l) => (typeof c.want === "string" ? l.includes(c.want) : c.want.test(l)));
    console.log(`two-way: ${name} green on the whole copy, red on the broken one (exit ${after.code}): ${line.trim()}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
process.exit(failed ? 1 : 0);
