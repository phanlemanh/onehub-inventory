// Usage: node sua.mjs <file> <old text> <new text>. Replaces the one place that holds the old text; any other count is
// an error, so a break never passes for want of its target.
import { readFileSync, writeFileSync } from "node:fs";
const [file, before, after] = process.argv.slice(2);
const text = readFileSync(file, "utf8");
const n = text.split(before).length - 1;
if (n !== 1) {
  console.error(`sua: ${file}: ${n} chỗ khớp, cần 1`);
  process.exit(2);
}
writeFileSync(file, text.replace(before, () => after));
