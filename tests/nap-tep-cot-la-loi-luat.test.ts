// Row nap-tep-cot-la-cho-bam-giu, AC-12: the ontology and the wiki say what the product does with a column about an owner.
// Each name the two texts give as an example is put through the product, so a text that stops being true turns red here.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { isHeld, markTable, NO_CHOICES, type LayerView } from "@/modules/imports";
import { isOwnerHeader } from "@/modules/imports/targets";

const read = (path: string) =>
  readFileSync(join(__dirname, "..", path), "utf8").replace(/\s+/g, " ");
const between = (text: string, from: string, to: string): string => {
  const start = text.indexOf(from);
  const end = text.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`not in the text: ${start < 0 ? from : to}`);
  return text.slice(start, end);
};
const quoted = (text: string): string[] => [...text.matchAll(/«([^»]+)»/g)].map((m) => m[1]!);

const ontology = read("ontology/entities/ImportRun.yaml");
const wiki = read("wiki/entities/import-run.md");
const OWNER_RULE = "owner-column-never-imported";
const TEXTS = [
  [
    "ontology",
    between(ontology, `- id: ${OWNER_RULE}`, "implemented_in"),
    "This rule reads the name",
  ],
  [
    "wiki",
    between(wiki, `- \`${OWNER_RULE}\``, "- `unknown-column-waits`"),
    "Luật này chỉ đọc tên cột",
  ],
] as const;

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const columnNamed = (header: string) =>
  markTable(
    { headers: ["Mã căn", header], rows: [["S1.02-01", "[Tên]"]] },
    { layer: EMPTY, today: "2026-12-31", units: new Map(), listed: new Set() },
    NO_CHOICES,
  ).columns[1]!;

describe.each(TEXTS)("the owner rule as the %s tells it (AC-12)", (_, text, limit) => {
  it("names the columns the rule does not see, and each of them waits for a person", () => {
    const names = quoted(text.slice(text.indexOf(limit)));
    expect(text, "what the rule does not see").toContain(limit);
    expect(names).toEqual(["Người bán", "Email chủ", "CCCD chủ", "Chủ Trung"]);
    for (const name of names) {
      expect([name, isOwnerHeader(name)]).toEqual([name, false]);
      const column = columnNamed(name);
      expect([name, isHeld(column), column.target]).toEqual([name, true, null]);
    }
    expect(text).toContain("unknown-column-waits");
  });

  it("control: a column the rule does see never waits, it can only be dropped", () => {
    for (const name of ["SĐT chủ nhà", "Tên chủ nhà"]) {
      expect(isOwnerHeader(name)).toBe(true);
      expect([name, isHeld(columnNamed(name))]).toEqual([name, false]);
    }
  });
});

it("both texts say no custom field is made before a person presses keep", () => {
  expect(ontology).toContain(
    "No custom field of the company is made from a file before a person presses keep.",
  );
  expect(wiki).toContain("không trường riêng nào sinh ra từ tệp khi chưa có người bấm giữ.");
});
