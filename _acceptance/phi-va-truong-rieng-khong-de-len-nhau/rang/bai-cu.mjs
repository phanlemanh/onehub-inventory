// E8: the suites that were there before this row keep every case and every expectation, but for the three sentences the
// owner agreed to change (contract, Context). It compares two fixed trees, so a later row that changes a suite for its
// own reasons does not turn this record red: BASE is the main this row was cut from; TIP is the commit named in
// evidence/e8-sha.txt, or the working tree while the row is being built.
// Prints the name of the file and the line that went missing; exit 1 when one did, exit 2 when nothing could be read.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = readFileSync(join(HERE, "bai-cu-nen.txt"), "utf8").trim();
const SHA = join(HERE, "../evidence/e8-sha.txt");
const TIP = existsSync(SHA) ? readFileSync(SHA, "utf8").trim() : null;
const UI = "src/modules/company-config";
const FILES = [
  ...["thue-phi", "lich-su-muc-thue-phi", "lop-rieng", "nhat-ky-quan-tri", "bang-quyen-api"],
  ...["bang-hang-du-cot-ten-cot", "du-lieu-thu-buoc"],
]
  .map((f) => `tests/db/${f}.db.test.ts`)
  .concat(["tests/e2e-db/thue-phi.spec.ts", "tests/e2e-db/lop-rieng.spec.ts"])
  .concat(["fee-store.test.ts", "fee-schedule-http.test.ts", "company-layer-http.test.ts"].map((f) => `${UI}/${f}`))
  .concat(["fee-part.test.tsx", "layer-screen.test.tsx", "layer-cell-edit.test.tsx"].map((f) => `${UI}/ui/${f}`));

/** What may go: only what belongs to the three sentences, and the arguments of a call that now says what was seen. */
const ALLOWED = {
  "tests/db/lich-su-muc-thue-phi.db.test.ts": ["expect(r1.ok).toBe(true)", "expect(r2.status).toBe(200)"],
  [`${UI}/fee-schedule-http.test.ts`]: ['.toEqual(["u1",ITEMS])'],
  [`${UI}/ui/layer-screen.test.tsx`]: [
    "editing a field sends name and options, never the kind",
    'body:{name:"Ghichú",options:["Hồ"]}',
  ],
  [`${UI}/ui/layer-cell-edit.test.tsx`]: [
    "singleselectfieldlostitsoptions",
    "a single choice field that loses its options",
    'options:["Hồ","Phố"]',
  ],
};
/** Said the same way whether or not the call names what was seen. */
const plain = (s) =>
  s
    .replace(/,? ?seenOptions: \[[^\]]*\]/g, "")
    .replace(/,? ?seenVersion: \w+/g, "")
    .replace(/(layerCellRequest\([^()]*?), LAYER\)/g, "$1)");

/** Every case's name and every whole `expect(…)…;` statement, whitespace apart, with how often each stands there. */
function claims(text) {
  const flat = text.replace(/\/\/[^\n]*/g, "").replace(/\s+/g, " ");
  const found = [
    ...[...flat.matchAll(/\b(?:it|test)(?:\.each\(.*?\))?\( ?(["'`])(.*?)\1/g)].map((m) => `case: ${m[2]}`),
    ...[...flat.matchAll(/(?:await )?expect(?:\.\w+)?\(.*?;/g)].map((m) => plain(m[0])
        .replace(/\s/g, "")
        .replace(/,(?=[)\]}])/g, "")),
  ];
  const count = new Map();
  for (const f of found) count.set(f, (count.get(f) ?? 0) + 1);
  return count;
}
const at = (ref, file) => execFileSync("git", ["show", `${ref}:${file}`], { encoding: "utf8", maxBuffer: 1 << 26 });

let read = 0;
let lost = 0;
for (const file of FILES) {
  let before, after;
  try {
    before = claims(at(BASE, file));
    after = claims(TIP ? at(TIP, file) : readFileSync(file, "utf8"));
  } catch (err) {
    console.error(`DO-HONG: ${file}: ${String(err.message).split("\n")[0]}`);
    process.exit(2);
  }
  read += [...before.values()].reduce((a, b) => a + b, 0);
  for (const [claim, n] of before) {
    if ((after.get(claim) ?? 0) >= n) continue;
    if ((ALLOWED[file] ?? []).some((a) => claim.includes(a))) continue;
    lost += 1;
    console.error(`bai-cu: ${file}: missing «${claim.slice(0, 220)}»`);
  }
}
if (read < 500) {
  console.error(`DO-HONG: only ${read} cases and expectations read from ${BASE}`);
  process.exit(2);
}
console.log(`bai-cu: ${read} cases and expectations of ${FILES.length} files, ${lost} missing`);
process.exit(lost ? 1 : 0);
