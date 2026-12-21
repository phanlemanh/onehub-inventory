// AC-3, the state of tests/e2e/loc-dau-cot-an-dong.spec.ts: its four cases, its rate and its two thresholds stand, and
// no limit is longer than it is now: 120 s for a case as before the change (8b421ff0), and 20 s, 45 s and 250 ms for the
// waits inside one, where one wait of 90 s stood before. The reader is
// first shown to catch planted faults, so its silence means something.
import { readFileSync } from "node:fs";

const FILE = "tests/e2e/loc-dau-cot-an-dong.spec.ts";
const KEPT = [
  "const RATE = 8;",
  // The control case slows the page by itself, after it has opened it.
  '"Emulation.setCPUThrottlingRate", { rate: RATE }',
  "row = 24",
  'expect(outcome).toBe("do")',
  'runBreak(page, URL, RECIPE, brk, BASE)).toBe("do")',
  ".toBeLessThanOrEqual(1)",
  ".toBeGreaterThan(1)",
  "one matching row hidden by ${how}: the check is red with its pinned message",
  '["display none", "display: none"]',
  '["visibility hidden", "visibility: hidden"]',
  "the «chi con khung dau» break is red and the run settles",
  "red case: hiding with display none makes the run grow back over and over",
];
const ms = (n) => Number(n.replaceAll("_", ""));

function problems(text) {
  const found = KEPT.filter((k) => !text.includes(k)).map((k) => `gone: ${k}`);
  // Every limit must be one bare number, so a product or a name cannot hide a longer one.
  const limits = (how, after, most, what) => {
    for (const [, raw] of text.matchAll(new RegExp(`${how}\\s*([^${after}]+)`, "g"))) {
      const n = raw.trim();
      if (!/^[\d_]+$/.test(n)) found.push(`${what} is not a bare number: ${n}`);
      else if (ms(n) > most) found.push(`${what} of ${n} ms`);
    }
  };
  limits("\\.setTimeout\\(", ")", 120_000, "a case limit");
  limits("\\btimeout:", ",}\\n", 20_000, "a wait");
  limits("waitForTimeout\\(", ")", 250, "a pause");
  limits("Date\\.now\\(\\) \\+", ";", 45_000, "a loop");
  // One skip stands: the file is measured at 1440 only.
  if (text.split("test.skip(").length !== 2) found.push("a case may be skipped");
  const way = /test\.slow\(|setDefault\w*Timeout\(|retries|toPass\(|\.catch\(|test\.(?:fixme|only|fail)\b/.exec(text);
  if (way) found.push(`another way to wait, retry or drop a case: ${way[0]}`);
  return found;
}

const text = readFileSync(FILE, "utf8");
const PLANTED = {
  "a longer case": text.replace("test.setTimeout(120_000)", "test.setTimeout(240_000)"),
  "a case limit written as a product": text.replace("test.setTimeout(120_000)", "test.setTimeout(4 * 60_000)"),
  "a longer wait": text.replace("timeout: 20_000", "timeout: 200_000"),
  "a longer loop": text.replace("Date.now() + 45_000", "Date.now() + 90_000"),
  "a slow mark": `${text}\ntest.slow();`,
  "a lower rate": text.replace("const RATE = 8;", "const RATE = 2;"),
  "the control case not slowed": text.replace("setCPUThrottlingRate\", { rate: RATE }", "setCPUThrottlingRate\", { rate: 1 }"),
  "a smaller step counted": text.replace("row = 24", "row = 1"),
  "an outcome not read": text.replace('expect(outcome).toBe("do");', ""),
  "a case skipped": text.replace("const brk = RECIPE", "test.skip(true);\n    const brk = RECIPE"),
  "a looser threshold": text.replace(".toBeGreaterThan(1)", ".toBeGreaterThan(0)"),
  "a case dropped": text.replace('["display none", "display: none"],', ""),
};
for (const [name, broken] of Object.entries(PLANTED))
  if (broken === text || problems(broken).length === 0) {
    console.error(`khong-noi: the reader does not catch «${name}»`);
    process.exit(1);
  }
const got = problems(text);
for (const p of got) console.error(`khong-noi: ${p}`);
if (got.length) process.exit(1);
console.log(`khong-noi: ${Object.keys(PLANTED).length} lỗi cài sẵn đều bị bắt; bốn ca, mức chậm và hai ngưỡng còn nguyên, không chờ lâu hơn`);
