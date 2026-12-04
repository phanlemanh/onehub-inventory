// Shared by the probes of clear-lint-warnings: the tree root comes from this file's place (three levels up from rang/),
// never from the working folder, and each probe prints it so the two-way test can check which tree was measured.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

export function printRoot(name) {
  console.log(`${name}: root ${ROOT}`);
}

export function fail(name, message) {
  console.log(`${name}: ${message}`);
  process.exit(1);
}
