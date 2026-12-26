// Eval E5 of so-co-zalo-va-ket-ban: the three database tests of the inbox say what they say on main; this row only adds the
// name of its table and of its functions to their lists. ban-chinh.txt, beside rang/, names the commit of main the branch
// stands on. A line that is gone, changed or added, other than those below, ends it red.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const HERE = import.meta.dirname;
const FILES = ["hop-thu", "hop-thu-viec", "hop-thu-api"].map((n) => `tests/db/${n}.db.test.ts`);
const GONE = [
  'it("reaches the five messaging tables and the functions listed here, nothing else", async () => {',
];
const ADDED = [
  'it("reaches the six messaging tables and the functions listed here, nothing else", async () => {',
  "// Row ZL-4 (migration 073).",
  '"messaging_relations DELETE,INSERT,SELECT,UPDATE",',
  "// Row ZL-4 (migration 073): the owner said yes on 25/12 (decision 0102).",
  '"app.messaging_contact_removed(uuid,uuid)",',
  '["messaging_relations", "MessagingRelation"],',
];

/** What of a diff was not written down above. */
export function unwritten(diff) {
  const lines = diff.split("\n").filter((l) => /^[-+](?![-+]{2} )/.test(l));
  const left = { "-": [...GONE], "+": [...ADDED] };
  return lines.filter((line) => {
    const at = left[line[0]].indexOf(line.slice(1).trim());
    if (at >= 0) left[line[0]].splice(at, 1);
    return at < 0 && line.slice(1).trim() !== "";
  });
}

if (process.argv[1] === import.meta.filename) {
  const main = readFileSync(join(HERE, "../ban-chinh.txt"), "utf8").trim();
  const git = (...args) => execFileSync("git", args, { cwd: join(HERE, "../../.."), encoding: "utf8" });
  for (const file of FILES) git("cat-file", "-e", `${main}:${file}`);
  const diff = git("diff", "--unified=0", main, "--", ...FILES);
  const found = unwritten(diff);
  // Its own red side: the same diff with one expectation taken out and one written over.
  const broken = unwritten(`${diff}\n-    expect(end).toBe("x");\n+    expect(end).toBe("y");\n`);
  if (broken.length !== found.length + 2) throw new Error("a changed expectation would not be seen");
  if (found.length > 0) {
    console.error(`the inbox's own tests changed:\n${found.join("\n")}`);
    process.exit(1);
  }
  console.log(`the inbox's three tests are those of ${main.slice(0, 9)}, with this row's names added`);
}
