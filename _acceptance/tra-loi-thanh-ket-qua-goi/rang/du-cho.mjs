// Has every place the design promises a scene that walks it? The rows of the state table are read from design.md, never counted by
// hand. A measure whose other half is not written yet is red here, and says which.
//   node du-cho.mjs E11     every row of the table, on every screen
//   node du-cho.mjs E1      the scene of this eval in the panel of Today (E1, E4, E5 and E11 promise one)
import { existsSync, readFileSync } from "node:fs";

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");
const TODAY = "tests/e2e-db/goi-y-tra-loi-hom-nay.ts";
const ACT = process.argv[2];
if (!["E1", "E4", "E5", "E11"].includes(ACT)) {
  console.error("usage: du-cho.mjs E1 | E4 | E5 | E11");
  process.exit(2);
}

/** Where the rows of a screen are walked, and how a row is named there. */
const WALKED = {
  inbox: [
    read("tests/e2e/goi-y-tra-loi-trang-thai.ts"),
    (row) => new RegExp(`^  "?${row}"?: |row: "${row}"|refused\\("${row}"`, "m"),
    "suggest-",
  ],
  "company-zalo": [
    read("tests/e2e-db/goi-y-tra-loi-cong-tac.ts"),
    (row) => new RegExp(`state\\(page, "${row}"`),
    "reading-",
  ],
  today: [read(TODAY), (row) => new RegExp(`ST-today-${row}(?![\\w-])`), ""],
};

const missing = [];
if (ACT === "E11") {
  const table = read(new URL("../design.md", import.meta.url).pathname);
  const rows = [...table.matchAll(/^\| ST-(\S+) \| (\S+) \|/gm)];
  if (rows.length === 0) missing.push("the state table of design.md: no row was read");
  for (const [, id, screen] of rows) {
    const [text, named, before] = WALKED[screen] ?? ["", () => /(?!)/, ""];
    const row = id.slice(screen.length + 1);
    if (!row.startsWith(before) || !named(row.slice(before.length)).test(text))
      missing.push(`ST-${id}`);
  }
}
if (!read(TODAY).includes(`"${ACT} · `)) missing.push(`${ACT} in the panel of Today (${TODAY})`);

for (const one of missing) console.error(`not measured yet: ${one}`);
if (missing.length > 0) process.exit(1);
console.log(`${ACT}: every place the design promises is walked`);
