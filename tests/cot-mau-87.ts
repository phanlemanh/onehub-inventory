// The 87 sample files the import reads as a table, and what each of their columns was matched to: shared by the test of
// row nap-tep-cot-la-cho-bam-giu and by the one run of the older code that drew cot-chuan-truoc-cot-la.json.
import { readdirSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";

import { readTable, type ColumnMatch } from "@/modules/imports";

export const SAMPLES = join(import.meta.dirname, "fixtures", "nhap-excel");

export interface Sample {
  file: string;
  headers: string[];
  rows: string[][];
}

/** Every sheet file under the samples that the product reads, in one order. */
export async function sampleTables(): Promise<Sample[]> {
  const files = readdirSync(SAMPLES, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(csv|xlsx)$/.test(f))
    .sort();
  const out: Sample[] = [];
  for (const f of files) {
    const path = join(SAMPLES, f);
    try {
      const t = await readTable(new Blob([Uint8Array.from(readFileSync(path))]), basename(f));
      if (t.ok) out.push({ file: relative(SAMPLES, path), headers: t.headers, rows: t.rows });
    } catch {
      // A sample that is not a table (locked, broken) is measured in nhap-excel-doc-tep.test.ts.
    }
  }
  return out;
}

/** What a column was matched to, in words both codes share: the standard field with its mark, or why it has none. */
export function standardOf(c: Pick<ColumnMatch, "mark" | "why" | "target">): string {
  if (c.target && "standard" in c.target) return `${c.target.standard} ${c.mark} ${c.why}`;
  if (c.target && "skip" in c.target) return `skip ${c.why}`;
  const isOwn = ["new-field", "code-part", "field-overflow", "returned", "company-label"];
  return isOwn.includes(c.why) ? "own" : `${c.mark} ${c.why}`;
}
