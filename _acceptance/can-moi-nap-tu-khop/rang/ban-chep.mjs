// A copy of the tree outside the repository, for the measures that change a line of the product to see what happens. Only
// files git knows or would take are copied, so no .env of this machine is (decision 0056); of the records, this one. The
// copy is a repository of its own, so that a measure run inside it can make a copy in turn.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, "../../..");
export const RANG = "_acceptance/can-moi-nap-tu-khop/rang";
export const BREAKS = JSON.parse(readFileSync(join(HERE, "pha.json"), "utf8"));

export function copyTree(tree) {
  mkdirSync(tree, { recursive: true });
  const files = execFileSync("git", ["ls-files", "-coz", "--exclude-standard"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .split("\0")
    .filter(
      (f) =>
        f !== "" &&
        f !== "node_modules" &&
        (!f.startsWith("_acceptance/") || f.startsWith("_acceptance/can-moi-nap-tu-khop/")),
    );
  execFileSync("rsync", ["-a", "--from0", "--files-from=-", `${ROOT}/`, `${tree}/`], {
    input: files.join("\0"),
  });
  execFileSync("git", ["init", "-q"], { cwd: tree });
  // Every file, those .gitignore names too: a copy of this copy must have them, and it asks git which files there are.
  execFileSync("git", ["add", "-Af"], { cwd: tree });
  symlinkSync(join(ROOT, "node_modules"), join(tree, "node_modules"));
  return tree;
}

/** Puts one break in the tree and gives back what puts it right again; `also` names what must break with it. */
export function breakTree(tree, { file, from, to, also = [] }) {
  const mends = [{ file, from, to }, ...also].map((e) => breakFile(tree, e));
  return () => {
    for (const mend of mends.reverse()) mend();
  };
}

/** The text to break must be in the file exactly once. */
function breakFile(tree, { file, from, to }) {
  const path = join(tree, file);
  const sound = readFileSync(path, "utf8");
  if (sound.split(from).length !== 2) {
    console.error(`the text to break is not there once in ${file}: ${from}`);
    process.exit(2);
  }
  writeFileSync(path, sound.replace(from, () => to));
  return () => writeFileSync(path, sound);
}
