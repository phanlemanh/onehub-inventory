// Row 14b (can-cu-tra-gia), AC-8: the concept OwnerFloorPrice is in the model with its label and glossary row, and it
// belongs to the contacts module, beside the owner's phone it is read with. Pinned red message: «khai-niem-gia-day: …».
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

const modules = readFileSync("architecture/modules.yaml", "utf8");

/** The `owns` list of one module, read as written (the repository has no YAML reader). */
function ownsOf(name: string): string[] {
  const block = new RegExp(`- name: ${name}\\n(?: {4}.*\\n)*? {4}owns:\\s*\\[([^\\]]*)\\]`).exec(
    modules,
  );
  return (block?.[1] ?? "").split(",").map((v) => v.trim());
}

describe("khai-niem-gia-day", () => {
  it("the concept has its label", () => {
    const labels = LABELS as Record<string, { pref?: string }>;
    expect(labels["OwnerFloorPrice"]?.pref, "khai-niem-gia-day: thiếu nhãn của khái niệm").toBe(
      "Giá đáy chủ nói",
    );
  });

  it("the glossary names the concept", () => {
    expect(
      readFileSync("ontology/glossary.md", "utf8"),
      "khai-niem-gia-day: thiếu dòng từ điển",
    ).toMatch(/`OwnerFloorPrice`/);
  });

  it("contacts owns it, listings does not", () => {
    expect(ownsOf("contacts"), "khai-niem-gia-day: contacts không giữ khái niệm").toContain(
      "OwnerFloorPrice",
    );
    expect(ownsOf("listings"), "khai-niem-gia-day: listings cũng giữ khái niệm").not.toContain(
      "OwnerFloorPrice",
    );
  });
});
