// Row 13 (so-chu-nha, E8, SP-4): the owner's number has no road to the customer page. Nothing under the customer page
// or the sharing module reaches the contacts module or the owners commands, and the contact's name and number are
// personal data, so the redaction rule replaces them in anything that leaves the company.
import { cpSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { PII_FIELDS, redactPII } from "../src/generated/ontology";
import { tempDir } from "./support/temp-dir";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// The customer page and the module that builds what it shows (PRODUCT-INVARIANTS.md, SP-4).
const OUTSIDE = ["src/app/s", "src/modules/sharing"];
// A road to the owners: an import of the contacts module, or a call to the owners commands of /api/v1.
const ROAD = /modules\/contacts|\/owners\b/;

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

function scan(root: string): { scanned: number; roads: string[] } {
  const all = OUTSIDE.flatMap((d) => files(join(root, d)));
  const roads = all
    .filter((f) => ROAD.test(readFileSync(f, "utf8")))
    .map((f) => relative(root, f).split("\\").join("/"));
  return { scanned: all.length, roads };
}

describe("so-chu-nha-ra-ngoai (E8)", () => {
  it("no file of the customer page or the sharing module reaches the contacts module or the owners commands", () => {
    const r = scan(ROOT);
    expect(r.scanned, "đối chứng: phép quét đọc được tệp thật").toBeGreaterThan(0);
    expect(r.roads).toEqual([]);
  });

  it("red: a copy with one import of contacts in a sharing file names that file", () => {
    const dir = tempDir("so-chu-nha-ra-ngoai-");
    for (const d of OUTSIDE)
      if (existsSync(join(ROOT, d))) cpSync(join(ROOT, d), join(dir, d), { recursive: true });
    expect(scan(dir).roads, "đối chứng: bản chép nguyên vẹn sạch").toEqual([]);
    const file = join(dir, "src/modules/sharing/ui/sent-record.tsx");
    writeFileSync(
      file,
      `import { useOwnerPart } from "@/modules/contacts/ui";\n${readFileSync(file, "utf8")}`,
    );
    expect(scan(dir).roads).toEqual(["src/modules/sharing/ui/sent-record.tsx"]);
  });

  it("red: a copy calling the owners command names that file", () => {
    const dir = tempDir("so-chu-nha-ra-ngoai-");
    cpSync(join(ROOT, "src/modules/sharing"), join(dir, "src/modules/sharing"), {
      recursive: true,
    });
    const file = join(dir, "src/modules/sharing/index.ts");
    writeFileSync(
      file,
      `${readFileSync(file, "utf8")}\nexport const road = (id: string) => \`/api/v1/listings/\${id}/owners\`;\n`,
    );
    expect(scan(dir).roads).toEqual(["src/modules/sharing/index.ts"]);
  });

  it("the contact's name and number are personal data, and the redaction rule replaces them", () => {
    expect(PII_FIELDS["Contact"]).toEqual(expect.arrayContaining(["fullName", "phones"]));
    const contact = { id: "c-1", fullName: "[Tên] Chủ 01", phones: "0900000012" };
    expect(redactPII("Contact", contact)).toEqual({
      id: "c-1",
      fullName: "[redacted]",
      phones: "[redacted]",
    });
  });
});
