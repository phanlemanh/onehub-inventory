// For E2's red side 3: print a copy of the spec whose computer-width 60 s set is written out by hand (the roles of
// today's register, as strings) instead of drawn from the register. Usage: node ke-tay.mjs <spec path>
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const spec = readFileSync(process.argv[2], "utf8");
const roles = JSON.parse(
  execFileSync("python3", ["tools/e2e_templates/register.py", "--root", "."], { encoding: "utf8" }),
).roles.map((r) => r.name);
const drawn = /const NUT_MO_MOI_DONG = new Set\(\n[\s\S]*?\n\);\n/;
if (!drawn.test(spec)) {
  console.error("ke-tay: không thấy NUT_MO_MOI_DONG dựng từ sổ");
  process.exit(2);
}
const keys = ["inventory", "contacts"].flatMap((man) =>
  roles.flatMap((vai) => ["1024", "1440"].map((kho) => `  "${man}|${vai}|${kho}",`)),
);
process.stdout.write(
  spec
    .replace(drawn, `const NUT_MO_MOI_DONG = new Set([\n${keys.join("\n")}\n]);\n`),
);
