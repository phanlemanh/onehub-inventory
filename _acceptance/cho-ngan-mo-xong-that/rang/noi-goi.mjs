// E8 (AC-8): the files that call the shared waits at the base, read from git. Usage: node noi-goi.mjs <base>
// Prints "tep <path>" for every file that imports the waits (none may change), and "bai <spec>" for every spec whose
// tests must run. A helper file holds no tests, so the specs that use its functions calling openSheet or shown stand in.
import { execFileSync } from "node:child_process";

const [, , base] = process.argv;
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const filesWith = (pattern) =>
  git("grep", "-lwE", pattern, base, "--", "tests/e2e", "tests/e2e-db")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(base.length + 1));
const isSpec = (file) => file.endsWith(".spec.ts");

/** The exported functions of a helper whose body calls one of the waits. */
function waitingFunctions(file) {
  const parts = git("show", `${base}:${file}`).split(/^(?=export (?:async )?function )/mu);
  return parts
    .map((part) => ({ name: /^export (?:async )?function (\w+)/u.exec(part)?.[1], body: part.split(/^\}/mu)[0] }))
    .filter((f) => f.name && /\b(?:openSheet|shown)\(/u.test(f.body))
    .map((f) => f.name);
}

const direct = filesWith("e2e_templates/settle");
const indirect = direct
  .filter((file) => !isSpec(file))
  .flatMap((file) => {
    const names = waitingFunctions(file);
    if (names.length === 0) throw new Error(`tep tro giup khong co ham nao goi phep cho: ${file}`);
    const users = filesWith(names.join("|")).filter((user) => user !== file);
    const helpers = users.filter((user) => !isSpec(user));
    if (helpers.length > 0) throw new Error(`goi qua hai tang tro giup, ban chua do: ${helpers.join(", ")}`);
    return users;
  });
const specs = [...new Set([...direct.filter(isSpec), ...indirect])].sort();
for (const file of [...new Set([...direct, ...specs])].sort()) console.log(`tep ${file}`);
for (const file of specs) console.log(`bai ${file}`);
